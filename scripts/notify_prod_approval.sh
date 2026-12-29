#!/bin/bash
# Usage: notify_prod_approval.sh <watch|cancelled>
#   watch     - wait for the run to request review for $ENVIRONMENT, post to
#               Slack, keep the wait time updated, remind in the thread, and
#               mark the message approved or rejected once someone reviews it
#   cancelled - mark the message posted by `watch` as cancelled
#
# Where this is currently used:
# - The release workflow runs `watch` next to the production deploy jobs, and
#   `cancelled` when the run is cancelled before anyone reviews it.
#
# Environment:
#   GH_TOKEN, GITHUB_REPOSITORY, RUN_ID, RUN_URL, VERSION, RELEASER
#   SLACK_BOT_TOKEN, SLACK_CHANNEL_ID, SLACK_MENTION_GROUP_ID (optional)
#   ENVIRONMENT       (default: production)
#   POLL_SECONDS      (default: 60)
#   REMINDER_MINUTES  (default: "15 30 60", then every 60 minutes)
#   MAX_MINUTES       (default: 345)
#   STATE_FILE        (default: $RUNNER_TEMP/notify-prod-approval.json)

set -euo pipefail

ENVIRONMENT="${ENVIRONMENT:-production}"
POLL_SECONDS="${POLL_SECONDS:-60}"
REMINDER_MINUTES="${REMINDER_MINUTES:-15 30 60}"
MAX_MINUTES="${MAX_MINUTES:-345}"
STATE_FILE="${STATE_FILE:-${RUNNER_TEMP:-/tmp}/notify-prod-approval.json}"
DETECT_TIMEOUT_SECONDS="${DETECT_TIMEOUT_SECONDS:-900}"

mention=""
if [[ -n "${SLACK_MENTION_GROUP_ID:-}" ]]; then
  mention="<!subteam^${SLACK_MENTION_GROUP_ID}> "
fi

release_link="<${RUN_URL}|${VERSION}>"

# On iOS, run links open the GitHub app, whose run page has no approve button.
# The app does not claim /login links, so this opens the run page in a browser.
MOBILE_RUN_URL="$(jq -rn --arg url "${RUN_URL}" \
  '$url | capture("^(?<host>https://[^/]+)(?<path>/.*)$") | "\(.host)/login?return_to=\(.path | @uri)"')"

slack() {
  local method="$1" payload="$2" response
  response=$(curl -sS -X POST "https://slack.com/api/${method}" \
    -H "Authorization: Bearer ${SLACK_BOT_TOKEN}" \
    -H "Content-Type: application/json; charset=utf-8" \
    --data "${payload}")
  if [[ "$(jq -r '.ok' <<<"${response}")" != "true" ]]; then
    echo "Slack ${method} failed: $(jq -r '.error // "unknown error"' <<<"${response}")" >&2
    return 1
  fi
  echo "${response}"
}

pending_count() {
  gh api "repos/${GITHUB_REPOSITORY}/actions/runs/${RUN_ID}/pending_deployments" 2>/dev/null |
    jq --arg env "${ENVIRONMENT}" '[.[] | select(.environment.name == $env)] | length' ||
    echo "error"
}

format_duration() {
  local minutes="$1"
  if ((minutes < 60)); then
    if ((minutes == 1)); then echo "1 minute"; else echo "${minutes} minutes"; fi
    return
  fi
  local hours=$((minutes / 60)) rest=$((minutes % 60)) text
  if ((hours == 1)); then text="1 hour"; else text="${hours} hours"; fi
  if ((rest == 1)); then
    text+=" 1 minute"
  elif ((rest > 1)); then
    text+=" ${rest} minutes"
  fi
  echo "${text}"
}

waiting_payload() {
  local minutes="$1" note="${2:-}" status
  status="Cut by \`${RELEASER}\` · Waiting for $(format_duration "${minutes}")"
  if [[ -n "${note}" ]]; then
    status+=$'\n'"${note}"
  fi
  jq -n \
    --arg channel "${SLACK_CHANNEL_ID}" \
    --arg text "Approval needed! ${VERSION} is ready for production" \
    --arg headline "${mention}:eyes: *Approval needed!* ${release_link} is ready for production" \
    --arg status "${status}" \
    --arg url "${RUN_URL}" \
    --arg mobile_url "${MOBILE_RUN_URL}" \
    '{
      channel: $channel,
      text: $text,
      unfurl_links: false,
      blocks: [
        { type: "section", text: { type: "mrkdwn", text: ($headline + "\n" + $status) } },
        { type: "actions", elements: [
          { type: "button", style: "primary", url: $url,
            text: { type: "plain_text", text: "Review deployment" } },
          { type: "button", url: $mobile_url,
            text: { type: "plain_text", text: "Review on mobile" } }
        ] }
      ]
    }'
}

final_payload() {
  local text="$1"
  jq -n --arg channel "${SLACK_CHANNEL_ID}" --arg text "${text}" \
    '{ channel: $channel, text: $text, blocks: [ { type: "section", text: { type: "mrkdwn", text: $text } } ] }'
}

update_message() {
  local ts="$1" payload="$2"
  slack chat.update "$(jq --arg ts "${ts}" '. + { ts: $ts }' <<<"${payload}")" >/dev/null || true
}

reply_in_thread() {
  local ts="$1" text="$2"
  slack chat.postMessage "$(jq -n --arg channel "${SLACK_CHANNEL_ID}" --arg ts "${ts}" --arg text "${text}" \
    '{ channel: $channel, thread_ts: $ts, text: $text }')" >/dev/null || true
}

outcome_text() {
  local minutes="$1" approvals rejected approved
  approvals=$(gh api "repos/${GITHUB_REPOSITORY}/actions/runs/${RUN_ID}/approvals" 2>/dev/null || echo "[]")
  rejected=$(jq -r --arg env "${ENVIRONMENT}" \
    '[.[] | select(.state == "rejected" and any(.environments[]; .name == $env)) | .user.login] | unique | join(", ")' \
    <<<"${approvals}")
  approved=$(jq -r --arg env "${ENVIRONMENT}" \
    '[.[] | select(.state == "approved" and any(.environments[]; .name == $env)) | .user.login] | unique | join(", ")' \
    <<<"${approvals}")
  if [[ -n "${rejected}" ]]; then
    echo ":x: ${release_link} was rejected by \`${rejected}\` after $(format_duration "${minutes}")"
  elif [[ -n "${approved}" ]]; then
    echo ":white_check_mark: ${release_link} was approved by \`${approved}\` after $(format_duration "${minutes}")"
  else
    echo ":white_circle: ${release_link} is no longer waiting for approval"
  fi
}

minutes_since() {
  echo $((($(date +%s) - $1) / 60))
}

watch() {
  local detect_deadline=$(($(date +%s) + DETECT_TIMEOUT_SECONDS)) count
  while true; do
    count=$(pending_count)
    if [[ "${count}" != "error" ]] && ((count > 0)); then
      break
    fi
    if (($(date +%s) >= detect_deadline)); then
      echo "The run never requested review for ${ENVIRONMENT}; nothing to post."
      return 0
    fi
    sleep 10
  done

  local started ts response
  started=$(date +%s)
  response=$(slack chat.postMessage "$(waiting_payload 0)")
  ts=$(jq -r '.ts' <<<"${response}")
  jq -n --arg ts "${ts}" --argjson started "${started}" '{ ts: $ts, started: $started }' >"${STATE_FILE}"
  echo "Posted the approval request to Slack."

  local -a reminders
  read -r -a reminders <<<"${REMINDER_MINUTES}"
  local reminder_index=0 next_reminder="${reminders[0]:-60}" last_minutes=0 minutes
  while true; do
    sleep "${POLL_SECONDS}"
    minutes=$(minutes_since "${started}")
    count=$(pending_count)

    if [[ "${count}" == "0" ]]; then
      sleep 20
      count=$(pending_count)
      if [[ "${count}" == "0" ]]; then
        update_message "${ts}" "$(final_payload "$(outcome_text "$(minutes_since "${started}")")")"
        rm -f "${STATE_FILE}"
        echo "Review finished; updated the Slack message."
        return 0
      fi
    fi

    if ((minutes >= MAX_MINUTES)); then
      update_message "${ts}" "$(waiting_payload "${minutes}" "Reminders have stopped. Approve it from the run page.")"
      rm -f "${STATE_FILE}"
      echo "Still waiting after ${minutes} minutes; stopped reminders."
      return 0
    fi

    if ((minutes != last_minutes)); then
      update_message "${ts}" "$(waiting_payload "${minutes}")"
      last_minutes="${minutes}"
    fi

    if ((minutes >= next_reminder)); then
      reply_in_thread "${ts}" "${mention}${VERSION} has been waiting for approval for $(format_duration "${minutes}")"
      reminder_index=$((reminder_index + 1))
      if ((reminder_index < ${#reminders[@]})); then
        next_reminder="${reminders[reminder_index]}"
      else
        next_reminder=$((next_reminder + 60))
      fi
    fi
  done
}

cancelled() {
  if [[ ! -f "${STATE_FILE}" ]]; then
    echo "No Slack message to update."
    return 0
  fi
  local ts
  ts=$(jq -r '.ts' "${STATE_FILE}")
  update_message "${ts}" "$(final_payload ":white_circle: ${release_link} release run was cancelled")"
  rm -f "${STATE_FILE}"
}

case "${1:-}" in
  watch) watch ;;
  cancelled) cancelled ;;
  *)
    echo "Usage: $0 <watch|cancelled>" >&2
    exit 1
    ;;
esac
