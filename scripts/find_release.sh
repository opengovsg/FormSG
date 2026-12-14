#!/bin/bash
# HEAD is the dispatch SHA, even when develop has advanced since attempt one.
set -euo pipefail

tag_at() {
  local commit="$1" prefix="$2" manifest="$3" tag
  tag="$prefix$(git show "$commit:$manifest" | jq -er .version)"
  if [[ "$(git rev-parse -q --verify "refs/tags/$tag^{commit}")" == "$commit" ]]; then
    echo "$tag"
  fi
}

source_sha=$(git rev-parse HEAD)
# A fresh dispatch may point directly at the app bump or its SDK follow-up.
app=$source_sha
if [[ -n "$(tag_at "$source_sha" sdk-v packages/sdk/package.json)" ]]; then
  app=$(git rev-parse HEAD^)
fi
tag=$(tag_at "$app" v package.json)
if [[ -z "$tag" ]]; then
  if [[ "$source_sha" == "$(git rev-parse origin/develop)" ]]; then
    exit 0
  fi
  # Only the immediate successor can be the bump for this source.
  app=$(git rev-list --reverse --first-parent HEAD..origin/develop | sed -n '1p')
  if [[ -z "$app" || "$(git rev-parse "$app^")" != "$source_sha" ]]; then
    echo "::error::Dispatch commit is no longer on develop."
    exit 1
  fi
  tag=$(tag_at "$app" v package.json)
  if [[ -z "$tag" ]]; then
    echo "::error::Develop advanced before the cut. Dispatch a new release."
    exit 1
  fi
fi

next=$(git rev-list --reverse --first-parent "$app..origin/develop" | sed -n '1p')
sdk=''
if [[ -n "$next" ]]; then
  sdk=$(tag_at "$next" sdk-v packages/sdk/package.json)
fi
printf 'tag=%s\nsdk=%s\n' "$tag" "$sdk" >> "$GITHUB_OUTPUT"
