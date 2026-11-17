import assert from "node:assert/strict";
import {
  fresh,
  load,
  forge,
  hunt,
  settle,
  shop,
  needsSupport,
  RULES,
  seeded,
} from "../src/lib/forge.ts";

// Independent streams keep enhancement outcomes comparable when hunt costs change.
export function playCampaign({
  seed = 1,
  policy = "asNeeded",
  rules = RULES,
  reload = false,
  trace = false,
} = {}) {
  const earlyRng = seeded(seed ^ 0x51e2a91),
    lateRng = seeded(seed ^ 0x8ef1432),
    huntRng = seeded(seed ^ 0x49c7183);
  let s = fresh();
  const metrics = {
    sales: 0,
    supports: 0,
    earlyAttempts: 0,
    lateAttempts: 0,
    hunts: 0,
    loans: 0,
    repairs: 0,
    breaks: 0,
    restores: 0,
    ticketsBought: 0,
    zeroDrops: 0,
    animationMs: 0,
  };
  const events = [];
  const save = (n) => (reload ? load(JSON.stringify(n)) : n);
  function validate() {
    assert.ok(s.gold >= 0 && s.stones >= 0 && s.tickets >= 0);
    assert.ok(s.durability >= 0 && s.durability <= 10);
    assert.ok(s.level === null || (s.level >= 0 && s.level <= 20));
    if (s.level !== null) assert.ok(s.known.includes(s.level));
  }
  function purchase(action) {
    const previous = s;
    s = save(shop(s, action));
    if (trace)
      events.push({
        action,
        from: previous.level,
        to: s.level,
        gold: s.gold,
        stones: s.stones,
        durability: s.durability,
      });
    validate();
  }
  function enhance(early) {
    const previous = s;
    s = save(forge(s, early ? earlyRng : lateRng, rules));
    assert.ok(s.pending?.kind === "forge", "Enhancement must be affordable");
    assert.equal(forge(s, lateRng, rules), s, "Busy enhancement must be inert");
    assert.equal(hunt(s, huntRng), s, "Busy enhancement must block hunts");
    assert.equal(shop(s, "sell"), s, "Busy enhancement must block sales");
    assert.equal(s.durability, previous.durability);
    metrics[early ? "earlyAttempts" : "lateAttempts"]++;
    metrics.animationMs +=
      previous.level < 5
        ? 350
        : previous.level < 15
          ? 700
          : previous.level < 18
            ? 1100
            : 1700;
    const result = s.pending;
    s = save(settle(s));
    assert.equal(settle(s), s);
    if (trace)
      events.push({
        action: "forge",
        from: result.from,
        to: result.to,
        result: result.outcome,
        gold: s.gold,
        stones: s.stones,
        durability: s.durability,
      });
    validate();
  }
  function expedition() {
    const previous = s;
    s = save(hunt(s, huntRng));
    assert.ok(s.pending?.kind === "hunt");
    const result = s.pending;
    assert.equal(s.durability, previous.durability - (result.loan ? 0 : 1));
    assert.equal(hunt(s, huntRng), s, "Busy hunt must not roll again");
    assert.equal(
      s.stones,
      previous.stones,
      "Rewards are held until settlement",
    );
    metrics.hunts++;
    metrics.loans += Number(result.loan);
    metrics.zeroDrops += Number(result.stones === 0);
    metrics.animationMs += 2800;
    s = save(settle(s));
    assert.equal(settle(s), s);
    assert.equal(s.stones, previous.stones + result.stones);
    if (trace)
      events.push({
        action: "hunt",
        weapon: result.weapon,
        loan: result.loan,
        kills: result.kills,
        drop: result.stones,
        durability: s.durability,
      });
    validate();
  }
  let guard = 0;
  while (!s.mine && guard++ < 10000) {
    if (s.gold < rules[s.level][0]) {
      purchase("sell");
      metrics.sales++;
      if (needsSupport(s)) {
        purchase("support");
        metrics.supports++;
      }
    } else if (
      policy === "bank60000" &&
      ((s.level === 2 && s.gold < 1200) || (s.level === 5 && s.gold < 60000))
    ) {
      purchase("sell");
      metrics.sales++;
    } else enhance(true);
  }
  assert.ok(s.mine, "Early loop must reach +15");
  const unlockedAt = s.stats.attempts;
  guard = 0;
  while (s.level !== 20 && guard++ < 10000) {
    if (s.level === null) {
      if (s.tickets) {
        purchase("restore");
        metrics.restores++;
      } else if (s.stones >= 12) {
        purchase("ticket");
        metrics.ticketsBought++;
      } else expedition();
    } else if (s.stones < rules[s.level][0]) {
      if (s.durability === 0) {
        purchase("loot");
        const before = s.durability;
        purchase("repair");
        if (s.durability > before) metrics.repairs++;
      }
      expedition();
    } else enhance(false);
  }
  assert.equal(s.level, 20, "Campaign must reach the ending");
  assert.equal(s.ending, true);
  assert.equal(metrics.hunts, s.stats.hunts);
  metrics.breaks = s.stats.breaks;
  return { state: s, metrics, unlockedAt, events };
}

export function summarize(rows) {
  return Object.fromEntries(
    Object.keys(rows[0]).map((key) => {
      const values = rows.map((row) => row[key]).sort((a, b) => a - b);
      const percentile = (p) => values[Math.ceil(values.length * p) - 1];
      return [
        key,
        {
          median: percentile(0.5),
          p90: percentile(0.9),
          p99: percentile(0.99),
          max: values.at(-1),
        },
      ];
    }),
  );
}
