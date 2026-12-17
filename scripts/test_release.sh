#!/bin/bash
# Offline integration checks for release discovery and Slack payloads.
set -euo pipefail
scripts=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
export GITHUB_OUTPUT="$tmp/output"
git init -q
git config user.name Test
git config user.email test@example.invalid
mkdir -p packages/sdk
echo '{"version":"1.0.0"}' > package.json
cp package.json packages/sdk/
commit() {
  git add package.json packages/sdk/package.json
  git commit -qm "$1" --allow-empty
  git update-ref refs/remotes/origin/develop HEAD
}
check() {
  : > "$GITHUB_OUTPUT"
  bash "$scripts/find_release.sh"
  diff -u <(printf '%s' "$1") "$GITHUB_OUTPUT"
}
commit source
source_sha=$(git rev-parse HEAD)
check ''
echo '{"version":"1.0.1"}' > package.json
commit app
git tag -a v1.0.1 -m app
check $'tag=v1.0.1\nsdk=\n'
cp package.json packages/sdk/
commit sdk
git tag sdk-v1.0.1
pair=$'tag=v1.0.1\nsdk=sdk-v1.0.1\n'
check "$pair"
git checkout -q --detach "$source_sha"
check "$pair"
git checkout -q --detach sdk-v1.0.1
commit feature
feature=$(git rev-parse HEAD)
check ''
commit later
git checkout -q --detach "$feature"
if bash "$scripts/find_release.sh" > error.log; then exit 1; fi
grep -q 'Develop advanced' error.log
git checkout -q --detach "$source_sha"
check "$pair"

export GITHUB_REPOSITORY=example/test RUN_ID=1 RUN_URL=https://example.invalid
export VERSION=v1.0.1 REUSED=true GITHUB_RUN_ATTEMPT=2 RELEASER=test
export SLACK_CHANNEL_ID=C1 SLACK_BOT_TOKEN=fake RUNNER_TEMP="$tmp"
export PATH="$tmp:$PATH"
cat > gh <<'MOCK'
#!/bin/bash
case "$*" in
  release*) echo "## What's Changed"
    echo '* Fix <test> by @dev in https://github.com/example/test/pull/1' ;;
  */pending_deployments)
    if [[ -e pending ]]; then echo '[]'; else
      touch pending
      echo '[{"environment":{"name":"production"}}]'
    fi ;;
  */approvals)
    jq -n --arg state "${REVIEW:-approved}" '[{state:$state,environments:[{name:"production"}],user:{login:"dev"}}]' ;;
  */attempts/"$GITHUB_RUN_ATTEMPT"/jobs\?per_page=100)
    jq -n --arg state "$JOB_STATE" '{
      jobs: [
        {name:"Deploy app to production / Deploy / Ensure base images / Build base images",status:"completed"},
        {name:"Deploy app to production / Deploy / Deploy to ECS",status:$state},
        {name:"Deploy PDF generator to production / Deploy / SAM",status:"completed"},
        {name:"Deploy scheduled closure to production / Deploy / SAM",status:"completed"},
        {name:"Deploy virus scanner to production / Deploy / GuardDuty",status:"completed"}
      ]}' ;;

esac
MOCK
cat > curl <<'MOCK'
#!/bin/bash
jq -c . <<<"${!#}" >> messages
echo '{"ok":true,"ts":"123.4"}'
MOCK
printf '#!/bin/bash\nexit 0\n' > ./sleep
chmod +x gh curl sleep
notify="$scripts/notify_prod_approval.sh"
: > "$GITHUB_OUTPUT"
bash "$notify" start
grep -qx 'ts=123.4' "$GITHUB_OUTPUT"
export SLACK_THREAD_TS=123.4
GITHUB_RUN_ATTEMPT=1 bash "$notify" watch
RESULTS='{"deploy-prod":{"result":"success"}}' bash "$notify" result
RESULTS='{"smoke-stg":{"result":"failure"},"deploy-prod":{"result":"skipped"}}' bash "$notify" result
RESULTS='{"deploy-prod":{"result":"cancelled"}}' bash "$notify" result
jq -es '
  (.[0].blocks[0].text.text | contains("reused tag · attempt 2")) and
  (.[1].blocks | any(.type == "actions")) and
  (.[3].text | contains("approved by")) and
  (.[5].text | contains("live in production")) and
  (.[7].text | contains("failed at smoke-stg")) and
  (.[9].text | contains("cancelled")) and
  (.[1:] | all((.ts // .thread_ts) == "123.4")) and
  (map(select(.blocks)) | all(.blocks[-1].text.text | contains("Fix &lt;test&gt;")))
' messages >/dev/null
# A review completed before the first poll. No sleeps, reminders or invented duration.
printf '#!/bin/bash\nexit 1\n' > ./sleep
export DETECT_TIMEOUT_SECONDS=0
for review in approved rejected; do
  : > messages
  GITHUB_RUN_ATTEMPT=1 JOB_STATE=completed REVIEW="$review" bash "$notify" watch
  jq -es --arg review "$review" '
    length == 2 and .[0].ts == "123.4" and .[1].thread_ts == "123.4" and
    (.[0].text | contains($review + " by `dev`") and (contains("after") | not))
  ' messages >/dev/null
done

# An old approval and finished base images must not bypass a new ECS review.
: > messages
JOB_STATE=waiting bash "$notify" watch
[[ ! -s messages ]]
JOB_STATE=in_progress REVIEW=rejected bash "$notify" watch
jq -es 'length == 2 and (.[0].text | contains("no longer waiting"))' messages >/dev/null
: > messages
SLACK_THREAD_TS="" JOB_STATE=completed bash "$notify" watch
jq -es 'length == 1 and .[0].ts == null' messages >/dev/null
echo "Release checks passed"
