import {
  fresh,
  forge,
  hunt,
  settle,
  shop,
  needsSupport,
  RULES,
  seeded,
} from "../src/lib/forge.ts";
const count = 200,
  early = [],
  late = [];
for (let seed = 1; seed <= count; seed++) {
  const rng = seeded(seed);
  let s = fresh(),
    sales = 0,
    guard = 0;
  // Bootstrap with +2, bank 60k through +5 sales, then push +15.
  while (!s.mine && guard++ < 100000) {
    if (s.gold < RULES[s.level][0]) {
      s = shop(s, "sell");
      sales++;
      if (needsSupport(s)) s = shop(s, "support");
    } else if (
      (s.level === 2 && s.gold < 1200) ||
      (s.level === 5 && s.gold < 60000)
    ) {
      s = shop(s, "sell");
      sales++;
    } else s = settle(forge(s, rng));
  }
  if (!s.mine) throw Error("Early loop limit");
  early.push(sales);
  const before = s.stats.hunts;
  guard = 0;
  while (s.level !== 20 && guard++ < 200000) {
    if (s.level === null) {
      if (s.tickets) s = shop(s, "restore");
      else if (s.stones >= 12) s = shop(s, "ticket");
      else s = settle(hunt(s, rng));
    } else if (s.stones < RULES[s.level][0]) {
      if (s.durability === 0) {
        s = shop(s, "loot");
        s = shop(s, "repair");
      }
      s = settle(hunt(s, rng));
    } else s = settle(forge(s, rng));
  }
  if (s.level !== 20) throw Error("Late loop limit");
  late.push(s.stats.hunts - before);
}
const stats = (a) => {
  a.sort((a, b) => a - b);
  return {
    median: a[Math.floor(a.length * 0.5)],
    p90: a[Math.floor(a.length * 0.9)],
    max: a.at(-1),
  };
};
console.log(
  JSON.stringify(
    {
      runs: count,
      policy:
        "sell +2 to bootstrap 1200, farm +5 until 60000 gold; repair from loot; restore most recent break",
      goldSales: stats(early),
      huntsTo20: stats(late),
    },
    null,
    2,
  ),
);
