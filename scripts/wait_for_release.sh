#!/bin/bash
# Only one run at a time executes this job. Once it succeeds, its successor
# can see that success even before GitHub creates the cut or deployment jobs.
set -euo pipefail

api="repos/$GITHUB_REPOSITORY/actions"
filter="$(dirname "$0")/production_started.jq"
# Snapshot once while holding the concurrency group. A newer dispatch cannot
# pass this job until we exit. Include older runs retried on a new attempt.
runs=$(gh api --paginate "$api/workflows/release.yml/runs?per_page=100" |
  jq -r --arg self "$RUN_ID" '.workflow_runs[] |
    select(.status != "completed" and (.id | tostring) != $self) | .id')

for id in $runs; do
  while true; do
    run=$(gh api "$api/runs/$id")
    status=$(jq -er .status <<<"$run")
    if [[ "$status" == completed ]]; then
      break
    fi
    attempt=$(jq -er .run_attempt <<<"$run")
    jobs=$(gh api --paginate "$api/runs/$id/attempts/$attempt/jobs?per_page=100")

    # A full run behind us cannot have passed this job yet. A partial
    # retry may omit the job entirely, so do not assume it is safe to skip.
    if jq -es 'any(.[].jobs[];
      .name == "Wait for previous production review" and .conclusion != "success")
    ' <<<"$jobs" >/dev/null; then
      break
    fi
    if [[ "$status" == queued || "$status" == pending || "$status" == requested ]] &&
      jq -es 'all(.[].jobs[]; .status == "queued" or .status == "pending")' <<<"$jobs" >/dev/null; then
      break
    fi
    if jq -esf "$filter" <<<"$jobs" >/dev/null; then
      echo "Run $id has cleared production review."
      break
    fi
    echo "Waiting for run $id (attempt $attempt) to clear production review or finish."
    sleep 30
  done
done
