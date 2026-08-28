const normalEnemies = [
  {
    id: "wallling",
    name: "Wallling",
    type: "normal",
    role: "basic",
    description:
      "Makhluk kecil yang terbentuk dari pola kayu pada dinding rumah Geny. Gerakannya sederhana tetapi sering muncul dalam jumlah banyak.",
    stats: {
      hp: 45,
      attack: 8,
      defense: 5,
      speed: 7
    },
    behavior: "balanced",
    skills: ["scratch", "stare"],
    weakness: [],
    resistance: [],
    statusEffects: ["fear"],
    appearance: "small wooden creature with eye-like patterns",
    lore:
      "Salah satu bentuk pertama yang Geny kenali dari pola dinding rumahnya."
  },

  {
    id: "peeker",
    name: "Peeker",
    type: "normal",
    role: "speed",
    description:
      "Makhluk kecil yang selalu muncul dari sudut ruangan dan bergerak cepat ketika diperhatikan.",
    stats: {
      hp: 35,
      attack: 10,
      defense: 3,
      speed: 13
    },
    behavior: "aggressive",
    skills: ["quick_hit", "vanish"],
    weakness: [],
    resistance: [],
    statusEffects: ["confusion"],
    appearance: "thin creature with oversized eyes",
    lore:
      "Geny sering merasa melihat sesuatu bergerak di sudut matanya. Dalam mimpi, sesuatu itu akhirnya memiliki bentuk."
  },

  {
    id: "woodcrawler",
    name: "Woodcrawler",
    type: "normal",
    role: "tank",
    description:
      "Makhluk yang tubuhnya menyerupai potongan kayu dan bergerak dengan merayap di lantai atau dinding.",
    stats: {
      hp: 80,
      attack: 7,
      defense: 12,
      speed: 4
    },
    behavior: "defensive",
    skills: ["slam", "harden"],
    weakness: [],
    resistance: ["physical"],
    statusEffects: [],
    appearance: "heavy wooden creature covered in cracks",
    lore:
      "Bentuknya mengingatkan Geny pada retakan besar yang sering ia lihat pada papan rumah."
  },

  {
    id: "blurface",
    name: "Blurface",
    type: "normal",
    role: "debuffer",
    description:
      "Makhluk dengan wajah yang tidak pernah terlihat jelas. Menatapnya terlalu lama membuat bentuk ruangan terasa berubah.",
    stats: {
      hp: 55,
      attack: 6,
      defense: 6,
      speed: 9
    },
    behavior: "control",
    skills: ["blur", "distort"],
    weakness: [],
    resistance: [],
    statusEffects: ["confusion", "distortion"],
    appearance: "humanoid figure with an indistinct face",
    lore:
      "Semakin Geny mencoba mengenali wajahnya, semakin sulit menentukan apa yang sebenarnya ia lihat."
  },

  {
    id: "shadeling",
    name: "Shadeling",
    type: "normal",
    role: "ambush",
    description:
      "Makhluk kecil yang bersembunyi di balik bayangan dan menyerang ketika perhatian Geny teralihkan.",
    stats: {
      hp: 40,
      attack: 12,
      defense: 4,
      speed: 11
    },
    behavior: "ambush",
    skills: ["ambush", "hide"],
    weakness: [],
    resistance: [],
    statusEffects: ["fear"],
    appearance: "small black silhouette with irregular edges",
    lore:
      "Tidak jelas apakah Shadeling berasal dari bayangan atau justru membuat bayangan itu sendiri."
  },

  {
    id: "patternling",
    name: "Patternling",
    type: "normal",
    role: "adaptive",
    description:
      "Makhluk yang bentuk tubuhnya terus berubah mengikuti pola benda di sekitarnya.",
    stats: {
      hp: 65,
      attack: 9,
      defense: 8,
      speed: 8
    },
    behavior: "adaptive",
    skills: ["mimic_pattern", "shift"],
    weakness: [],
    resistance: [],
    statusEffects: ["distortion"],
    appearance: "unstable creature covered in shifting patterns",
    lore:
      "Patternling menjadi salah satu tanda bahwa dunia mimpi Geny tidak selalu mengikuti bentuk dunia nyata."
  },

  {
    id: "watchling",
    name: "Watchling",
    type: "normal",
    role: "support",
    description:
      "Makhluk kecil yang jarang menyerang secara langsung. Ia mengawasi Geny dan memperkuat makhluk lain di sekitarnya.",
    stats: {
      hp: 50,
      attack: 5,
      defense: 7,
      speed: 10
    },
    behavior: "support",
    skills: ["watch", "encourage"],
    weakness: [],
    resistance: [],
    statusEffects: ["fear"],
    appearance: "small floating creature with a single large eye",
    lore:
      "Geny merasa pernah melihat pola seperti ini di dinding rumahnya, tetapi tidak pernah menyadarinya sebagai bentuk yang sama."
  }
];


const eliteEnemies = [
  {
    id: "deepface",
    name: "Deepface",
    type: "elite",
    role: "tank",
    description:
      "Makhluk besar dengan wajah yang terbentuk dari pola kayu yang sangat kompleks. Sulit dipengaruhi oleh rasa takut.",
    stats: {
      hp: 180,
      attack: 22,
      defense: 20,
      speed: 6
    },
    behavior: "defensive",
    skills: ["heavy_slam", "deep_stare", "harden"],
    weakness: [],
    resistance: ["fear"],
    statusEffects: ["fear"],
    appearance: "large wooden creature with a deeply distorted face",
    lore:
      "Bentuknya menyerupai pola dinding yang pernah membuat Geny tidak berani menatap terlalu lama."
  },

  {
    id: "mirrorling",
    name: "Mirrorling",
    type: "elite",
    role: "counter",
    description:
      "Makhluk yang dapat meniru sebagian tindakan lawannya dan menggunakannya kembali.",
    stats: {
      hp: 150,
      attack: 20,
      defense: 12,
      speed: 15
    },
    behavior: "counter",
    skills: ["copy_action", "reflection", "shift"],
    weakness: [],
    resistance: [],
    statusEffects: ["confusion"],
    appearance: "humanoid creature with a reflective, unstable surface",
    lore:
      "Geny tidak pernah yakin apakah Mirrorling meniru dirinya atau hanya meniru apa yang ia pikir akan dilakukan."
  },

  {
    id: "hallwalker",
    name: "Hallwalker",
    type: "elite",
    role: "chaser",
    description:
      "Makhluk tinggi yang hanya muncul di lorong panjang. Ia terus mendekati target tanpa terburu-buru.",
    stats: {
      hp: 210,
      attack: 25,
      defense: 14,
      speed: 10
    },
    behavior: "aggressive",
    skills: ["approach", "long_reach", "pressure"],
    weakness: [],
    resistance: [],
    statusEffects: ["fear", "pressure"],
    appearance: "tall thin creature with elongated limbs",
    lore:
      "Hallwalker muncul ketika lorong dalam mimpi Geny terasa terlalu panjang untuk mencapai ujungnya."
  },

  {
    id: "faceless",
    name: "Faceless",
    type: "elite",
    role: "debuffer",
    description:
      "Makhluk tanpa wajah yang dapat mengacaukan persepsi target dan membuat bentuk di sekitarnya berubah.",
    stats: {
      hp: 135,
      attack: 15,
      defense: 10,
      speed: 12
    },
    behavior: "control",
    skills: ["distort_field", "false_image", "erase"],
    weakness: [],
    resistance: ["confusion", "distortion"],
    statusEffects: ["confusion", "distortion"],
    appearance: "featureless humanoid covered in shifting wooden patterns",
    lore:
      "Semakin Geny berusaha mencari wajah pada Faceless, semakin tidak masuk akal bentuk tubuhnya."
  },

  {
    id: "the_gazer",
    name: "The Gazer",
    type: "elite",
    role: "support",
    description:
      "Makhluk bermata banyak yang jarang menyerang langsung. Ia mengamati pertarungan dan memperkuat makhluk lain.",
    stats: {
      hp: 165,
      attack: 12,
      defense: 15,
      speed: 9
    },
    behavior: "support",
    skills: ["observe", "mark_target", "amplify", "stare"],
    weakness: [],
    resistance: ["fear"],
    statusEffects: ["fear", "marked"],
    appearance: "floating creature surrounded by multiple eye-like patterns",
    lore:
      "Geny merasa pernah melihat banyak mata pada dinding rumahnya, tetapi tidak pernah sekaligus sebanyak ini."
  }
];

const finalBoss = {
  id: "the_house",
  name: "The House",
  type: "final_boss",
  role: "environmental_boss",

  description:
    "Manifestasi rumah Geny dalam dunia mimpi. Seluruh struktur bangunan menjadi satu kesatuan makhluk yang hidup.",

  stats: {
    hp: 1200,
    attack: 35,
    defense: 28,
    speed: 8
  },

  behavior: "phase_based",

  phases: [
    {
      phase: 1,
      name: "The Walls",
      hpThreshold: 100,
      skills: [
        "wall_crush",
        "wooden_spike",
        "pattern_spawn",
        "house_shake"
      ],
      summons: [
        "wallling",
        "woodcrawler",
        "watchling"
      ]
    },

    {
      phase: 2,
      name: "The Hallways",
      hpThreshold: 70,
      skills: [
        "endless_hall",
        "hall_shift",
        "hallwalker_call",
        "distort_room"
      ],
      summons: [
        "hallwalker",
        "peeker"
      ]
    },

    {
      phase: 3,
      name: "The Faces",
      hpThreshold: 40,
      skills: [
        "many_faces",
        "false_memory",
        "deep_stare",
        "perception_break"
      ],
      summons: [
        "deepface",
        "faceless"
      ]
    },

    {
      phase: 4,
      name: "The House",
      hpThreshold: 15,
      skills: [
        "collapse",
        "everything_moves",
        "no_escape",
        "final_memory"
      ],
      summons: []
    }
  ],

  weakness: [],

  resistance: [
    "fear",
    "confusion",
    "distortion"
  ],

  statusEffects: [
    "fear",
    "confusion",
    "distortion"
  ],

  appearance:
    "The entire wooden house transformed into a massive living structure, with windows, doors, cracks, and wooden patterns forming faces and limbs.",

  lore:
    "The House is the final manifestation of the place Geny has feared for years. It is not merely a building within the dream, but the complete form of everything Geny associates with the house.",

  defeatCondition:
    "Reduce The House to zero HP and confront the final manifestation within its core.",

  endingTrigger:
    "awakening_after_house_defeat"
};

const enemies = {
  normal: normalEnemies,
  elite: eliteEnemies,
  finalBoss: finalBoss
};

export { enemies };
