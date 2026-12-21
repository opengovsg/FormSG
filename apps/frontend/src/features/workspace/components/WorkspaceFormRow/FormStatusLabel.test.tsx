import { GrowthBook, GrowthBookProvider } from '@growthbook/growthbook-react'
import { render, screen } from '@testing-library/react'

import { featureFlags } from 'formsg-shared/constants'
import {
  FormArchiveMetadata,
  FormArchiveStatus,
  FormStatus,
} from 'formsg-shared/types/form/form'
import { DateString } from 'formsg-shared/types/generic'

import { FormStatusLabel } from './FormStatusLabel'

const PENDING: FormArchiveMetadata = {
  status: FormArchiveStatus.Pending,
  lastModifiedAt: '2026-12-21T00:00:00.000Z' as DateString,
}

const renderLabel = ({
  flagOn,
  status,
  archiveMetadata,
}: {
  flagOn: boolean
  status: FormStatus
  archiveMetadata?: FormArchiveMetadata
}) => {
  const growthbook = new GrowthBook({
    features: {
      [featureFlags.inactiveFormArchive]: { defaultValue: flagOn },
    },
  })
  return render(
    <GrowthBookProvider growthbook={growthbook}>
      <FormStatusLabel status={status} archiveMetadata={archiveMetadata} />
    </GrowthBookProvider>,
  )
}

describe('FormStatusLabel', () => {
  it('shows Archived for a pending form when the flag is on', () => {
    renderLabel({
      flagOn: true,
      status: FormStatus.Public,
      archiveMetadata: PENDING,
    })
    expect(screen.getByText('Archived')).toBeInTheDocument()
    expect(screen.queryByText('Open')).not.toBeInTheDocument()
  })

  it('keeps the real status when the flag is off', () => {
    renderLabel({
      flagOn: false,
      status: FormStatus.Public,
      archiveMetadata: PENDING,
    })
    expect(screen.getByText('Open')).toBeInTheDocument()
  })

  it('keeps the real status when the form is not pending archive', () => {
    renderLabel({ flagOn: true, status: FormStatus.Private })
    expect(screen.getByText('Closed')).toBeInTheDocument()
  })

  it('keeps the real status once the form has been fully archived', () => {
    renderLabel({
      flagOn: true,
      status: FormStatus.Private,
      archiveMetadata: { ...PENDING, status: FormArchiveStatus.Archived },
    })
    expect(screen.getByText('Closed')).toBeInTheDocument()
  })
})
