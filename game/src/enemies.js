export const ENEMY_TYPES = {
  reefSkitter: {
    name: 'Reef Skitter',
    hp: [22, 28],
    shape: 'skitter',
    intents: [
      { type: 'attack', val: [6, 8], name: 'Claw' },
      { type: 'defend', val: [5, 7], name: 'Shell' }
    ]
  },
  lanternEel: {
    name: 'Lantern Eel',
    hp: [30, 38],
    shape: 'eel',
    intents: [
      { type: 'attack', val: [8, 11], name: 'Lure Bite' },
      { type: 'debuff', val: [1, 2], name: 'Flash' }
    ]
  },
  barnacleBrute: {
    name: 'Barnacle Brute',
    hp: [45, 55],
    shape: 'brute',
    intents: [
      { type: 'attack', val: [12, 15], name: 'Heavy Slam' },
      { type: 'defend', val: [8, 12], name: 'Fortify' }
    ]
  },
  drownedChoirist: {
    name: 'Drowned Choirist',
    hp: [38, 48],
    shape: 'choirist',
    intents: [
      { type: 'attack', val: [7, 9], name: 'Dirge' },
      { type: 'buff', val: [2, 3], name: 'Hymn' }
    ]
  },
  sargassoWitch: {
    name: 'Sargasso Witch',
    hp: [50, 62],
    shape: 'witch',
    intents: [
      { type: 'attack', val: [10, 14], name: 'Kelopick' },
      { type: 'debuff', val: [2, 3], name: 'Tangle' }
    ]
  },
  coralWarden: {
    name: 'Coral Warden',
    hp: [110, 130],
    elite: true,
    shape: 'warden',
    intents: [
      { type: 'attack', val: [16, 20], name: 'Coral Blade' },
      { type: 'defend', val: [15, 20], name: 'Coral Shield' }
    ]
  },
  bellKeeper: {
    name: 'The Drowned Bell-Keeper',
    hp: [250, 280],
    boss: true,
    shape: 'boss',
    intents: [
      { type: 'attack', val: [22, 28], name: 'Toll of Doom' },
      { type: 'attack', val: [8, 10], mult: 3, name: 'Tri-Strike' },
      { type: 'defend', val: [18, 25], name: 'Abyssal Wall' }
    ]
  }
};

export function createEnemyInstance(typeKey, rng, floor = 1) {
  const def = ENEMY_TYPES[typeKey];
  if (!def) return null;
  const hpMin = def.hp[0] + (floor - 1) * 4;
  const hpMax = def.hp[1] + (floor - 1) * 6;
  const hp = rng.range(hpMin, hpMax);
  return {
    key: typeKey,
    name: def.name,
    maxHp: hp,
    hp: hp,
    block: 0,
    elite: !!def.elite,
    boss: !!def.boss,
    shape: def.shape,
    statuses: {
      brine: 0,
      weak: 0,
      vulnerable: 0,
      strength: 0
    },
    intent: null,
    dead: false
  };
}

export function rollEnemyIntent(enemy, rng) {
  const def = ENEMY_TYPES[enemy.key];
  if (!def || enemy.dead) return;
  const intents = def.intents;
  const chosen = rng.choice(intents);
  let val = rng.range(chosen.val[0], chosen.val[1]);
  if (enemy.boss && enemy.hp < enemy.maxHp * 0.5) {
    val = Math.floor(val * 1.25); // Enrage phase
  }
  enemy.intent = {
    type: chosen.type,
    val: val,
    mult: chosen.mult || 1,
    name: chosen.name
  };
}

export function getEncounterForFloor(floor, isElite, rng) {
  if (floor === 9) {
    return [createEnemyInstance('bellKeeper', rng, floor)];
  }
  if (isElite || floor === 7 || floor === 8) {
    if (rng.float() < 0.6 || floor >= 8) {
      return [createEnemyInstance('coralWarden', rng, floor)];
    }
  }

  const normalPool = ['reefSkitter', 'lanternEel', 'barnacleBrute', 'drownedChoirist', 'sargassoWitch'];
  const count = floor <= 3 ? (rng.float() < 0.3 ? 2 : 1) : (rng.float() < 0.5 ? 2 : 1);
  const enemies = [];
  for (let i = 0; i < count; i++) {
    const key = rng.choice(normalPool);
    enemies.push(createEnemyInstance(key, rng, floor));
  }
  return enemies;
}
