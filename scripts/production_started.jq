# Input is the paginated jobs response for one run attempt. Only the ECS
# deployment itself requires review, not its base-image build.
[.[].jobs[] | select(.name | test("^Deploy .* to production / "))
  | select(.name | contains(" / Ensure base images / ") | not)] as $jobs
| ($jobs | map(.name | split(" / ")[0]) | unique) == [
    "Deploy PDF generator to production",
    "Deploy app to production",
    "Deploy scheduled closure to production",
    "Deploy virus scanner to production"
  ]
  and all($jobs[]; .status == "in_progress" or .status == "completed")
