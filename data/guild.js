// What each Trade Guild standing unlocks, shown on the Shop tab's guild panel.
// The reputation each standing needs is in data/tuning.js (standings).
// Training ranks are listed automatically from data/professions.js, so they
// aren't repeated here.
//
// Fields:
//   standing  matches an id in tuning.standings
//   unlocks   one short line per reward
//   soon      true while that reward isn't built yet; the panel shows
//             "coming soon" next to it. Remove it when the feature lands.

export const standingUnlocks = [
  { standing: 'neutral', unlocks: [
    { text: 'Tier 1 and 2 recipes from the trainer' },
  ] },
  { standing: 'friendly', unlocks: [
    { text: 'Your second profession wing' },
    { text: 'Tier 3 quartermaster recipes' },
  ] },
  { standing: 'honored', unlocks: [
    { text: 'Your third profession wing' },
    { text: 'Blue-quality quartermaster recipes' },
  ] },
  { standing: 'revered', unlocks: [
    { text: 'Your fourth profession wing' },
    { text: 'Raid expeditions and endgame materials' },
    { text: 'Top blue quartermaster recipes' },
  ] },
  { standing: 'exalted', unlocks: [
    { text: 'Your fifth profession wing' },
    { text: 'Masterwork (epic) recipes' },
    { text: 'The Guildmaster title and a top-tier shop banner' },
    { text: 'A guild gift for every 5,000 reputation after that' },
  ] },
];

// The shop sign in the header grows with your standing (cosmetic only).
//   sign    the banner style, from css/base.css (.sign-0 to .sign-4)
//   title   shown after your shop's name, or null
export const shopSigns = {
  neutral: { sign: 0, title: null },
  friendly: { sign: 1, title: null },
  honored: { sign: 2, title: null },
  revered: { sign: 3, title: null },
  exalted: { sign: 4, title: 'Guildmaster' },
};

// Short tips under the guild panel's standing bar.
export const guildTips = {
  earn: 'Earn reputation by filling commissions at the counter. Guild contracts give the most. Commissions are also your steadiest gold early on, so check the counter often: rush orders expire fast.',
  top: 'You are Exalted, the highest standing. Commissions still pay gold, and the reputation they earn now brings guild gifts.',
};

// ---- Guild gifts (after Exalted) -----------------------------------------
// Once you're Exalted, every `every` more reputation earns a gift from the
// guild. Claim it in the Guild section of the Shop tab. Every `grandEvery`th
// gift is a grand gift: `grandMult` times the gold and materials, plus the
// next of the `grandRewards` (looks-only items you can't buy).
// Money is in copper: 10,000 = 1 gold.
//
//   copper      gold in each gift
//   endgame     how many endgame materials (Ember core and the like); the gift
//               takes turns among the ones your professions' masterworks use
//   always      items every gift has
//   materials   items for each profession you have, by profession id
//   grandRewards  in order, ids from data/shop-extras.js (decor or signStyles
//               entries marked gift: true). After the last, grand gifts just
//               bring the extra gold and materials.
export const guildGifts = {
  every: 5000,
  copper: 30000,
  endgame: 2,
  always: [{ item: 'diamond', qty: 1 }, { item: 'aether-essence', qty: 1 }],
  materials: {
    blacksmithing: [{ item: 'starmetal-bar', qty: 10 }],
    leatherworking: [{ item: 'ironhide-leather', qty: 10 }],
    alchemy: [{ item: 'starlily', qty: 4 }, { item: 'barrowmoss', qty: 4 }],
    tailoring: [{ item: 'samite-scraps', qty: 12 }],
    enchanting: [{ item: 'aether-dust', qty: 12 }],
  },
  grandEvery: 5,
  grandMult: 3,
  grandRewards: ['guild-seal-lettering', 'guild-banner', 'framed-guild-charter', 'starlit-lettering'],
};

// Your title once Exalted grows with the guild gifts you've claimed.
// Shown after your standing in the header. Keep them in order of `gifts`.
export const guildmasterTitles = [
  { gifts: 0, title: 'Guildmaster' },
  { gifts: 5, title: 'Senior Guildmaster' },
  { gifts: 10, title: 'High Guildmaster' },
  { gifts: 20, title: 'Grand Guildmaster' },
];
