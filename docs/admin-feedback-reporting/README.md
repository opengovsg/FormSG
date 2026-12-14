# Ease ratings by task

Run [ease-by-task.json](./ease-by-task.json) as a native MongoDB query on the `adminFeedback` collection. It returns the number of ease ratings and their average on the 1–5 scale for each task with answers. Both download versions count toward accessing responses. Editing an answer updates its existing record.

Before enabling `admin-feedback-ease-of-use`, check the live overall and weekly CSAT reports, including their per-trigger and All counts (Metabase cards 6931, 6933, 6935 and 7888), and the division report card with its owner. Their star-rating counts should include only records with a numeric `csat`. For example, an ease-only record plus one paired record with CSAT 4 should yield one satisfaction response averaging 4. The comment on a paired record can refer to either question. Check that the satisfaction-comments view (card 6934) identifies or excludes those shared comments.

## Quarterly response rates

Run [quarterly-response-rates.json](./quarterly-response-rates.json) on `analyticsEvents` with read access to `adminFeedback`. It returns the number of distinct paired prompts recorded for each task and Singapore quarter, the number answered per question, and each question’s response rate. Format the two rates as percentages.

A prompt enters the report when its visible display reaches the authenticated form analytics endpoint. Both answers count in that display’s quarter, even if the admin answers or edits later. A dismissed prompt contributes one display and zero answers. An answer matches only a display with the same ID, admin, form and trigger. Earlier surveys, flag-off surveys and prompts with missing display events do not contribute to either side of the response rate. Feedback saves still work if analytics is unavailable.
