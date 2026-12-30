/*
 * Public Photo dump entries, kept independent of portfolio posts and journal.
 * The future Portfolio app may add entries in this form:
 * { id: 'unique-id', src: 'photo-dump-media/file-name.jpg',
 *   addedAt: '2026-11-04T09:30:00Z', alt: 'Optional description' }
 * addedAt is an ISO 8601 UTC timestamp; newer timestamps appear first.
 * Image files and this list are public. A file appears here only when uploaded
 * specifically to Photo dump. Equal timestamps retain the order in this list.
 * Optional: thumb (a smaller copy for the wall), width and height (the wall keeps its place while loading),
 * and group: photographs of one group stand together, in the order of AKI_PHOTO_DUMP_GROUPS. Entries without a
 * known group come first, newest on top, so the app can keep adding them the old way.
 */
// rows: how many stand side by side, line by line; phone: the same on a small screen; home: also on the front page.
window.AKI_PHOTO_DUMP_GROUPS = [
  {"id": "small", "rows": [2], "phone": [1, 1], "home": true},
  {"id": "meadow", "rows": [3], "phone": [1, 2]},
  {"id": "water", "rows": [3], "phone": [1, 2]},
  {"id": "prints", "rows": [1, 1, 1], "phone": [1, 1, 1], "home": true},
  {"id": "threes", "rows": [4], "phone": [2, 2], "home": true},
  {"id": "night", "rows": [3, 4], "phone": [2, 1, 1, 3]}
];
window.AKI_PHOTO_DUMP = [
  {"id": "grasshopper", "src": "photo-dump-media/grasshopper.webp", "thumb": "photo-dump-media/grasshopper-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "small", "width": 1723, "height": 1143, "alt": "A small grasshopper peeking out from behind a flower"},
  {"id": "bee", "src": "photo-dump-media/bee.webp", "thumb": "photo-dump-media/bee-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "small", "width": 1800, "height": 1194, "alt": "A bee on a yellow cosmos flower"},
  {"id": "ironweed", "src": "photo-dump-media/ironweed.webp", "thumb": "photo-dump-media/ironweed-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "meadow", "width": 1800, "height": 1200, "alt": "Small purple flowers"},
  {"id": "seeds", "src": "photo-dump-media/seeds.webp", "thumb": "photo-dump-media/seeds-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "meadow", "width": 1800, "height": 1200, "alt": "White seed heads, close up"},
  {"id": "meadow", "src": "photo-dump-media/meadow.webp", "thumb": "photo-dump-media/meadow-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "meadow", "width": 1800, "height": 1200, "alt": "Seed heads and purple flowers in a green meadow"},
  {"id": "rocks-wide", "src": "photo-dump-media/rocks-wide.webp", "thumb": "photo-dump-media/rocks-wide-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "water", "width": 1800, "height": 1248, "alt": "Sunset over the sea, dark clouds above and rocks in front"},
  {"id": "rocks-tall", "src": "photo-dump-media/rocks-tall.webp", "thumb": "photo-dump-media/rocks-tall-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "water", "width": 1247, "height": 1800, "alt": "The sun low over the sea, its light running between the rocks"},
  {"id": "headland", "src": "photo-dump-media/headland.webp", "thumb": "photo-dump-media/headland-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "water", "width": 1200, "height": 1800, "alt": "The sun touching a dark headland over orange water"},
  {"id": "mines-view", "src": "photo-dump-media/mines-view.webp", "thumb": "photo-dump-media/mines-view-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "prints", "width": 2000, "height": 655, "alt": "Layers of misty green mountains, signed"},
  {"id": "maragondon", "src": "photo-dump-media/maragondon.webp", "thumb": "photo-dump-media/maragondon-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "prints", "width": 2000, "height": 659, "alt": "A volcano with pink clouds across the water, signed"},
  {"id": "manila-bay", "src": "photo-dump-media/manila-bay.webp", "thumb": "photo-dump-media/manila-bay-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "prints", "width": 2000, "height": 657, "alt": "A red sun over a line of ships, signed"},
  {"id": "komorebi", "src": "photo-dump-media/komorebi.webp", "thumb": "photo-dump-media/komorebi-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "threes", "width": 1350, "height": 1800, "alt": "Grass, trees and a low sun, with the word 木漏れ日"},
  {"id": "same-color", "src": "photo-dump-media/same-color.webp", "thumb": "photo-dump-media/same-color-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "threes", "width": 1164, "height": 1800, "alt": "Three orange skies, with the words: different days, same color"},
  {"id": "dark-road", "src": "photo-dump-media/dark-road.webp", "thumb": "photo-dump-media/dark-road-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "threes", "width": 1340, "height": 1800, "alt": "A bus on a blue night road between dark trees, with the word 暗い"},
  {"id": "unnoticed", "src": "photo-dump-media/unnoticed.webp", "thumb": "photo-dump-media/unnoticed-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "threes", "width": 1350, "height": 1800, "alt": "Three flowers glowing in the dark, with the word 目立たない"},
  {"id": "zinnia-orange", "src": "photo-dump-media/zinnia-orange.webp", "thumb": "photo-dump-media/zinnia-orange-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 1196, "height": 1800, "alt": "An orange zinnia in the dark"},
  {"id": "zinnia-pink", "src": "photo-dump-media/zinnia-pink.webp", "thumb": "photo-dump-media/zinnia-pink-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 1196, "height": 1800, "alt": "Two pink zinnias in a dark garden"},
  {"id": "moon-far", "src": "photo-dump-media/moon-far.webp", "thumb": "photo-dump-media/moon-far-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 1800, "height": 1200, "alt": "A small moon in a wide blue night sky"},
  {"id": "moon-near", "src": "photo-dump-media/moon-near.webp", "thumb": "photo-dump-media/moon-near-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 1371, "height": 913, "alt": "The same moon, closer, half hidden in haze"},
  {"id": "moon-gold", "src": "photo-dump-media/moon-gold.webp", "thumb": "photo-dump-media/moon-gold-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 1012, "height": 1800, "alt": "A golden moon"},
  {"id": "moon-pale", "src": "photo-dump-media/moon-pale.webp", "thumb": "photo-dump-media/moon-pale-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 597, "height": 1061, "alt": "A pale moon with sharp craters"},
  {"id": "moon-red", "src": "photo-dump-media/moon-red.webp", "thumb": "photo-dump-media/moon-red-s.webp", "addedAt": "2026-12-30T08:00:00Z", "group": "night", "width": 785, "height": 1396, "alt": "A red moon, almost lost in the dark"}
];
