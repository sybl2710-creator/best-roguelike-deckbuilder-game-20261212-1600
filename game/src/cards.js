export const CARD_TYPES = {
  ATTACK: 'Attack',
  SKILL: 'Skill',
  POWER: 'Power'
};

export const RARITIES = {
  COMMON: 'common',
  UNCOMMON: 'uncommon',
  RARE: 'rare'
};

export const CARD_DEFS = {
  strike: {
    id: 'strike',
    name: 'Tide Strike',
    cost: 1,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.COMMON,
    desc: 'Deal 6 damage.',
    upgradedDesc: 'Deal 9 damage.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(6));
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(9));
    }
  },
  guard: {
    id: 'guard',
    name: 'Wave Ward',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.COMMON,
    desc: 'Gain 5 Block.',
    upgradedDesc: 'Gain 8 Block.',
    effect: (combat) => {
      combat.gainBlock(5);
    },
    upgradedEffect: (combat) => {
      combat.gainBlock(8);
    }
  },
  tideSurge: {
    id: 'tideSurge',
    name: 'Tide Surge',
    cost: 1,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.COMMON,
    desc: 'Deal 4 damage.\nApply 2 Brine.',
    upgradedDesc: 'Deal 6 damage.\nApply 3 Brine.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(4));
      combat.applyStatus(target, 'brine', 2);
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(6));
      combat.applyStatus(target, 'brine', 3);
    }
  },
  compassNeedle: {
    id: 'compassNeedle',
    name: 'Compass Needle',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.COMMON,
    desc: 'Draw 2 cards.',
    upgradedDesc: 'Draw 3 cards.',
    effect: (combat) => {
      combat.drawCards(2);
    },
    upgradedEffect: (combat) => {
      combat.drawCards(3);
    }
  },
  heavyAnchor: {
    id: 'heavyAnchor',
    name: 'Heavy Anchor',
    cost: 2,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.UNCOMMON,
    desc: 'Deal 16 damage.',
    upgradedDesc: 'Deal 22 damage.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(16));
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(22));
    }
  },
  riptideBash: {
    id: 'riptideBash',
    name: 'Riptide Bash',
    cost: 1,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.COMMON,
    desc: 'Deal 5 damage.\nGain 4 Block.',
    upgradedDesc: 'Deal 8 damage.\nGain 6 Block.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(5));
      combat.gainBlock(4);
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(8));
      combat.gainBlock(6);
    }
  },
  abyssalGaze: {
    id: 'abyssalGaze',
    name: 'Abyssal Gaze',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.UNCOMMON,
    desc: 'Apply 2 Weak\nand 2 Vulnerable.',
    upgradedDesc: 'Apply 3 Weak\nand 3 Vulnerable.',
    effect: (combat, target) => {
      combat.applyStatus(target, 'weak', 2);
      combat.applyStatus(target, 'vulnerable', 2);
    },
    upgradedEffect: (combat, target) => {
      combat.applyStatus(target, 'weak', 3);
      combat.applyStatus(target, 'vulnerable', 3);
    }
  },
  squallShield: {
    id: 'squallShield',
    name: 'Squall Shield',
    cost: 2,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.UNCOMMON,
    desc: 'Gain 14 Block.',
    upgradedDesc: 'Gain 18 Block.',
    effect: (combat) => {
      combat.gainBlock(14);
    },
    upgradedEffect: (combat) => {
      combat.gainBlock(18);
    }
  },
  currentFocus: {
    id: 'currentFocus',
    name: 'Current Focus',
    cost: 0,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.COMMON,
    desc: 'Gain 1 Energy.\nExhaust.',
    upgradedDesc: 'Gain 1 Energy.\nDraw 1 card.\nExhaust.',
    effect: (combat) => {
      combat.gainEnergy(1);
    },
    upgradedEffect: (combat) => {
      combat.gainEnergy(1);
      combat.drawCards(1);
    }
  },
  coralArmor: {
    id: 'coralArmor',
    name: 'Coral Armor',
    cost: 1,
    type: CARD_TYPES.POWER,
    rarity: RARITIES.RARE,
    desc: 'At start of turn,\ngain 3 Block.',
    upgradedDesc: 'At start of turn,\ngain 5 Block.',
    effect: (combat) => {
      combat.addPower('coralArmor', 3);
    },
    upgradedEffect: (combat) => {
      combat.addPower('coralArmor', 5);
    }
  },
  barnacleSpikes: {
    id: 'barnacleSpikes',
    name: 'Barnacle Spikes',
    cost: 1,
    type: CARD_TYPES.POWER,
    rarity: RARITIES.UNCOMMON,
    desc: 'When attacked,\ndeal 3 damage back.',
    upgradedDesc: 'When attacked,\ndeal 5 damage back.',
    effect: (combat) => {
      combat.addPower('barnacleSpikes', 3);
    },
    upgradedEffect: (combat) => {
      combat.addPower('barnacleSpikes', 5);
    }
  },
  leviathanRoar: {
    id: 'leviathanRoar',
    name: 'Leviathan Roar',
    cost: 2,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.RARE,
    desc: 'Deal 12 damage\nto all enemies.\nApply 3 Brine.',
    upgradedDesc: 'Deal 16 damage\nto all enemies.\nApply 5 Brine.',
    effect: (combat) => {
      combat.enemies.forEach(e => {
        if (!e.dead) {
          combat.dealDamage(e, combat.getAttackDamage(12));
          combat.applyStatus(e, 'brine', 3);
        }
      });
    },
    upgradedEffect: (combat) => {
      combat.enemies.forEach(e => {
        if (!e.dead) {
          combat.dealDamage(e, combat.getAttackDamage(16));
          combat.applyStatus(e, 'brine', 5);
        }
      });
    }
  },
  mapMender: {
    id: 'mapMender',
    name: 'Map Mender',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.COMMON,
    desc: 'Heal 4 HP.\nExhaust.',
    upgradedDesc: 'Heal 7 HP.\nExhaust.',
    effect: (combat) => {
      combat.healPlayer(4);
    },
    upgradedEffect: (combat) => {
      combat.healPlayer(7);
    }
  },
  whirlpoolStrike: {
    id: 'whirlpoolStrike',
    name: 'Whirlpool Strike',
    cost: 2,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.UNCOMMON,
    desc: 'Deal 7 damage\n3 times.',
    upgradedDesc: 'Deal 10 damage\n3 times.',
    effect: (combat, target) => {
      for (let i = 0; i < 3; i++) {
        combat.dealDamage(target, combat.getAttackDamage(7));
      }
    },
    upgradedEffect: (combat, target) => {
      for (let i = 0; i < 3; i++) {
        combat.dealDamage(target, combat.getAttackDamage(10));
      }
    }
  },
  tidalWave: {
    id: 'tidalWave',
    name: 'Tidal Wave',
    cost: 2,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.RARE,
    desc: 'Deal 20 damage.\nGain 8 Block.',
    upgradedDesc: 'Deal 26 damage.\nGain 12 Block.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(20));
      combat.gainBlock(8);
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(26));
      combat.gainBlock(12);
    }
  },
  sirenSong: {
    id: 'sirenSong',
    name: 'Siren Chant',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.RARE,
    desc: 'Enemy loses\nnext intent.',
    upgradedDesc: 'All enemies lose\nnext intent.',
    effect: (combat, target) => {
      if (target) target.intentStunned = true;
    },
    upgradedEffect: (combat) => {
      combat.enemies.forEach(e => { if (!e.dead) e.intentStunned = true; });
    }
  },
  brineBurst: {
    id: 'brineBurst',
    name: 'Brine Burst',
    cost: 1,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.UNCOMMON,
    desc: 'Deal 8 damage.\nIf enemy has Brine,\ndraw 2 cards.',
    upgradedDesc: 'Deal 12 damage.\nIf enemy has Brine,\ndraw 2 cards.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(8));
      if (target && target.statuses.brine > 0) combat.drawCards(2);
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(12));
      if (target && target.statuses.brine > 0) combat.drawCards(2);
    }
  },
  cartographersEye: {
    id: 'cartographersEye',
    name: 'Cartographer Eye',
    cost: 0,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.UNCOMMON,
    desc: 'Look at top 3 cards.\nDraw 1.',
    upgradedDesc: 'Look at top 4 cards.\nDraw 2.',
    effect: (combat) => {
      combat.drawCards(1);
      combat.gainEnergy(0);
    },
    upgradedEffect: (combat) => {
      combat.drawCards(2);
    }
  },
  stormCall: {
    id: 'stormCall',
    name: 'Storm Call',
    cost: 2,
    type: CARD_TYPES.POWER,
    rarity: RARITIES.RARE,
    desc: 'Gain 2 Energy\nat start of turn.',
    upgradedDesc: 'Gain 3 Energy\nat start of turn.',
    effect: (combat) => {
      combat.addPower('stormCall', 2);
    },
    upgradedEffect: (combat) => {
      combat.addPower('stormCall', 3);
    }
  },
  deepTrench: {
    id: 'deepTrench',
    name: 'Deep Trench',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.COMMON,
    desc: 'Gain 6 Block.\nApply 1 Brine to enemy.',
    upgradedDesc: 'Gain 9 Block.\nApply 2 Brine to enemy.',
    effect: (combat, target) => {
      combat.gainBlock(6);
      if (target) combat.applyStatus(target, 'brine', 1);
    },
    upgradedEffect: (combat, target) => {
      combat.gainBlock(9);
      if (target) combat.applyStatus(target, 'brine', 2);
    }
  },
  harpoonStrike: {
    id: 'harpoonStrike',
    name: 'Harpoon Strike',
    cost: 1,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.COMMON,
    desc: 'Deal 8 damage.\nVulnerable 1.',
    upgradedDesc: 'Deal 11 damage.\nVulnerable 2.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(8));
      combat.applyStatus(target, 'vulnerable', 1);
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(11));
      combat.applyStatus(target, 'vulnerable', 2);
    }
  },
  fogBank: {
    id: 'fogBank',
    name: 'Fog Bank',
    cost: 1,
    type: CARD_TYPES.SKILL,
    rarity: RARITIES.UNCOMMON,
    desc: 'Gain 7 Block.\nApply 1 Weak.',
    upgradedDesc: 'Gain 10 Block.\nApply 2 Weak.',
    effect: (combat, target) => {
      combat.gainBlock(7);
      if (target) combat.applyStatus(target, 'weak', 1);
    },
    upgradedEffect: (combat, target) => {
      combat.gainBlock(10);
      if (target) combat.applyStatus(target, 'weak', 2);
    }
  },
  krakenTentacle: {
    id: 'krakenTentacle',
    name: 'Kraken Lash',
    cost: 2,
    type: CARD_TYPES.ATTACK,
    rarity: RARITIES.RARE,
    desc: 'Deal 18 damage.\nExhaust.',
    upgradedDesc: 'Deal 24 damage.\nExhaust.',
    effect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(18));
    },
    upgradedEffect: (combat, target) => {
      combat.dealDamage(target, combat.getAttackDamage(24));
    }
  },
  tideMastery: {
    id: 'tideMastery',
    name: 'Tide Mastery',
    cost: 1,
    type: CARD_TYPES.POWER,
    rarity: RARITIES.RARE,
    desc: 'Attacks deal\n+3 damage.',
    upgradedDesc: 'Attacks deal\n+5 damage.',
    effect: (combat) => {
      combat.addPower('strength', 3);
    },
    upgradedEffect: (combat) => {
      combat.addPower('strength', 5);
    }
  }
};

export function createCardInstance(id, upgraded = false) {
  const def = CARD_DEFS[id];
  if (!def) return null;
  return {
    uid: Math.random().toString(36).substring(2, 9),
    id: def.id,
    name: def.name + (upgraded ? '+' : ''),
    cost: def.cost,
    type: def.type,
    rarity: def.rarity,
    desc: upgraded ? def.upgradedDesc : def.desc,
    upgraded: upgraded,
    effect: upgraded ? def.upgradedEffect : def.effect
  };
}

export function getStarterDeck() {
  const deck = [];
  for (let i = 0; i < 4; i++) deck.push(createCardInstance('strike'));
  for (let i = 0; i < 4; i++) deck.push(createCardInstance('guard'));
  deck.push(createCardInstance('tideSurge'));
  deck.push(createCardInstance('compassNeedle'));
  return deck;
}

export function getRandomCard(rng, rarity = null, upgradedChance = 0.2) {
  const keys = Object.keys(CARD_DEFS);
  let filtered = keys.map(k => CARD_DEFS[k]);
  if (rarity) {
    filtered = filtered.filter(c => c.rarity === rarity);
  }
  const def = rng.choice(filtered) || CARD_DEFS.strike;
  const upgraded = rng.float() < upgradedChance;
  return createCardInstance(def.id, upgraded);
}

export function getRewardCards(rng, count = 3) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const roll = rng.float();
    let rarity = RARITIES.COMMON;
    if (roll < 0.15) rarity = RARITIES.RARE;
    else if (roll < 0.45) rarity = RARITIES.UNCOMMON;
    list.push(getRandomCard(rng, rarity, 0.15));
  }
  return list;
}
