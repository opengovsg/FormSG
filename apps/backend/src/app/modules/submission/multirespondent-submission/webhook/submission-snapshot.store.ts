/**
 * Owns the S3 snapshots of multirespondent submissions. Webhook retries read
 * them through `submittedSteps[].snapshotTokens`, and the workflow audit history
 * through `step_submitted` events' `snapshotKey`.
 */
import {
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  PutObjectCommandInput,
  S3ServiceException,
} from '@aws-sdk/client-s3'
import crypto from 'crypto'
import { errAsync, ResultAsync } from 'neverthrow'

import { aws as AwsConfig } from '../../../../config/config'
import { createLoggerWithLabel } from '../../../../config/logger'

import {
  SnapshotAccessDeniedError,
  SnapshotDataIntegrityError,
  SnapshotReadError,
  SnapshotWriteError,
} from './submission-snapshot.errors'
import {
  parseSnapshot,
  SnapshotContentFormat,
  SubmissionSnapshot,
} from './submission-snapshot.schema'

const logger = createLoggerWithLabel(module)

const MAX_WRITE_ATTEMPTS = 2
const MAX_TRANSIENT_ATTEMPTS = 3
const TRANSIENT_RETRY_BASE_DELAY_MS = 200

const TRANSIENT_NETWORK_ERROR_CODES = new Set([
  'EAI_AGAIN',
  'ECONNREFUSED',
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
])

type SnapshotKeyParams = {
  formId: string
  submissionId: string
  submissionIndex: number
  token: string
}

const bucketForContentFormat = (
  contentFormat: SnapshotContentFormat,
): string =>
  contentFormat === 'v1'
    ? AwsConfig.submissionHistoryV1S3Bucket
    : AwsConfig.submissionHistoryV4S3Bucket

export const buildSnapshotKey = ({
  formId,
  submissionId,
  submissionIndex,
  token,
}: SnapshotKeyParams): string =>
  `${formId}/${submissionId}/${submissionIndex}/${token}.json`

const isPreconditionFailed = (error: unknown): error is S3ServiceException =>
  error instanceof S3ServiceException && error.name === 'PreconditionFailed'

const isNoSuchKey = (error: unknown): error is NoSuchKey | S3ServiceException =>
  error instanceof NoSuchKey ||
  (error instanceof S3ServiceException && error.name === 'NoSuchKey')

const isAccessDenied = (error: unknown): error is S3ServiceException => {
  return error instanceof S3ServiceException && error.name === 'AccessDenied'
}

const isTransientNetworkError = (
  error: unknown,
): error is NodeJS.ErrnoException =>
  error instanceof Error &&
  typeof (error as NodeJS.ErrnoException).code === 'string' &&
  TRANSIENT_NETWORK_ERROR_CODES.has(
    (error as NodeJS.ErrnoException).code as string,
  )

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

export const writeSnapshot = (
  snapshot: SubmissionSnapshot,
): ResultAsync<{ token: string; key: string }, SnapshotWriteError> => {
  const body = JSON.stringify(snapshot)

  const attempt = (
    attemptsLeft: number,
    transientAttemptsLeft: number,
  ): ResultAsync<{ token: string; key: string }, SnapshotWriteError> => {
    const token = crypto.randomUUID()
    const key = buildSnapshotKey({
      formId: snapshot.formId,
      submissionId: snapshot.submissionId,
      submissionIndex: snapshot.submissionIndex,
      token,
    })

    const params: PutObjectCommandInput = {
      Bucket: bucketForContentFormat(snapshot.contentFormat),
      Key: key,
      Body: body,
      ContentType: 'application/json',
      // Create-if-absent: S3 returns 412 PreconditionFailed if the key exists.
      IfNoneMatch: '*',
    }

    return ResultAsync.fromPromise(
      AwsConfig.s3.send(new PutObjectCommand(params)),
      (error) => error,
    )
      .map(() => ({ token, key }))
      .orElse((error) => {
        if (isPreconditionFailed(error)) {
          if (attemptsLeft <= 1) {
            logger.error({
              message:
                'Snapshot write exhausted retries on persistent precondition failure',
              meta: {
                action: 'writeSnapshot',
                contentFormat: snapshot.contentFormat,
                formId: snapshot.formId,
                submissionId: snapshot.submissionId,
                submissionIndex: snapshot.submissionIndex,
              },
              error,
            })
            return errAsync(
              new SnapshotWriteError(
                'Your form could not be submitted. Please try again.',
                error,
              ),
            )
          }
          return attempt(attemptsLeft - 1, transientAttemptsLeft)
        }

        if (isTransientNetworkError(error) && transientAttemptsLeft > 1) {
          logger.warn({
            message: 'Snapshot write hit a transient network error, retrying',
            meta: {
              action: 'writeSnapshot',
              contentFormat: snapshot.contentFormat,
              formId: snapshot.formId,
              submissionId: snapshot.submissionId,
              submissionIndex: snapshot.submissionIndex,
              errorCode: error.code,
              transientAttemptsLeft: transientAttemptsLeft - 1,
            },
            error,
          })
          const backoffMs =
            TRANSIENT_RETRY_BASE_DELAY_MS *
            (MAX_TRANSIENT_ATTEMPTS - transientAttemptsLeft + 1)
          return ResultAsync.fromSafePromise(delay(backoffMs)).andThen(() =>
            attempt(attemptsLeft, transientAttemptsLeft - 1),
          )
        }

        logger.error({
          message: 'Snapshot write failed',
          meta: {
            action: 'writeSnapshot',
            contentFormat: snapshot.contentFormat,
            formId: snapshot.formId,
            submissionId: snapshot.submissionId,
            submissionIndex: snapshot.submissionIndex,
          },
          error: error as Error,
        })
        return errAsync(new SnapshotWriteError(undefined, error))
      })
  }

  return attempt(MAX_WRITE_ATTEMPTS, MAX_TRANSIENT_ATTEMPTS)
}

export const readSnapshot = ({
  formId,
  submissionId,
  submissionIndex,
  token,
  contentFormat,
}: SnapshotKeyParams & {
  contentFormat: SnapshotContentFormat
}): ResultAsync<
  SubmissionSnapshot,
  SnapshotDataIntegrityError | SnapshotReadError | SnapshotAccessDeniedError
> => {
  const key = buildSnapshotKey({
    formId,
    submissionId,
    submissionIndex,
    token,
  })

  return ResultAsync.fromPromise(
    AwsConfig.s3.send(
      new GetObjectCommand({
        Bucket: bucketForContentFormat(contentFormat),
        Key: key,
      }),
    ),
    (error) => error,
  )
    .andThen((data) => {
      if (data.Body === undefined) {
        return errAsync(
          new SnapshotDataIntegrityError('Submission snapshot body is empty'),
        )
      }
      return ResultAsync.fromPromise(
        data.Body.transformToString(),
        (error) => error,
      ).andThen(parseSnapshot)
    })
    .orElse((error) => {
      if (error instanceof SnapshotDataIntegrityError) {
        return errAsync(error)
      }
      if (isNoSuchKey(error)) {
        return errAsync(
          new SnapshotDataIntegrityError(
            'Submission snapshot is missing',
            error,
          ),
        )
      }
      if (isAccessDenied(error)) {
        logger.error({
          message: 'Snapshot read was denied by the store',
          meta: { action: 'readSnapshot', contentFormat, key },
          error: error as Error,
        })
        return errAsync(new SnapshotAccessDeniedError(undefined, error))
      }
      logger.error({
        message: 'Snapshot read failed',
        meta: { action: 'readSnapshot', contentFormat, key },
        error: error as Error,
      })
      return errAsync(new SnapshotReadError(undefined, error))
    })
}
