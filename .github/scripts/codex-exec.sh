#!/usr/bin/env bash
set -euo pipefail

model="$1"
prompt_file="$2"
output_file="$3"
schema_file="${4:-}"

auth="${CODEX_HOME:-$HOME/.codex}/auth.json"
log="$(mktemp)"
fingerprints="$(mktemp)"
trap 'rm -f "$log" "$fingerprints"' EXIT

fingerprint() {
  jq -r '.tokens | .id_token, .access_token, .refresh_token | strings
    | (if startswith("eyJ") then index(".") + 1 else 0 end) as $start
    | range($start; length - 23; 24) as $i | .[$i:$i + 24]' "$auth" >> "$fingerprints" 2>/dev/null || true
}

args=(
  exec --ignore-user-config --skip-git-repo-check
  --cd "$GITHUB_WORKSPACE"
  --model "$model"
  --config 'model_reasoning_effort="medium"'
  --config 'default_permissions=":read-only"'
  --output-last-message "$output_file"
)
if [ -n "$schema_file" ]; then
  args+=(--output-schema "$schema_file")
fi

fingerprint
status=0
codex "${args[@]}" - < "$prompt_file" > "$log" 2>&1 || status=$?
fingerprint

if [ ! -s "$fingerprints" ]; then
  echo "::error::Could not read the Codex login at $auth."
  exit 1
fi

if [ -f "$output_file" ] && grep -Fqf "$fingerprints" "$output_file"; then
  : > "$output_file"
  echo "::error::Codex output contained the runner's Codex login. Output and log withheld."
  exit 1
fi

if grep -Fqf "$fingerprints" "$log"; then
  echo "::warning::Codex log contained the runner's Codex login. Log withheld."
else
  cat "$log"
fi
exit "$status"
