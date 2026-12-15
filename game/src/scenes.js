// Scene catalogue for Twin Lanterns.
// Coordinates live in one panel's space: 560 wide, 430 tall.
// The painter draws the same scene twice; `side` 1 applies each difference.

export const PANEL_W = 560;
export const PANEL_H = 430;

const d = (id, x, y, r, label) => ({ id, x, y, r, label });

export const SCENES = [
  {
    id: "market",
    name: "Lantern Market",
    subtitle: "Scene 1 · Warm-up in the night bazaar",
    seconds: 105,
    accent: "#ffb84d",
    differences: [
      d("moon", 472, 60, 34, "The moon changed its face"),
      d("lantern", 280, 112, 36, "The middle lantern changed colour"),
      d("bulb", 42, 96, 30, "A string bulb went out"),
      d("awning", 168, 208, 40, "The awning lost a stripe"),
      d("star-sign", 356, 250, 34, "The hanging sign changed shape"),
      d("jars", 492, 332, 38, "A spice jar vanished"),
      d("cat", 98, 360, 42, "The market cat moved its tail"),
    ],
  },
  {
    id: "harbor",
    name: "Harbor at Dawn",
    subtitle: "Scene 2 · Gulls, sails and first light",
    seconds: 100,
    accent: "#ff8f6b",
    differences: [
      d("gull", 118, 82, 34, "A gull flew away"),
      d("lighthouse", 478, 214, 40, "The lighthouse stripe changed"),
      d("flag", 486, 66, 32, "The lighthouse flag flipped"),
      d("sail", 238, 210, 48, "The big sail changed colour"),
      d("window", 402, 292, 34, "A harbor window went dark"),
      d("buoy", 104, 356, 36, "The buoy lost its stripe"),
      d("crate", 343, 345, 38, "A crate disappeared"),
    ],
  },
  {
    id: "garden",
    name: "Koi Garden",
    subtitle: "Scene 3 · Still water, sneaky details",
    seconds: 95,
    accent: "#7fd6a4",
    differences: [
      d("butterfly", 128, 92, 32, "The butterfly changed wings"),
      d("lantern", 452, 220, 36, "The stone lantern went out"),
      d("bamboo", 72, 196, 40, "A bamboo leaf is missing"),
      d("flower", 306, 238, 34, "A lotus flower closed"),
      d("koi", 214, 344, 44, "The orange koi turned white"),
      d("frog", 430, 356, 36, "The frog lost its spots"),
      d("stone", 108, 374, 36, "A stepping stone cracked"),
      d("bridge", 372, 264, 36, "A bridge rail knob vanished"),
    ],
  },
  {
    id: "train",
    name: "Mountain Express",
    subtitle: "Scene 4 · Mind the signal and the snow",
    seconds: 90,
    accent: "#8fc7ff",
    differences: [
      d("snow", 128, 96, 42, "The snowcap shrank"),
      d("smoke", 196, 132, 40, "A smoke puff disappeared"),
      d("clock", 470, 118, 36, "The station clock jumped"),
      d("signal", 452, 238, 34, "The signal changed colour"),
      d("window", 318, 258, 36, "A carriage window emptied"),
      d("pine", 66, 222, 38, "The pine lost its top"),
      d("suitcase", 392, 362, 38, "A suitcase changed colour"),
      d("lamp", 150, 322, 34, "The platform lamp went out"),
    ],
  },
  {
    id: "bakery",
    name: "The Corner Bakery",
    subtitle: "Scene 5 · Sweet things hide in plain sight",
    seconds: 88,
    accent: "#ffb3c7",
    differences: [
      d("awning", 312, 126, 42, "The awning stripe changed"),
      d("curtain", 96, 190, 38, "The curtain shortened"),
      d("cat", 452, 196, 40, "The window cat opened its eyes"),
      d("cherry", 196, 292, 32, "A cupcake lost its cherry"),
      d("loaves", 390, 312, 38, "A loaf is missing"),
      d("jam", 438, 314, 34, "The jam jar changed flavour"),
      d("pin", 128, 356, 40, "The rolling pin moved"),
      d("tag", 262, 356, 32, "The price tag flipped"),
    ],
  },
  {
    id: "observatory",
    name: "Snow Observatory",
    subtitle: "Scene 6 · Final hunt under bright stars",
    seconds: 85,
    accent: "#c9b8ff",
    differences: [
      d("star", 92, 74, 32, "A bright star vanished"),
      d("moon", 474, 70, 36, "The moon gained a crater"),
      d("owl", 150, 176, 36, "The owl blinked"),
      d("telescope", 330, 168, 46, "The telescope tilted"),
      d("window", 252, 268, 36, "An observatory window went dark"),
      d("smoke", 466, 182, 40, "Chimney smoke changed shape"),
      d("scarf", 104, 336, 40, "The snowman's scarf changed"),
      d("ornament", 494, 350, 34, "A pine ornament disappeared"),
      d("sled", 300, 386, 42, "The sled lost a runner stripe"),
    ],
  },
];

export function totalDifferences() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
