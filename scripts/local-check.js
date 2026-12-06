import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  copyFileSync,
} from "node:fs";

const started = new Date();
const runId = `${started.toISOString().replace(/[:.]/g, "-")}-${process.pid}`;
const directory = `test-results/${runId}`;
mkdirSync(directory, { recursive: true });
const definitions = {
  unit: ["test", "--", "--runInBand"],
  quality: ["run", "lint"],
  perf: ["run", "bench", "--", "--runInBand"],
};
const suites = [];
let exitCode = 0;
for (const kind of process.argv.slice(2)) {
  if (!Object.hasOwn(definitions, kind)) {
    throw new Error(`Unknown check: ${kind}`);
  }
  const args = [...definitions[kind]];
  const json = `${directory}/${kind}.json`;
  const junit = `${directory}/${kind}-checks.xml`;
  if (kind !== "quality") {
    args.push("--json", `--outputFile=${json}`, "--reporters=default");
    args.push(`--cacheDirectory=${directory}/jest-cache`);
    if (kind === "unit") {
      args.push(`--coverageDirectory=${directory}/coverage`);
    }
    if (kind === "perf") {
      args.push("--reporters=jest-bench/reporter");
    }
    args.push("--reporters=jest-junit");
  }
  const before = Date.now();
  const result = spawnSync("npm", args, {
    encoding: "utf8",
    timeout: 300_000,
    maxBuffer: 16 * 1024 * 1024,
    env: {
      ...process.env,
      CI: "1",
      JEST_JUNIT_OUTPUT_DIR: directory,
      JEST_JUNIT_OUTPUT_NAME: `${kind}-checks.xml`,
    },
  });
  writeFileSync(`${directory}/${kind}.log`, result.stdout + result.stderr);
  process.stdout.write(result.stdout || "");
  process.stderr.write(result.stderr || "");
  const code = result.error ? 1 : (result.status ?? 1);
  exitCode ||= code;
  const data = existsSync(json) ? JSON.parse(readFileSync(json, "utf8")) : null;
  if (kind === "perf" && existsSync("benchmarks/result.txt")) {
    copyFileSync("benchmarks/result.txt", `${directory}/bench.txt`);
  }
  const counts = data
    ? {
        tests: data.numTotalTests,
        failures: data.numFailedTests,
        errors: data.numRuntimeErrorTestSuites,
        skipped: data.numPendingTests + data.numTodoTests,
      }
    : { tests: 1, failures: code ? 1 : 0, errors: 0, skipped: 0 };
  if (!existsSync(junit)) {
    writeFileSync(
      junit,
      `<testsuite name="${kind}" tests="1" failures="${code ? 1 : 0}"><testcase name="${kind}">${code ? '<failure message="Command failed; see local log"/>' : ""}</testcase></testsuite>`,
    );
  }
  suites.push({
    kind,
    framework: kind === "quality" ? "ESLint" : "Jest",
    command: ["npm", ...args],
    status: code ? "fail" : "pass",
    duration_seconds: (Date.now() - before) / 1000,
    counts,
    junit,
    requirements: [],
    reason: result.error ? result.error.message : null,
  });
}
const git = (args) =>
  spawnSync("git", args, { encoding: "utf8" }).stdout.trim();
const counts = { tests: 0, failures: 0, errors: 0, skipped: 0 };
for (const suite of suites) {
  for (const key of Object.keys(counts)) {
    counts[key] += suite.counts[key];
  }
}
const summary = {
  schema_version: 1,
  run_id: runId,
  repository: "TM-59/github-readme-stats",
  commit: git(["rev-parse", "HEAD"]),
  dirty: Boolean(git(["status", "--porcelain"])),
  started_at: started.toISOString(),
  finished_at: new Date().toISOString(),
  duration_seconds: (Date.now() - started.getTime()) / 1000,
  status: exitCode ? "fail" : "pass",
  exit_code: exitCode,
  environment: {
    os: process.platform,
    architecture: process.arch,
    tools: { node: process.version },
    jobs: 1,
    seed: null,
  },
  counts,
  coverage: {
    status: "not_measured",
    line_percent: null,
    branch_percent: null,
    reason: "See the native coverage report in the unit run directory.",
  },
  metrics: [],
  suites,
};
const output = JSON.stringify(summary, null, 2) + "\n";
writeFileSync(`${directory}/summary.json`, output);
writeFileSync("test-results/summary.json", output);
process.exitCode = exitCode;
