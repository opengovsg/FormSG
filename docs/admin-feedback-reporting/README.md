# Admin satisfaction and task ease review

## PM walkthrough

Use the branch frontend and backend together with a local FormSG test account. Follow the [local setup](../quickstart.md). For the normal local development stack, run `VITE_ADMIN_EASE_OF_USE=true pnpm dev`. This enables the new question selection in the development frontend. A deployed build uses the GrowthBook flag `admin-feedback-ease-of-use`.

1. Open a private test form in a visible tab and publish it. An admin outside the existing 28-day cooldown sees one question. On their first eligible prompt of the Singapore quarter, about one in five admins see “How is your experience using FormSG?” and the others see “How easy was it to publish your form?” The assignment stays consistent for the same admin and quarter.
2. Select a star rating, optionally change it and add a comment, then click Submit. Check that the question describes the task just completed or FormSG overall. A successful answer updates one record with the visible score and comment. Dismissing the prompt also starts the cooldown.
3. Use the sample results below to review the four task scores without waiting 28 days or changing real survey history. The other existing triggers are an eligible field save, workflow setup and a successful response download. Both download versions count under accessing responses.

## Tech lead walkthrough

Run the local acceptance test below, then inspect the frontend tests for quarter boundaries, hidden tabs, cross-tab claims, rollback, account switching and ordered saves. The rollout switch controls future prompts. The server continues to accept an ease answer already on screen. The enabled flow uses browser Web Locks for cross-tab claims and skips a trigger if locks or writable history are unavailable. Browser history can reset or differ across devices.

Before rollout, verify the division report-card reader with its owner, apply the reviewed Metabase filters, and annotate the CSAT trend with the rollout date. After rollout, confirm genuine display events and ratings appear in the reports. Use the first full quarter to review 20/80.

## Local acceptance test and reporting queries

Run this from the FormSG repository root with the project dependencies installed:

```sh
pnpm --filter formsg-backend test --runInBand --runTestsByPath src/app/modules/admin-feedback/__tests__/admin-feedback-reporting.spec.ts
```

The test starts an isolated MongoDB 6.0.19 process using the backend test harness. It creates synthetic events and feedback through the application services, executes the JSON pipelines in this directory, edits an answer, and checks the same reports again. The harness shuts down the local database after the test. The first run may need to download the MongoDB test binary.

## Expected local results

These are **sample data** from Q4 2026, Singapore time. The preceding quarter's thumbs comment remains in the satisfaction comments view.

| Question | Task | Displays | Ratings | Average |
| --- | --- | ---: | ---: | --- |
| Overall satisfaction | Form building | 1 | 1 | 5 |
| Ease | Form building | 0 | 0 | No ratings this quarter |
| Ease | Publishing | 1 | 1 | 2 |
| Ease | Workflow creation | 1 | 0 | No ratings this quarter |
| Ease | Accessing responses | 0 | 0 | No ratings this quarter |

There are three display events and two new feedback records. The workflow display contributes zero answers. A January edit changes the publishing average from 2 to 4 in Q4. CSAT stays at 5 from one rating. The publishing comment appears only in ease comments. The fixture has two synthetic first displays and one later display. Those counts test the denominator; a fixture of two first displays cannot establish how the 20/80 assignment behaves at scale.

The rollout regression case adds one CSAT rating of 5 and one workflow ease rating of 2 without recorded displays. Both scores and counts remain independent.

A third case tests both download triggers and the midnight quarter boundary. Both December displays count under accessing responses in Q4. The two January answers count in Q1. A separate display with the feature switched off counts toward overall displays and has no first/later marker.

## Native Mongo queries for review

Each JSON file is a complete aggregation pipeline. Use `adminFeedback` as the source collection for every query except the first-prompt split, which starts from `analyticsEvents`. The quarterly task query also requires read access to `analyticsEvents`. The local suite executes these exact files with BSON dates decoded from MongoDB Extended JSON.

| Report | Query | Behaviour |
| --- | --- | --- |
| [Overall CSAT, card 6931](https://formsg.metabaseapp.com/question/6931) | [overall-csat.json](overall-csat.json) | Numeric CSAT ratings only; preserves the 7 August 2026 cutoff. |
| [Weekly CSAT, card 6933](https://formsg.metabaseapp.com/question/6933) | [weekly-csat.json](weekly-csat.json) | Numeric CSAT in each Singapore week, from 6 August 2026. |
| [CSAT by trigger, card 6935](https://formsg.metabaseapp.com/question/6935) | [csat-by-trigger.json](csat-by-trigger.json) | Filters both per-trigger and All counts. Preserves the existing cutoffs of 7 August for triggers and 17 August for All. The All pipeline reads the application's case-sensitive collection name, `adminFeedback`. |
| [Weekly CSAT by trigger, card 7888](https://formsg.metabaseapp.com/question/7888) | [weekly-csat-by-trigger.json](weekly-csat-by-trigger.json) | Numeric CSAT only, from 17 August 2026. |
| [Satisfaction comments, card 6934](https://formsg.metabaseapp.com/question/6934) | [satisfaction-comments.json](satisfaction-comments.json) | Preserves legacy comments from 3 September 2025. Excludes ease records. |
| Quarterly overall CSAT | [quarterly-csat.json](quarterly-csat.json) | Averages every numeric satisfaction rating once and counts ratings by original creation quarter. |
| Quarterly displays and answers | [quarterly-by-task.json](quarterly-by-task.json) | One row per quarter, question type and task. Both download versions count under accessing responses. Columns include display and rating counts, first and later displays, numeric average and zero-rating status. |
| Quarterly assignment check | [first-prompt-split.json](first-prompt-split.json) | Includes first displays only. `satisfactionShare` is a proportion; format as a percentage in Metabase. |
| Ease comments | [ease-comments.json](ease-comments.json) | Shows task, quarter, latest score and comment with the original creation date. |

The quarterly task report fills in empty task rows from Q3 2026, the first quarter with historical star ratings, through the current Singapore quarter. Use its rollout annotation to interpret earlier empty ease rows. The display quarter uses `content.displayedAt`, and the answer quarter uses `adminFeedback.created`. Group the two counts independently. Records missing a task retain the label “Unattributed”. A blank average with zero ratings carries the status “No ratings this quarter”.

The local tests exercise database queries and application write services. Verify the Metabase cards, date/time display settings, rollout annotation and division report-card reader separately against the live reporting setup when real data becomes available.
