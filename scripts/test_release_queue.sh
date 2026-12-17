#!/bin/bash
# Exercise the read-only queue against a sequence of GitHub Actions responses.
set -euo pipefail
scripts=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
export PATH="$tmp:$PATH" RUN_ID=10 GITHUB_REPOSITORY=example/test

cat > gh <<'MOCK'
#!/bin/bash
set -eu
case "$*" in
  */workflows/release.yml/runs\?per_page=100)
    echo '{"workflow_runs":[{"id":10,"status":"in_progress"},{"id":9,"status":"completed"}]}'
    echo '{"workflow_runs":[{"id":11,"status":"queued"},{"id":8,"status":"waiting"}]}' ;;
  */runs/11) echo '{"status":"queued","run_attempt":1}' ;;
  */runs/11/attempts/1/jobs\?per_page=100)
    echo '{"jobs":[{"name":"Wait for previous production review","status":"queued"}]}' ;;
  */runs/8)
    if [[ "$SCENARIO" == cancelled && -f polled ]]; then
      echo '{"status":"completed","run_attempt":2,"conclusion":"cancelled"}'
    else
      echo '{"status":"in_progress","run_attempt":2}'
    fi ;;
  */runs/8/attempts/2/jobs\?per_page=100)
    echo '{"jobs":[{"name":"Wait for previous production review","status":"completed","conclusion":"success"}]}'
    state=in_progress
    if [[ ! -f polled ]]; then
      case "$SCENARIO" in
        building|cancelled) exit 0 ;;
        review) state=waiting ;;
        outage) exit 1 ;;
      esac
    fi
    jq -n --arg state "$state" '{jobs:[
      {name:"Deploy app to production / Deploy / Ensure base images / Build base images",status:"completed"},
      {name:"Deploy app to production / Deploy / Deploy to ECS",status:"in_progress"},
      {name:"Deploy PDF generator to production / Deploy / SAM",status:"completed"},
      {name:"Deploy scheduled closure to production / Deploy / SAM",status:"completed"},
      {name:"Deploy virus scanner to production / Deploy / GuardDuty",status:$state}
    ]}' ;;
  *) echo "Unexpected request $*" >&2; exit 1 ;;
esac
MOCK
cat > ./sleep <<'MOCK'
#!/bin/bash
[[ "$1" == 30 && ! -f polled ]] || exit 1
touch polled
MOCK
chmod +x gh sleep
for scenario in building review cancelled ecs-wait outage; do
  mkdir "$scenario"
  (
    cd "$scenario"
    export SCENARIO="$scenario"
    if [[ "$scenario" == outage ]]; then
      if bash "$scripts/wait_for_release.sh"; then exit 1; fi
    else
      bash "$scripts/wait_for_release.sh"
      if [[ "$scenario" == ecs-wait ]]; then
        [[ ! -f polled ]]
      else
        [[ -f polled ]]
      fi
    fi
  )
done
echo "Release queue checks passed"
