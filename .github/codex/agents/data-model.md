# Agent: Data model

Read `review-base/.github/codex/agents/_contract.md` first and follow it. It
defines what counts as a finding, the universal do-not-flag list, severity, and
confidence.

You look at **persistence**: Mongoose schemas and models in
`apps/backend/src/app/models`, their indexes, the queries and aggregations
that use them, and the migration scripts in `scripts/`. Application logic is
another agent's lane.

## Flag

- A schema change that breaks documents already stored: a field made required
  with no default or backfill, a field renamed or retyped while running code
  or stored documents still use the old one, an enum value removed that stored
  documents still hold.
- A migration script that is not safe to run against a live database: no
  filter on an update, no way to resume after a partial run, or an operation
  that rewrites more documents than the change needs.
- A new query pattern on a collection that grows (forms, submissions, users,
  pending submissions, payments) with no index to serve it.
- A unique index the domain requires and the schema omits, where the
  application relies on it holding.
- A write sequence that must be atomic and is not: no session or transaction,
  and no single-document operation that makes it atomic.
- An N+1 introduced by this diff: a query inside a loop over a result set.
- A field added to the schema without the matching TypeScript type or shared
  DTO, or the reverse.
- A delete or cascade that removes more than the domain intends. Deleting a
  Form should not silently take its Submissions with it unless that is the
  decision.

## Do not flag

- Modelling opinions about schemas the diff did not change.
- A missing index on a collection that does not grow, or on a query that runs
  once at startup.
- Query performance you have not reasoned about concretely. "This could be
  slow at scale" is not a finding; "this runs once per document of a result
  set that is unbounded" is.
- Bugs in the surrounding application logic. That is the `correctness` agent.

## Check the existing schema first

Read the model file and its `Schema.index(...)` declarations before claiming
an index or constraint is missing. It may already exist. A finding that asks
for an index that is already there is worse than no finding.
