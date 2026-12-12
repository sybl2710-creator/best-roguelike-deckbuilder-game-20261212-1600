import { rollEnemyIntent } from './enemies.js';
import { sound } from './sound.js';

export class CombatState {
  constructor(runState, enemies, rng) {
    this.run = runState;
    this.enemies = enemies;
    this.rng = rng;
    this.playerHp = runState.hp;
    this.playerMaxHp = runState.maxHp;
    this.playerBlock = 0;
    this.energy = 3;
    this.maxEnergy = 3;

    this.drawPile = [...runState.deck];
    this.rng.shuffle(this.drawPile);
    this.hand = [];
    this.discardPile = [];
    this.exhaustPile = [];

    this.turn = 1;
    this.selectedCardIndex = null;
    this.targetEnemyIndex = 0;
    this.powers = { ...runState.relicPowers }; // active powers from relics/cards
    this.floatingTexts = [];

    this.startCombatTurn();
  }

  startCombatTurn() {
    this.playerBlock = 0;
    this.energy = this.maxEnergy + (this.powers.extraEnergyTurn1 || 0);
    this.powers.extraEnergyTurn1 = 0;

    // Apply start-of-turn powers (coralArmor, stormCall)
    if (this.powers.coralArmor) {
      this.gainBlock(this.powers.coralArmor);
    }
    if (this.powers.stormCall) {
      this.energy += this.powers.stormCall;
    }

    // Tick down / damage enemy brine at start of player turn
    this.enemies.forEach(e => {
      if (!e.dead && e.statuses.brine > 0) {
        const brineDmg = e.statuses.brine;
        e.hp = Math.max(0, e.hp - brineDmg);
        this.addFloatingText(e.x || 900, 280, `${brineDmg} Brine!`, '#38a169');
        e.statuses.brine = Math.max(0, e.statuses.brine - 1);
        if (e.hp <= 0) e.dead = true;
      }
    });

    // Discard hand
    while (this.hand.length > 0) {
      this.discardPile.push(this.hand.pop());
    }

    // Draw 5 cards
    this.drawCards(5);

    // Roll enemy intents
    this.enemies.forEach(e => {
      if (!e.dead) rollEnemyIntent(e, this.rng);
    });
  }

  drawCards(count) {
    for (let i = 0; i < count; i++) {
      if (this.drawPile.length === 0) {
        if (this.discardPile.length === 0) break;
        this.drawPile = [...this.discardPile];
        this.discardPile = [];
        this.rng.shuffle(this.drawPile);
      }
      if (this.drawPile.length > 0 && this.hand.length < 10) {
        this.hand.push(this.drawPile.pop());
      }
    }
  }

  gainBlock(amount) {
    this.playerBlock += amount;
    sound.playBlock();
    this.addFloatingText(210, 280, `+${amount} Block`, '#3182ce');
  }

  gainEnergy(amount) {
    this.energy += amount;
  }

  healPlayer(amount) {
    this.playerHp = Math.min(this.playerMaxHp, this.playerHp + amount);
    this.addFloatingText(210, 280, `+${amount} HP`, '#48bb78');
  }

  addPower(powerName, val) {
    this.powers[powerName] = (this.powers[powerName] || 0) + val;
  }

  getAttackDamage(baseDmg) {
    let dmg = baseDmg + (this.powers.strength || 0);
    return Math.max(1, dmg);
  }

  dealDamage(target, rawDmg) {
    if (!target || target.dead) return;
    let dmg = rawDmg;
    if (target.statuses.vulnerable > 0) {
      dmg = Math.floor(dmg * 1.5);
    }
    if (target.block > 0) {
      if (target.block >= dmg) {
        target.block -= dmg;
        dmg = 0;
      } else {
        dmg -= target.block;
        target.block = 0;
      }
    }
    target.hp = Math.max(0, target.hp - dmg);
    sound.playHit();
    this.addFloatingText(target.x || 900, 250, `-${dmg}`, '#e53e3e');
    if (target.hp <= 0) {
      target.dead = true;
    }
  }

  applyStatus(target, statusKey, amount) {
    if (!target || target.dead) return;
    target.statuses[statusKey] = (target.statuses[statusKey] || 0) + amount;
    this.addFloatingText(target.x || 900, 300, `+${amount} ${statusKey}`, '#38a169');
  }

  playCard(index, targetEnemy) {
    if (index < 0 || index >= this.hand.length) return false;
    const card = this.hand[index];
    if (card.cost > this.energy) return false;

    this.energy -= card.cost;
    sound.playCard();

    // Remove from hand
    this.hand.splice(index, 1);

    // Execute effect
    try {
      card.effect(this, targetEnemy);
    } catch (e) {
      console.error('Card effect error', e);
    }

    // Move to discard or exhaust
    if (card.exhaust || card.type === 'Power') {
      this.exhaustPile.push(card);
    } else {
      this.discardPile.push(card);
    }

    this.selectedCardIndex = null;
    return true;
  }

  endPlayerTurn() {
    // Enemy actions
    this.enemies.forEach(e => {
      if (e.dead) return;
      if (e.intentStunned) {
        e.intentStunned = false;
        return;
      }
      const intent = e.intent;
      if (!intent) return;

      if (intent.type === 'attack') {
        let dmg = intent.val * (intent.mult || 1);
        if (e.statuses.weak > 0) dmg = Math.floor(dmg * 0.75);
        // Deal to player block first
        if (this.playerBlock > 0) {
          if (this.playerBlock >= dmg) {
            this.playerBlock -= dmg;
            dmg = 0;
          } else {
            dmg -= this.playerBlock;
            this.playerBlock = 0;
          }
        }
        this.playerHp = Math.max(0, this.playerHp - dmg);
        sound.playHit();
        this.addFloatingText(210, 250, `-${dmg} HP`, '#e53e3e');

        // Barnacle spikes retaliation
        if (this.powers.barnacleSpikes) {
          e.hp = Math.max(0, e.hp - this.powers.barnacleSpikes);
          if (e.hp <= 0) e.dead = true;
        }
      } else if (intent.type === 'defend') {
        e.block += intent.val;
      } else if (intent.type === 'buff') {
        e.statuses.strength = (e.statuses.strength || 0) + intent.val;
      } else if (intent.type === 'debuff') {
        this.playerBlock = Math.max(0, this.playerBlock - intent.val);
      }

      // Tick statuses
      if (e.statuses.weak > 0) e.statuses.weak--;
      if (e.statuses.vulnerable > 0) e.statuses.vulnerable--;
    });

    this.turn++;
    this.startCombatTurn();
  }

  isCombatOver() {
    const allDead = this.enemies.every(e => e.dead);
    const playerDead = this.playerHp <= 0;
    if (allDead) return 'win';
    if (playerDead) return 'lose';
    return null;
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({ x, y, text, color, life: 1.0 });
  }
}
