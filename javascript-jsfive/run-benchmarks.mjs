// jsfive benchmark harness.
//
// Mirrors the python-pyfive suite: every file in ./benchmarks exports the
// timed operation (run), per round initialization (setup, untimed) and a
// validation function (assert). The runner executes, next to some warmup
// rounds, `rounds` rounds per benchmark -- calling setup before every round
// and timing only the run itself, exactly like pytest-benchmark's
// `benchmark.pedantic(run, setup=setup, iterations=1, rounds=N)`.
//
// The results (mean duration per run, in microseconds) are written to
// output.json next to this file for processing/Program.cs to pick up.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const suiteRoot = dirname(fileURLToPath(import.meta.url));
const benchmarksFolder = resolve(suiteRoot, "benchmarks");
const outputFilePath = resolve(suiteRoot, "output.json");

const benchmarkFiles = readdirSync(benchmarksFolder)
  .filter((file) => file.endsWith(".mjs"))
  .sort();

const results = [];

console.log(`jsfive benchmarks (${benchmarkFiles.length} benchmark file(s))\n`);

for (const file of benchmarkFiles) {
  const benchmark = await import(resolve(benchmarksFolder, file));
  const name = benchmark.name ?? file.replace(/\.mjs$/, "");

  if (benchmark.supported === false) {
    console.log(`  ${name}: SKIPPED (${benchmark.reason})`);
    continue;
  }

  const rounds = benchmark.rounds ?? 30;
  const warmupRounds = benchmark.warmupRounds ?? 2;

  // Warmup for JIT compilation and file-system caches.
  for (let i = 0; i < warmupRounds; i++) {
    benchmark.setup();
    benchmark.run();
  }

  // Measurement: setup is untimed and runs before every round.
  const durations = new Array(rounds);
  for (let i = 0; i < rounds; i++) {
    benchmark.setup();
    const start = process.hrtime.bigint();
    benchmark.run();
    const end = process.hrtime.bigint();
    durations[i] = Number(end - start) / 1000; // nanoseconds -> microseconds
  }

  // Validate on a fresh result (untimed).
  benchmark.setup();
  benchmark.assert(benchmark.run());

  durations.sort((a, b) => a - b);
  const mean = durations.reduce((a, b) => a + b, 0) / rounds;
  const median = durations[Math.floor(rounds / 2)];

  console.log(
    `  ${name}: mean ${mean.toFixed(1)} µs | median ${median.toFixed(1)} µs | min ${durations[0].toFixed(1)} µs | max ${durations[rounds - 1].toFixed(1)} µs | ${rounds} round(s)`
  );

  results.push({ name, rounds, mean });
}

writeFileSync(outputFilePath, JSON.stringify(results, null, 2));

console.log(`\n${results.length} benchmark result(s) written to output.json`);
