# Node runtime validation

Validated on 2026-12-06. Development uses Node **26.14.0**, the latest stable release
in the [official distribution index](https://nodejs.org/dist/index.json) at the time
of this check. The [official release schedule](https://github.com/nodejs/Release#release-schedule)
lists 26 as Active LTS and 24 as Maintenance LTS. `engines >=24.0.0` is a minimum,
not a pin or upper limit. All six inherited workflow matrices use 26.x.
Each setup step sets `check-latest: true`: without it, the first PR's hosted
runner selected cached 26.13.1 despite 26.14.0 being available. See the
[setup-node input documentation](https://github.com/actions/setup-node#usage).

`make test` runs the existing Jest suite. `make check` also runs ESLint and the
existing four benchmarks. Each run saves native Jest JSON and
[jest-junit](https://github.com/jest-community/jest-junit) XML, logs, coverage and
benchmark samples under the ignored `test-results/<run_id>/`. The summary records
the Node version, commit, dirty state and exit status, including failures. Benchmark
means are observations from a shared host, not a performance improvement claim.

The Node 18.20.8 baseline passed 218 tests, eight snapshots, lint and four benchmarks.
The first Node 26.14.0 run exposed an exact floating point expectation:
`65.02918514848255` became `65.02918514848257`, with the same B- rank. ECMAScript
[Number::exponentiate](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html#sec-numeric-types-number-exponentiate)
allows implementation-approximated results. Non-integer rank expectations now use
[Jest's closeTo matcher](https://jestjs.io/docs/29.7/expect#expectclosetonumber-numdigits)
at twelve decimal places, preserving exact rank labels and object structure.
The Node 26 rerun and the minimum-version check on Node 24.20.0 both passed the
full suite, all eight snapshots, lint and four benchmarks. All 391 lockfile packages
that declare a Node engine accept both tested versions.

A synthetic English/Japanese rendering comparison covered stats, repository,
gist, languages, WakaTime and a computed-rank card: 10/12 SVGs matched byte for byte.
The two computed-rank cards differed only in animation `stroke-dashoffset`,
`163.4361682651226` versus `163.43616826512266`; their displayed text matched.
The product formula, rank thresholds, existing snapshots and application code were
unchanged. Live API calls, hosted deployment and production behavior were not tested.

The existing Vercel integration started a preview automatically when the PR was
opened. `vercel.json` now sets `git.deploymentEnabled` to `false`, following the
[official Git configuration](https://vercel.com/docs/project-configuration/git-configuration#turning-off-all-automatic-deployments),
to prevent further automatic deployments during runtime maintenance.
