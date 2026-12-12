import { CONFIG } from './config.js';
import { Random } from './random.js';
import { getStarterDeck, getRewardCards } from './cards.js';
import { generateMap } from './mapgen.js';
import { CombatState } from './combat.js';
import { getEncounterForFloor } from './enemies.js';
import { sound } from './sound.js';

export const RELIC_DEFS = {
  tideCompass: { id: 'tideCompass', name: 'Tide Compass', desc: '+1 Energy on turn 1 of combat.' },
  sirensTear: { id: 'sirensTear', name: 'Sirens Tear', desc: 'Start each combat with 6 Block.' },
  coralCrown: { id: 'coralCrown', name: 'Coral Crown', desc: '+8 Max HP.' },
  navigatorSextant: { id: 'navigatorSextant', name: 'Navigator Sextant', desc: 'Card rewards have 4 choices instead of 3.' },
  anchorCharm: { id: 'anchorCharm', name: 'Anchor Charm', desc: 'Start each combat with 2 Strength.' },
  abyssalPearl: { id: 'abyssalPearl', name: 'Abyssal Pearl', desc: 'Heal 6 HP after every combat.' },
  gildedShell: { id: 'gildedShell', name: 'Gilded Shell', desc: 'Gain +12 gold after victories.' },
  leviathanScale: { id: 'leviathanScale', name: 'Leviathan Scale', desc: 'Prevents fatal damage once per run (survive with 1 HP).' }
};

export class RunState {
  constructor(seed = 12345) {
    this.seed = seed;
    this.rng = new Random(seed);
    this.screen = 'title'; // title, map, combat, reward, rest, shop, event, treasure, victory, defeat
    this.hp = CONFIG.START_HP;
    this.maxHp = CONFIG.START_HP;
    this.gold = CONFIG.START_GOLD;
    this.deck = getStarterDeck();
    this.relics = [];
    this.relicPowers = {};
    this.floor = 0;
    this.currentNodeId = null;
    this.map = generateMap(this.rng);

    this.stats = {
      battlesWon: 0,
      floorsReached: 1,
      startTime: Date.now(),
      elapsedTime: 0
    };

    this.combat = null;
    this.rewardData = null;
    this.shopData = null;
    this.eventData = null;
    this.deckViewOpen = false;
    this.deckViewScroll = 0;

    // Give a starter relic
    this.addRelic('tideCompass');
  }

  addRelic(relicId) {
    if (this.relics.some(r => r.id === relicId)) return;
    const def = RELIC_DEFS[relicId];
    if (!def) return;
    this.relics.push(def);

    if (relicId === 'tideCompass') this.relicPowers.extraEnergyTurn1 = 1;
    if (relicId === 'sirensTear') this.relicPowers.startBlock = 6;
    if (relicId === 'coralCrown') {
      this.maxHp += 8;
      this.hp += 8;
    }
    if (relicId === 'anchorCharm') this.relicPowers.strength = 2;
  }

  startRun(newSeed) {
    if (newSeed !== undefined) this.seed = newSeed;
    this.rng = new Random(this.seed);
    this.screen = 'map';
    this.hp = CONFIG.START_HP;
    this.maxHp = CONFIG.START_HP;
    this.gold = CONFIG.START_GOLD;
    this.deck = getStarterDeck();
    this.relics = [];
    this.relicPowers = {};
    this.floor = 1;
    this.currentNodeId = null;
    this.map = generateMap(this.rng);
    this.stats = {
      battlesWon: 0,
      floorsReached: 1,
      startTime: Date.now(),
      elapsedTime: 0
    };
    this.addRelic('tideCompass');
    sound.init();
  }

  enterNode(node) {
    this.currentNodeId = node.id;
    this.floor = node.floor;
    this.stats.floorsReached = Math.max(this.stats.floorsReached, this.floor);
    node.visited = true;

    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      const isElite = node.type === 'elite' || node.type === 'boss';
      const enemies = getEncounterForFloor(node.floor, isElite, this.rng);
      // Apply relic start block
      this.combat = new CombatState(this, enemies, this.rng);
      if (this.relicPowers.startBlock) {
        this.combat.playerBlock = this.relicPowers.startBlock;
      }
      this.screen = 'combat';
    } else if (node.type === 'rest') {
      this.screen = 'rest';
    } else if (node.type === 'shop') {
      this.setupShop();
      this.screen = 'shop';
    } else if (node.type === 'event') {
      this.setupEvent();
      this.screen = 'event';
    } else if (node.type === 'treasure') {
      this.setupTreasure();
      this.screen = 'treasure';
    }
  }

  setupShop() {
    const cardCount = 4;
    const cards = [];
    for (let i = 0; i < cardCount; i++) {
      cards.push({ card: getRewardCards(this.rng, 1)[0], price: this.rng.range(45, 80) });
    }
    const relicId = this.rng.choice(Object.keys(RELIC_DEFS).filter(id => !this.relics.some(r => r.id === id))) || 'abyssalPearl';
    this.shopData = {
      cards,
      relic: { id: relicId, ...RELIC_DEFS[relicId], price: 150 },
      removePrice: 75,
      removed: false
    };
  }

  setupEvent() {
    const events = [
      {
        title: 'Sunken Shrine',
        desc: 'You discover an ancient altar glowing with ethereal blue light.',
        choice1: 'Offer blood: Lose 10 HP, gain 110 Gold.',
        choice2: 'Pray silently: Gain 4 Max HP.',
        effect1: () => {
          this.hp = Math.max(1, this.hp - 10);
          this.gold += 110;
        },
        effect2: () => {
          this.maxHp += 4;
          this.hp += 4;
        }
      },
      {
        title: 'Drifting Bottle',
        desc: 'A sealed glass bottle containing a chart fragment floats past your hull.',
        choice1: 'Retrieve it: Add a random Rare card to deck.',
        choice2: 'Ignore it: Gain 40 Gold.',
        effect1: () => {
          const rareCard = getRewardCards(this.rng, 1)[0];
          this.deck.push(rareCard);
        },
        effect2: () => {
          this.gold += 40;
        }
      }
    ];
    this.eventData = this.rng.choice(events);
  }

  setupTreasure() {
    const goldGain = this.rng.range(60, 100);
    this.gold += goldGain;
    const unownedRelics = Object.keys(RELIC_DEFS).filter(id => !this.relics.some(r => r.id === id));
    const relicKey = unownedRelics.length > 0 ? this.rng.choice(unownedRelics) : 'abyssalPearl';
    this.addRelic(relicKey);
    this.rewardData = {
      gold: goldGain,
      relic: RELIC_DEFS[relicKey],
      cards: []
    };
    this.screen = 'treasure';
  }

  handleCombatWin() {
    this.stats.battlesWon++;
    let goldGain = this.rng.range(25, 45) + (this.floor * 5);
    if (this.relics.some(r => r.id === 'gildedShell')) goldGain += 12;
    this.gold += goldGain;

    if (this.relics.some(r => r.id === 'abyssalPearl')) {
      this.hp = Math.min(this.maxHp, this.hp + 6);
    }

    const cardCount = this.relics.some(r => r.id === 'navigatorSextant') ? 4 : 3;
    const rewardCards = getRewardCards(this.rng, cardCount);
    let rewardRelic = null;
    if (this.floor === 9 || this.combat.enemies.some(e => e.elite || e.boss)) {
      const unowned = Object.keys(RELIC_DEFS).filter(id => !this.relics.some(r => r.id === id));
      if (unowned.length > 0) {
        rewardRelic = RELIC_DEFS[this.rng.choice(unowned)];
        this.addRelic(rewardRelic.id);
      }
    }

    this.rewardData = {
      gold: goldGain,
      cards: rewardCards,
      relic: rewardRelic
    };

    if (this.floor >= 9) {
      sound.playBell();
      this.screen = 'victory';
    } else {
      this.screen = 'reward';
    }
  }

  handleCombatLoss() {
    // Check Leviathan scale
    if (this.relics.some(r => r.id === 'leviathanScale')) {
      this.relics = this.relics.filter(r => r.id !== 'leviathanScale');
      this.hp = 1;
      this.combat.playerHp = 1;
      return;
    }
    this.screen = 'defeat';
  }
}
