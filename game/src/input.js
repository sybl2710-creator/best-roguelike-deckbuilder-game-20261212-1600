export class InputHandler {
  constructor(canvas, runState) {
    this.canvas = canvas;
    this.run = runState;
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.rightClicked = false;
    this.keys = {};

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
    });

    canvas.addEventListener('mousedown', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
      if (e.button === 2) {
        this.rightClicked = true;
      } else {
        this.clicked = true;
      }
    });

    canvas.addEventListener('contextmenu', e => e.preventDefault());

    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
      if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key) - 1;
        if (this.run.screen === 'combat' && this.run.combat) {
          if (idx < this.run.combat.hand.length) {
            this.run.combat.selectedCardIndex = idx;
          }
        }
      }
      if (e.key === 'e' || e.key === ' ' || e.code === 'Space') {
        if (this.run.screen === 'combat' && this.run.combat) {
          this.run.combat.endPlayerTurn();
        }
      }
      if (e.key === 'd') {
        this.run.deckViewOpen = !this.run.deckViewOpen;
      }
      if (e.key === 'm') {
        import('./sound.js').then(m => m.sound.toggleMute());
      }
      if (e.key === 'Escape') {
        if (this.run.deckViewOpen) {
          this.run.deckViewOpen = false;
        } else if (this.run.screen === 'combat' && this.run.combat) {
          this.run.combat.selectedCardIndex = null;
        }
      }
      if (e.key === 'Enter') {
        if (this.run.screen === 'title' || this.run.screen === 'victory' || this.run.screen === 'defeat') {
          this.run.startRun();
        }
      }
    });

    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  consumeClick() {
    const c = this.clicked;
    this.clicked = false;
    return c;
  }

  consumeRightClick() {
    const rc = this.rightClicked;
    this.rightClicked = false;
    return rc;
  }
}
