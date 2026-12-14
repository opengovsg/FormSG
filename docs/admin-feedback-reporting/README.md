# Admin satisfaction and task ease review

## PM walkthrough

Use the branch frontend and backend together with a local FormSG test account. Follow the [local setup](../quickstart.md). For the normal local development stack, run `VITE_ADMIN_EASE_OF_USE=true pnpm dev`. This enables the two-question survey in the development frontend. A deployed build uses the GrowthBook flag `admin-feedback-ease-of-use`.

1. Publish a private test form in a visible tab. An admin outside the existing 28-day cooldown sees both five-star questions: “How easy was it to publish your form?” followed by “How is your experience using FormSG?”.
2. Select either score. Check that “Tell us more” opens automatically and the other question remains available. Type a comment, change the first score and answer the other question. The draft stays visible until Submit. The admin can also leave either question blank.
3. The first saved rating creates one feedback record. Edits and the second rating update it. A dismissible prompt starts the shared cooldown as soon as it appears. Other triggers are an eligible field save, workflow setup and a successful response download. Both download versions count under accessing responses.

## Tech lead walkthrough

Run the local acceptance test below, then inspect the frontend tests for cooldowns, hidden tabs, cross-tab claims, rollback, account switching and ordered saves. The rollout switch controls future prompts. The server continues to accept a paired answer already on screen. The enabled flow uses browser Web Locks for cross-tab claims and skips a trigger if locks or writable history are unavailable. Browser history can reset or differ across devices.

Before rollout, verify the division report-card reader with its owner, apply the reviewed Metabase filters, and annotate the CSAT trend with the rollout date. After rollout, confirm genuine display events and ratings appear in the reports.

## Local acceptance test and reporting queries

Run this from the FormSG repository root with the project dependencies installed:

```sh
pnpm --filter formsg-backend test --runInBand --runTestsByPath src/app/modules/admin-feedback/__tests__/admin-feedback-reporting.spec.ts
```

The test starts an isolated MongoDB 6.0.19 process using the backend test harness. It creates synthetic events and feedback through the application services, executes the JSON pipelines in this directory, edits an answer, and checks the same reports again. The harness shuts down the local database after the test. The first run may need to download the MongoDB test binary.

## Expected local results

The paired-survey fixture has two publishing prompts in December. One admin rates ease 2, adds a satisfaction score of 5 in January and changes ease to 4. The other rates only satisfaction, at 3. Both leave one comment. The report attributes all scores to the quarter when each record was created.

| Question | Eligible displays | Ratings | Response rate | Average |
| --- | ---: | ---: | ---: | ---: |
| Task ease | 2 | 1 | 50% | 4 |
| Overall satisfaction | 2 | 2 | 100% | 4 |

The two display events contribute to both denominators. Adding the display counts across questions would double-count paired prompts. To count survey appearances, count the original `admin.feedback.displayed` events once each. The shared comments appear once each in the paired comments report with their available scores.

Additional cases cover historical single-question displays, edits and comments, ratings without a display, a dismissed prompt, both download triggers and Singapore quarter boundaries.

## Native Mongo queries for review

Each JSON file is a complete aggregation pipeline. Use `adminFeedback` as the source collection for every query. The quarterly task query also requires read access to `analyticsEvents`. The local suite executes these exact files with BSON dates decoded from MongoDB Extended JSON.

| Report | Query | Behaviour |
| --- | --- | --- |
| [Overall CSAT, card 6931](https://formsg.metabaseapp.com/question/6931) | [overall-csat.json](overall-csat.json) | Numeric CSAT ratings only; preserves the 7 August 2026 cutoff. |
| [Weekly CSAT, card 6933](https://formsg.metabaseapp.com/question/6933) | [weekly-csat.json](weekly-csat.json) | Numeric CSAT in each Singapore week, from 6 August 2026. |
| [CSAT by trigger, card 6935](https://formsg.metabaseapp.com/question/6935) | [csat-by-trigger.json](csat-by-trigger.json) | Filters both per-trigger and All counts. Preserves the existing cutoffs of 7 August for triggers and 17 August for All. The All pipeline reads the application's case-sensitive collection name, `adminFeedback`. |
| [Weekly CSAT by trigger, card 7888](https://formsg.metabaseapp.com/question/7888) | [weekly-csat-by-trigger.json](weekly-csat-by-trigger.json) | Numeric CSAT only, from 17 August 2026. |
| [Satisfaction comments, card 6934](https://formsg.metabaseapp.com/question/6934) | [satisfaction-comments.json](satisfaction-comments.json) | Preserves legacy comments from 3 September 2025. Includes only historical and single-question satisfaction comments. |
| Quarterly overall CSAT | [quarterly-csat.json](quarterly-csat.json) | Averages every numeric satisfaction rating once and counts ratings by original creation quarter. |
| Quarterly displays and answers | [quarterly-by-task.json](quarterly-by-task.json) | One row per quarter, question type and task. Both download versions count under accessing responses. Includes eligible displays, ratings, average and response rate for each question. Format response rates as percentages. A zero display count gives a blank rate. |
| Ease comments | [ease-comments.json](ease-comments.json) | Retains historical single-question ease comments. |
| Paired survey comments | [paired-comments.json](paired-comments.json) | One row per shared comment, with the task, creation quarter and available scores. |

The quarterly task report fills in empty task rows from Q3 2026, the first quarter with historical star ratings, through the current Singapore quarter. Use its rollout annotation to interpret earlier empty ease rows. The display quarter uses `content.displayedAt`, and the answer quarter uses `adminFeedback.created`. Group the two counts independently. Records missing a task retain the label “Unattributed”. A blank average with zero ratings carries the status “No ratings this quarter”.

The local tests exercise database queries and application write services. Verify the Metabase cards, date/time display settings, rollout annotation and division report-card reader separately against the live reporting setup when real data becomes available.
