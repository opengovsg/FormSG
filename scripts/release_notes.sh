#!/bin/bash
# Format GitHub release notes for the Slack release message.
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

echo "$bullets"
