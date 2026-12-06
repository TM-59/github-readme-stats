# TM-59 fork

Work on this fork's `master` through a pull request. Keep upstream application
code and snapshots intact unless the task specifically needs a product change.

## Runtime

- Development: Node 26.14.0 (`.nvmrc`); CI: Node 26.x with `check-latest: true`.
- Minimum supported Node: 24 (`package.json` and lockfile). This is a lower bound,
  with no upper version limit.
- Use `npm ci` and `make test` for the existing unit suite. `make check` adds
  ESLint and the existing benchmark, with one worker and a five minute timeout per
  command. Checks use mocks and require no account or production credentials.
- Results are ignored under `test-results/<run_id>/`: native Jest JSON/JUnit,
  logs, coverage, benchmark samples, and a summary. `test-results/summary.json`
  points to the latest run. Existing npm commands remain available.
- Performance checks stay local. The PR gate runs unit tests, lint and formatting,
  with path filters and cancellation of superseded runs. Upstream-only automation
  does not authorize running deployments or external services for this fork.
- `vercel.json` disables automatic Git deployments. Runtime maintenance requires
  local and CI validation and must not deploy the fork automatically.

## Numeric compatibility

Node 18.20.8 and 26.14.0 can differ in the final floating point digits of rank
percentiles. Non-integer percentile expectations use Jest `expect.closeTo(..., 12)`;
rank labels and object structure remain exact. The product formula and snapshots
are unchanged. Affected SVG animation CSS can differ by about 6e-14; this is not a
byte-for-byte guarantee for computed ranks. See [runtime validation](docs/node-runtime.md).
