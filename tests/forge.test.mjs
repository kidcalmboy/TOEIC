import { playCampaign } from "../scripts/campaign.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  fresh,
  load,
  forge,
  hunt,
  settle,
  shop,
  needsSupport,
  NAMES,
  RULES,
  MONSTERS,
  seeded,
} from "../src/lib/forge.ts";
const high = (level = 19) => ({
  ...fresh(),
  level,
  gold: 100000,
  stones: 1000,
  mine: true,
  durability: 7,
});
test("start, two guaranteed upgrades, data and 21 art cases", () => {
  let s = fresh();
  s = settle(forge(s, () => 0.999));
  s = settle(forge(s, () => 0.999));
  assert.equal(s.level, 2);
  assert.equal(s.gold, 240);
  assert.equal(NAMES.length, 21);
  assert.equal(new Set(NAMES).size, 21);
  for (const r of RULES)
    assert.equal(
      r.slice(1).reduce((a, b) => a + b),
      100,
    );
  const art = readFileSync(
    new URL("../src/components/Sword.tsx", import.meta.url),
    "utf8",
  );
  for (let i = 0; i < 21; i++)
    assert.ok(art.split("function RevealArt")[0].includes(`case ${i}:`));
});
test("gold/stone boundary and permanent unlock; durability preserved", () => {
  let s = high(14);
  let n = settle(forge(s, () => 0));
  assert.equal(n.level, 15);
  assert.equal(n.gold, s.gold - 1200);
  assert.equal(n.stones, s.stones);
  assert.equal(n.durability, 7);
  assert.equal(n.mine, true);
  s = n;
  n = settle(forge(s, () => 0));
  assert.equal(n.gold, s.gold);
  assert.equal(n.stones, s.stones - RULES[15][0]);
  assert.equal(shop(n, "sell").mine, true);
});
test("all outcome boundaries at every level", () => {
  for (let l = 0; l < 20; l++) {
    let cumulative = 0;
    for (let i = 0; i < 4; i++) {
      const p = RULES[l][i + 1];
      if (p) {
        const n = forge(high(l), () => (cumulative + p / 2) / 100);
        assert.equal(n.pending.outcome, ["성공", "유지", "하락", "파괴"][i]);
        assert.equal(n.level, [l + 1, l, l - 1, null][i]);
        assert.equal(n.durability, 7);
      }
      cumulative += p;
    }
  }
});
test("+19 downgrade and destruction restoration return +18", () => {
  assert.equal(settle(forge(high(), () => 0.7)).level, 18);
  let s = settle(forge(high(), () => 0.99));
  assert.equal(s.level, null);
  assert.equal(s.broken.level, 19);
  s = shop(s, "ticket");
  s = shop(s, "restore");
  assert.equal(s.level, 18);
  assert.equal(s.durability, 7);
  assert.equal(s.broken, null);
  assert.equal(shop(s, "restore").level, 18);
});
test("primary hunts consume one durability independent of kills/zero drops; one-kill loan consumes none", () => {
  for (const seq of [
    [0.65, 0, 0.99],
    [0.1, 0.99, 0.1],
    [0.1, 0.1, 0.99],
  ]) {
    let i = 0;
    const rng = () => seq[Math.min(i++, seq.length - 1)];
    const s = high(15),
      n = hunt(s, rng);
    assert.equal(n.durability, 6);
    const done = settle(n);
    assert.equal(done.durability, 6);
    assert.equal(done.stats.hunts, 1);
  }
  const n = hunt(high(15), () => 0.99);
  assert.equal(n.pending.stones, 0);
  assert.equal(n.durability, 6);
  let i = 0;
  const oneKill = hunt(high(14), () => [0.65, 0, 0.99][Math.min(i++, 2)]);
  assert.equal(oneKill.pending.kills, 1);
  assert.equal(oneKill.pending.stones, 0);
  assert.equal(oneKill.durability, 7);
});
test("repeated actions and refresh replay cannot charge or award twice", () => {
  const rng = seeded(42);
  let s = forge(high(18), rng);
  assert.equal(forge(s, rng), s);
  assert.deepEqual(load(JSON.stringify(s)), s);
  s = settle(s);
  assert.equal(settle(s), s);
  let h = hunt(high(18), rng);
  assert.equal(hunt(h, rng), h);
  assert.equal(shop(h, "sell"), h);
  h = load(JSON.stringify(h));
  const done = settle(h);
  assert.equal(settle(done), done);
  assert.equal(done.stats.hunts, 1);
  assert.equal(done.durability, 6);
});
test("support sets 500, never adds; zero-price starter cannot farm gold", () => {
  let s = { ...fresh(), gold: 22 };
  assert.ok(needsSupport(s));
  s = shop(s, "support");
  assert.equal(s.gold, 500);
  assert.equal(shop(s, "sell").gold, 500);
  assert.equal(needsSupport(s), false);
});
test("broken/low/zero durability weapons use free loan and first 3 hunts give one ticket", () => {
  let s = settle(forge(high(), () => 0.99));
  s.stones = 0;
  for (let i = 0; i < 3; i++) {
    s = settle(hunt(s, () => 0.99));
    assert.equal(s.durability, 7);
  }
  assert.equal(s.tickets, 1);
  assert.equal(s.gift, true);
  s = settle(hunt(s, () => 0.99));
  assert.equal(s.tickets, 1);
  s = shop(s, "restore");
  assert.equal(s.level, 18);
  for (const level of [0, 14, 15]) {
    const n = hunt({ ...high(level), durability: 0 }, () => 0);
    assert.equal(n.pending.loan, true);
    assert.equal(n.durability, 0);
  }
});
test("loot excludes stones; repairs cost 30 per durability; broken history survives starter", () => {
  let s = { ...high(), items: [1, 2, 3] };
  const n = shop(s, "loot");
  assert.equal(n.gold, s.gold + 20 + 70 + 165);
  assert.equal(n.stones, s.stones);
  assert.equal(shop(s, "repair").gold, s.gold - 90);
  s = settle(forge(s, () => 0.99));
  assert.ok(shop(s, "starter").broken);
});
test("malformed saves recover safely", () => {
  for (const raw of [
    "{",
    "null",
    "{}",
    JSON.stringify({ ...fresh(), level: 99 }),
    JSON.stringify({ ...fresh(), items: null }),
    JSON.stringify({ ...fresh(), pending: { kind: "hunt" } }),
  ])
    assert.deepEqual(
      { ...load(raw), stats: { ...load(raw).stats, started: 0 } },
      { ...fresh(), stats: { ...fresh().stats, started: 0 } },
    );
});
test("reproducible entire loop: start, sale, +15, hunt, destruction, restore, +20", () => {
  let s = fresh();
  const rng = seeded(17);
  s = settle(forge(s, () => 0));
  s = settle(forge(s, () => 0));
  s = shop(s, "sell");
  assert.equal(s.gold, 800);
  let sales = 1,
    guard = 0;
  while (s.level < 15 && guard++ < 100000) {
    if (s.gold < RULES[s.level][0]) {
      s = shop(s, "sell");
      sales++;
      if (needsSupport(s)) s = shop(s, "support");
    } else if (s.level === 2 && s.gold < 50000) {
      s = shop(s, "sell");
      sales++;
    } else {
      s = settle(forge(s, rng));
    }
  }
  assert.equal(s.level, 15);
  s = settle(hunt(s, rng));
  while (s.level < 19) {
    if (s.stones < RULES[s.level][0]) s = settle(hunt(s, rng));
    else s = settle(forge(s, () => 0));
  }
  while (s.stones < RULES[19][0]) s = settle(hunt(s, rng));
  s = settle(forge(s, () => 0.99));
  assert.equal(s.level, null);
  for (let i = 0; i < 3; i++) s = settle(hunt(s, rng));
  while (!s.tickets) {
    if (s.stones >= 12) s = shop(s, "ticket");
    else s = settle(hunt(s, rng));
  }
  s = shop(s, "restore");
  assert.equal(s.level, 18);
  while (s.level < 20) {
    if (s.stones < RULES[s.level][0]) s = settle(hunt(s, rng));
    else s = settle(forge(s, () => 0));
  }
  assert.equal(s.ending, true);
  assert.ok(sales > 0);
});

test("full ordinary campaigns survive a reload at every transaction boundary", () => {
  for (let seed = 1; seed <= 75; seed++) {
    const uninterrupted = playCampaign({ seed });
    const reloaded = playCampaign({ seed, reload: true });
    assert.deepEqual(reloaded.metrics, uninterrupted.metrics, `seed ${seed}`);
    assert.equal(reloaded.state.level, 20);
    assert.equal(reloaded.state.ending, true);
    assert.equal(reloaded.state.pending, null);
  }
});
test("zero gold and zero durability can earn repairs using loan loot", () => {
  let s = { ...high(18), gold: 0, stones: 0, durability: 0 };
  let runs = 0;
  while (s.gold < 300 && runs++ < 20) {
    s = settle(hunt(s, () => 0));
    s = shop(s, "loot");
    assert.equal(s.durability, 0);
  }
  assert.ok(s.gold >= 300);
  s = shop(s, "repair");
  assert.equal(s.durability, 10);
  const started = hunt(s, () => 0);
  assert.equal(started.pending.loan, false);
  assert.equal(started.durability, 9);
});
test("another destruction does not reset progress toward the first free recovery ticket", () => {
  let s = settle(forge(high(), () => 0.99));
  s = settle(hunt(s, () => 0));
  s = settle(hunt(s, () => 0));
  assert.equal(s.sinceBreak, 2);
  assert.equal(s.gift, false);
  // Rebuild enough to suffer another break before claiming the first three-hunt gift.
  s = { ...s, level: 19, stones: 100 };
  s = settle(forge(s, () => 0.99));
  assert.equal(s.sinceBreak, 2);
  s = settle(hunt(s, () => 0));
  assert.equal(s.gift, true);
  assert.equal(s.tickets, 1);
});
test("repair, sale, replacement and zero-durability recovery preserve their separate rules", () => {
  let s = settle(forge({ ...high(), durability: 0 }, () => 0.99));
  s = shop(s, "starter");
  assert.equal(s.broken.durability, 0);
  s = shop(s, "ticket");
  s = shop(s, "restore");
  assert.equal(s.level, 18);
  assert.equal(s.durability, 0);
  assert.equal(hunt(s, () => 0).pending.loan, true);
  const second = shop(s, "restore");
  assert.equal(second.tickets, s.tickets);
  assert.equal(second.level, 18);
  s = shop(s, "sell");
  assert.equal(s.level, 0);
  assert.equal(s.durability, 10);
  assert.equal(s.mine, true);
});
test("all monster packs respect caps and zero-drop hunts still consume one primary durability", () => {
  for (const [roll, monster] of [
    [0, 0],
    [0.6, 1],
    [0.9, 2],
  ])
    for (const level of [15, 16, 17, 18, 19, 20]) {
      let i = 0;
      const n = hunt(high(level), () => [roll, 0.999, 0.999][Math.min(i++, 2)]);
      assert.equal(n.pending.monster, monster);
      assert.equal(n.pending.stones, 0);
      assert.equal(n.durability, 6);
      const bonus = level >= 18 ? 2 : level >= 16 ? 1 : 0;
      assert.equal(
        n.pending.kills,
        Math.min(n.pending.pack, MONSTERS[monster].cap + bonus),
      );
    }
});
