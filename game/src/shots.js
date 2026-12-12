import { CombatState } from './combat.js';
import { createCardInstance, getRewardCards } from './cards.js';
import { createEnemyInstance } from './enemies.js';

export function setupShotScene(run, shotName, seed) {
  run.seed = seed;
  run.floor = 4;
  run.gold = 143;

  if (shotName === 'title') {
    run.screen = 'title';
  } else if (shotName === 'map') {
    run.screen = 'map';
    run.floor = 4;
    run.stats.battlesWon = 3;
    run.relics = [
      { id: 'tideCompass', name: 'Tide Compass', desc: 'Gain 1 Energy on turn 1.' },
      { id: 'abyssalPearl', name: 'Abyssal Pearl', desc: 'At start of combat, apply 2 Brine to all enemies.' }
    ];
    run.currentNodeId = 'f3_1';
    run.map.forEach(f => f.forEach(n => {
      if (n.floor < 3 || (n.floor === 3 && n.index === 1)) n.visited = true;
    }));
  } else if (shotName === 'combat') {
    run.screen = 'combat';
    run.hp = 54;
    run.maxHp = 72;
    const enemies = [
      createEnemyInstance('lanternEel', run.rng, 4),
      createEnemyInstance('barnacleBrute', run.rng, 4)
    ];
    enemies[0].hp = 24;
    enemies[0].block = 5;
    enemies[0].statuses.brine = 2;
    enemies[0].intent = { type: 'attack', val: 9, mult: 1, name: 'Attack 9' };

    enemies[1].hp = 42;
    enemies[1].block = 12;
    enemies[1].statuses.weak = 1;
    enemies[1].intent = { type: 'defend', val: 10, mult: 1, name: 'Block 10' };

    run.combat = new CombatState(run, enemies, run.rng);
    run.combat.enemies[0].intent = { type: 'attack', val: 9, mult: 1, name: 'Attack 9' };
    run.combat.enemies[1].intent = { type: 'defend', val: 10, mult: 1, name: 'Block 10' };
    run.combat.playerHp = 54;
    run.combat.playerBlock = 11;
    run.combat.energy = 2;
    run.combat.maxEnergy = 3;
    run.combat.drawPile = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    run.combat.discardPile = [1, 2, 3, 4, 5, 6];
    run.combat.floatingTexts = []; // remove floating text from combat shot

    run.combat.hand = [
      createCardInstance('strike'),
      createCardInstance('guard'),
      createCardInstance('tideSurge', true),
      createCardInstance('compassNeedle'),
      createCardInstance('heavyAnchor')
    ];
    run.combat.selectedCardIndex = 2; // raised/selected card
  } else if (shotName === 'reward') {
    run.screen = 'reward';
    run.rewardData = {
      gold: 38,
      cards: getRewardCards(run.rng, 3),
      relic: null
    };
  }
}
