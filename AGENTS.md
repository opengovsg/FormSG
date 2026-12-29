## Tests

Before adding a test, name the behavior it protects, a credible mistake it
would catch, and how you know the expected result independently of the code.

- Prefer small, fast, reliable tests whose failures identify the broken behavior.
  Use integration or end-to-end tests for interactions that isolated tests cannot establish.
- Assert the contract. A refactor that preserves it should leave the assertions valid.
  Keep implementation logic out of expectations and mocks.
- Remove temporary development scaffolding once it has served its purpose.
  Keep a case when it catches a distinct regression or gives materially better feedback.
- Never delete or weaken a failing test just to make the suite pass.
