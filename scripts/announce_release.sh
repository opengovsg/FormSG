#!/bin/bash
# Usage: announce_release.sh
#
# Posts the release thread to Slack: ":thread: Release vX.Y.Z" followed by one
# bullet per pull request in the "What's Changed" section of the GitHub
# release notes.
#
# Where this is currently used:
# - The release workflow runs it once the GitHub release for the new tag exists.
#
# Environment:
#   GH_TOKEN, GITHUB_REPOSITORY, VERSION
#   SLACK_BOT_TOKEN, SLACK_CHANNEL_ID

set -euo pipefail

notes=$(gh release view "${VERSION}" -R "${GITHUB_REPOSITORY}" --json body --jq '.body')

bullets=$(awk '
  /^## What.s Changed/ { flag=1; next }
  /^## / || /^\*\*Full Changelog\*\*/ { flag=0 }
  flag && /^\* / { print }
' <<<"${notes}" | jq -Rr '
  def escape: gsub("&"; "&amp;") | gsub("<"; "&lt;") | gsub(">"; "&gt;");
  sub("\r$"; "") as $line
  | ($line | capture("^\\* (?<title>.*) by @(?<user>\\S+) in (?<url>https://\\S+/pull/(?<number>[0-9]+))$") // null) as $pr
  | if $pr then
      "• \($pr.title | escape) by "
      + (if ($pr.user | endswith("[bot]")) then "@\($pr.user)" else "<https://github.com/\($pr.user)|@\($pr.user)>" end)
      + " in <\($pr.url)|#\($pr.number)>"
    else
      "• \($line | ltrimstr("* ") | escape)"
    end
')

if [[ -z "${bullets}" ]]; then
  bullets="• No pull requests listed in the release notes"
fi

text=":thread: Release ${VERSION}"$'\n\n'"${bullets}"

payload=$(jq -n --arg channel "${SLACK_CHANNEL_ID}" --arg text "${text}" \
  '{ channel: $channel, text: $text, unfurl_links: false, unfurl_media: false }')

response=$(curl -sS -X POST "https://slack.com/api/chat.postMessage" \
  -H "Authorization: Bearer ${SLACK_BOT_TOKEN}" \
  -H "Content-Type: application/json; charset=utf-8" \
  --data "${payload}")

if [[ "$(jq -r '.ok' <<<"${response}")" != "true" ]]; then
  echo "Slack chat.postMessage failed: $(jq -r '.error // "unknown error"' <<<"${response}")" >&2
  exit 1
fi

echo "Posted the release thread for ${VERSION} to Slack."
