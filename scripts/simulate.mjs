import { writeFileSync } from "node:fs";
import { RULES } from "../src/lib/forge.ts";
import { playCampaign, summarize } from "./campaign.mjs";
const count = Number(process.env.SIM_RUNS || 1500);
if (!Number.isSafeInteger(count) || count < 1 || count > 100000)
  throw Error("SIM_RUNS must be 1..100000");
const costsBefore = [4, 6, 8, 10, 12];
const beforeRules = RULES.map((r, i) =>
  i < 15 ? r : [costsBefore[i - 15], ...r.slice(1)],
);
const batches = [
  { name: "before", policy: "asNeeded", rules: beforeRules },
  { name: "after", policy: "asNeeded", rules: RULES },
  { name: "bank60000", policy: "bank60000", rules: RULES },
];
const results = {};
for (const batch of batches) {
  const rows = [];
  for (let seed = 1; seed <= count; seed++)
    rows.push(playCampaign({ ...batch, seed }).metrics);
  results[batch.name] = summarize(rows);
  console.log(`${batch.name}: ${count}/${count} complete`);
}
const report = {
  runsPerPolicy: count,
  seeds: `1..${count}`,
  randomStreams:
    "independent early enhancement / late enhancement / hunt; paired by seed",
  policy:
    "sell only when unable to afford enhancement; repair from loot; restore latest destroyed weapon",
  costs: { before: costsBefore, after: RULES.slice(15).map((r) => r[0]) },
  results,
};
const outArg = process.argv.indexOf("--out");
if (outArg !== -1) {
  if (!process.argv[outArg + 1]) throw Error("--out requires a path");
  writeFileSync(
    process.argv[outArg + 1],
    JSON.stringify(report, null, 2) + "\n",
  );
}
console.log(JSON.stringify(report, null, 2));
