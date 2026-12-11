// Guild gifts: after Exalted, every few thousand more reputation earns a gift
// of gold and materials (data/guild.js, guildGifts). Every fifth is a grand
// gift with a looks-only reward you can't buy. The Guildmaster title grows
// with the gifts you've claimed.
//
// Gifts earned are worked out from your reputation, so nothing is scheduled:
// the save only keeps how many you've claimed.

import { tuning } from '../../data/tuning.js';
import { guildGifts, guildmasterTitles, shopSigns } from '../../data/guild.js';
import { decor, signStyles } from '../../data/shop-extras.js';
import { recipes } from '../../data/recipes.js';
import { itemById } from '../../data/items.js';
import { addOrMail } from './bags.js';
import { getStanding } from './guild.js';
import { recipeProfession } from './skills.js';

export function createGuildGifts() {
  return { claimed: 0 };
}

const exaltedRep = () => tuning.standings[tuning.standings.length - 1].rep;
const claimed = (state) => state.guildGifts?.claimed ?? 0;

// Gifts your reputation has earned so far, claimed or not.
export function giftsEarned(state) {
  const extra = state.reputation - exaltedRep();
  return extra < 0 ? 0 : Math.floor(extra / guildGifts.every);
}

export function giftsWaiting(state) {
  return Math.max(0, giftsEarned(state) - claimed(state));
}

// Progress to the next gift once Exalted: { have, need, share }. Null before.
export function giftProgress(state) {
  const extra = state.reputation - exaltedRep();
  if (extra < 0) return null;
  const have = extra % guildGifts.every;
  return { have, need: guildGifts.every, share: have / guildGifts.every };
}

// Gift numbers count from 1; every grandEvery-th one is grand.
export const isGrandGift = (n) => n % guildGifts.grandEvery === 0;

// Endgame materials your professions' masterworks use, in recipe order.
// With no masterworks for your professions, all of them.
function endgameMaterials(state) {
  const mine = new Set(state.player.professions);
  const out = [];
  for (const r of recipes) {
    if (!r.masterwork) continue;
    for (const m of r.mats) {
      const item = itemById[m.item];
      if (item.npcStock === false && !out.includes(m.item) && mine.has(recipeProfession(r))) out.push(m.item);
    }
  }
  if (out.length) return out;
  return recipes.filter((r) => r.masterwork).flatMap((r) => r.mats.map((m) => m.item))
    .filter((id, i, all) => itemById[id].npcStock === false && all.indexOf(id) === i);
}

const rewardById = Object.fromEntries([...decor.map((d) => [d.id, { ...d, kind: 'decor' }]),
  ...signStyles.map((g) => [g.id, { ...g, kind: 'sign' }])]);

// What gift number n holds: { n, grand, copper, items: [{ item, qty }], reward }.
// reward is a decor or sign style entry (with kind 'decor' or 'sign'), or null.
export function giftContents(state, n) {
  const grand = isGrandGift(n);
  const mult = grand ? guildGifts.grandMult : 1;
  const items = {};
  const add = (id, qty) => { items[id] = (items[id] || 0) + qty; };
  // The endgame materials take turns, carrying on from the last gift.
  const endgame = endgameMaterials(state);
  const count = guildGifts.endgame * mult;
  const start = (n - 1) * guildGifts.endgame;
  for (let i = 0; i < count; i++) add(endgame[(start + i) % endgame.length], 1);
  for (const m of guildGifts.always) add(m.item, m.qty * mult);
  for (const p of state.player.professions) for (const m of guildGifts.materials[p] ?? []) add(m.item, m.qty * mult);
  let reward = null;
  if (grand) {
    const id = guildGifts.grandRewards[n / guildGifts.grandEvery - 1];
    reward = rewardById[id] ?? null;
  }
  return { n, grand, copper: guildGifts.copper * mult, items: Object.entries(items).map(([item, qty]) => ({ item, qty })), reward };
}

// The next gift to claim (or to earn, when none is waiting).
export const nextGift = (state) => giftContents(state, claimed(state) + 1);

// Opens the oldest waiting gift. Gold goes straight to your purse, items to
// your bags (overflow waits in the mailbox). Returns what it held, with
// `mailed` true when some of it went to the mailbox.
export function claimGuildGift(state) {
  if (!giftsWaiting(state)) throw new Error('No guild gift is waiting.');
  const gift = nextGift(state);
  state.copper += gift.copper;
  let mailed = false;
  for (const { item, qty } of gift.items) if (addOrMail(state, item, qty) < qty) mailed = true;
  if (gift.reward) {
    const key = gift.reward.kind === 'decor' ? 'decor' : 'signs';
    state.extras[key][gift.reward.id] = true;
  }
  state.guildGifts.claimed = gift.n;
  return { ...gift, mailed };
}

// The title after your standing: from shopSigns below Exalted, then from
// guildmasterTitles by gifts claimed.
export function guildTitle(state) {
  const { current, next } = getStanding(state);
  if (next) return shopSigns[current.id]?.title ?? null;
  let title = shopSigns[current.id]?.title ?? null;
  for (const t of guildmasterTitles) if (claimed(state) >= t.gifts) title = t.title;
  return title;
}

// The next title and how many gifts it needs, or null at the top.
export function nextGuildTitle(state) {
  return guildmasterTitles.find((t) => t.gifts > claimed(state)) ?? null;
}
