import { COLORS } from './config.js';
import { getReachableNodes } from './mapgen.js';

export function renderGame(ctx, run, input) {
  ctx.clearRect(0, 0, 1280, 720);

  // Sea backdrop gradient and faint waves
  const isCombat = run.screen === 'combat';
  drawSeaBackground(ctx, isCombat);

  if (run.screen === 'title') {
    renderTitleScreen(ctx, run);
  } else if (run.screen === 'map') {
    renderMapScreen(ctx, run, input);
    renderHUD(ctx, run);
  } else if (run.screen === 'combat') {
    renderCombatScreen(ctx, run, input);
    renderHUD(ctx, run);
  } else if (run.screen === 'reward' || run.screen === 'treasure') {
    renderRewardScreen(ctx, run, input);
    renderHUD(ctx, run);
  } else if (run.screen === 'rest') {
    renderRestScreen(ctx, run, input);
    renderHUD(ctx, run);
  } else if (run.screen === 'shop') {
    renderShopScreen(ctx, run, input);
    renderHUD(ctx, run);
  } else if (run.screen === 'event') {
    renderEventScreen(ctx, run, input);
    renderHUD(ctx, run);
  } else if (run.screen === 'victory') {
    renderVictoryScreen(ctx, run);
  } else if (run.screen === 'defeat') {
    renderDefeatScreen(ctx, run);
  }

  if (run.deckViewOpen) {
    renderDeckOverlay(ctx, run);
  }
}

function drawSeaBackground(ctx, isCombat = false) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#061624');
  grad.addColorStop(0.45, '#12385c');
  grad.addColorStop(1, '#030c14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Pale moon with glow top-right
  const moonGlow = ctx.createRadialGradient(1120, 100, 5, 1120, 100, 80);
  moonGlow.addColorStop(0, 'rgba(235, 248, 255, 0.8)');
  moonGlow.addColorStop(0.3, 'rgba(114, 176, 229, 0.3)');
  moonGlow.addColorStop(1, 'rgba(114, 176, 229, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1120, 100, 80, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ebf8ff';
  ctx.beginPath();
  ctx.arc(1120, 100, 24, 0, Math.PI * 2);
  ctx.fill();

  // Stars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  [[150, 80], [320, 120], [540, 70], [780, 110], [950, 60], [200, 200], [600, 180], [1050, 220]].forEach(([sx, sy]) => {
    ctx.fillRect(sx, sy, 2, 2);
  });

  // Soft light rays
  ctx.fillStyle = 'rgba(32, 164, 243, 0.04)';
  ctx.beginPath();
  ctx.moveTo(300, 0);
  ctx.lineTo(500, 0);
  ctx.lineTo(200, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(800, 0);
  ctx.lineTo(1000, 0);
  ctx.lineTo(900, 720);
  ctx.lineTo(700, 720);
  ctx.closePath();
  ctx.fill();

  // Distant island/reef silhouettes along horizon
  ctx.fillStyle = '#081d30';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 720);
  ctx.lineTo(1280, 720);
  ctx.lineTo(1280, 510);
  ctx.quadraticCurveTo(1100, 480, 950, 515);
  ctx.quadraticCurveTo(800, 490, 650, 520);
  ctx.quadraticCurveTo(500, 470, 350, 510);
  ctx.quadraticCurveTo(200, 485, 0, 520);
  ctx.closePath();
  ctx.fill();

  // Layered translucent wave bands
  ctx.strokeStyle = 'rgba(64, 196, 255, 0.12)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    let y = 380 + i * 75;
    ctx.moveTo(0, y);
    for (let x = 0; x < 1280; x += 100) {
      ctx.quadraticCurveTo(x + 50, y + Math.sin(x * 0.015 + i) * 15, x + 100, y);
    }
    ctx.stroke();
  }


}

function drawCard(ctx, card, x, y, w, h, options = {}) {
  ctx.save();
  ctx.translate(x, y);

  // Drop shadow
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = options.hovered || options.selected ? 16 : 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = options.hovered || options.selected ? 8 : 4;

  // Parchment background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fbf6ea');
  grad.addColorStop(1, '#eadebe');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 10);
  ctx.fill();

  // Border by type
  ctx.strokeStyle = card.type === 'Attack' ? '#e53e3e' : (card.type === 'Skill' ? '#20a4f3' : '#d69e2e');
  ctx.lineWidth = options.selected || options.hovered ? 3.5 : 2.5;
  ctx.stroke();

  ctx.shadowColor = 'transparent';

  // Cost orb top-left
  ctx.fillStyle = '#102a43';
  ctx.beginPath();
  ctx.arc(22, 22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20a4f3';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(card.cost, 22, 28);

  // Card name with dynamic font size scaling using measureText
  ctx.fillStyle = '#1a202c';
  let fontSize = 13;
  const maxTextW = w - 60;
  ctx.font = `bold ${fontSize}px sans-serif`;
  while (fontSize > 8 && ctx.measureText(card.name).width > maxTextW) {
    fontSize--;
    ctx.font = `bold ${fontSize}px sans-serif`;
  }
  ctx.textAlign = 'left';
  ctx.fillText(card.name, 46, 26);

  // Art window below name
  ctx.fillStyle = '#0f2942';
  ctx.fillRect(12, 44, w - 24, 62);
  ctx.strokeStyle = '#243b53';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 44, w - 24, 62);

  // Drawn icon inside art window
  ctx.fillStyle = card.type === 'Attack' ? '#ff6b6b' : (card.type === 'Skill' ? '#20a4f3' : '#f6e05e');
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  let artSymbol = '🌊';
  if (card.id === 'strike') artSymbol = '🗡️';
  else if (card.id === 'guard') artSymbol = '🛡️';
  else if (card.id === 'tideSurge') artSymbol = '🌊';
  else if (card.id === 'compassNeedle') artSymbol = '🧭';
  else if (card.id === 'heavyAnchor') artSymbol = '⚓';
  else if (card.id === 'brineBurst') artSymbol = '🫧';
  else if (card.type === 'Attack') artSymbol = '⚔️';
  else if (card.type === 'Skill') artSymbol = '🛡️';
  else if (card.type === 'Power') artSymbol = '✨';
  ctx.fillText(artSymbol, w / 2, 82);
  ctx.textAlign = 'left';

  // Type + rarity line under art
  ctx.fillStyle = '#4a5568';
  ctx.font = '10px sans-serif';
  ctx.fillText(`${card.type} · Common`, 14, 122);

  // Rarity gem dot
  ctx.fillStyle = '#d69e2e';
  ctx.beginPath();
  ctx.arc(w - 20, 118, 4, 0, Math.PI * 2);
  ctx.fill();

  // Effect text wrapped inside card padding (max 4 lines)
  ctx.fillStyle = '#2d3748';
  ctx.font = '11px sans-serif';
  const lines = card.desc.split('\n');
  lines.forEach((line, lIdx) => {
    ctx.fillText(line, 14, 142 + lIdx * 16);
  });

  ctx.restore();
}

function drawIslandPlatform(ctx, cx, cy, rx = 150, ry = 17) {
  ctx.save();
  // Foam ring
  ctx.strokeStyle = 'rgba(100, 200, 255, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 4, ry + 3, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Rocky edge
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, rx + 2, ry + 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sandy top (matte, flat #c2a878, no white specular gradient)
  ctx.fillStyle = '#c2a878';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a38c5b';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawCartographer(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.45, 1.45);
  // Shadow ellipse
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 55, 35, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots
  ctx.fillStyle = '#1a202c';
  ctx.fillRect(-16, 35, 12, 20);
  ctx.fillRect(4, 35, 12, 20);

  // Coat body (teal trapezoid with gold trim)
  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.moveTo(-25, 0);
  ctx.lineTo(25, 0);
  ctx.lineTo(35, 40);
  ctx.lineTo(-35, 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d69e2e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Scarf
  ctx.fillStyle = '#e53e3e';
  ctx.fillRect(-20, -10, 40, 10);

  // Head with skin tone
  ctx.fillStyle = '#f6ad55';
  ctx.beginPath();
  ctx.arc(0, -25, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c05621';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Wide-brim hat
  ctx.fillStyle = '#1a202c';
  ctx.beginPath();
  ctx.ellipse(0, -38, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -52, 32, 16);

  // Rolled chart scroll
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(-45, 10, 14, 22);
  ctx.strokeStyle = '#d69e2e';
  ctx.strokeRect(-45, 10, 14, 22);

  // Glowing lantern
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(32, 10, 12, 18);
  const glow = ctx.createRadialGradient(38, 25, 2, 38, 25, 30);
  glow.addColorStop(0, 'rgba(255, 224, 130, 0.8)');
  glow.addColorStop(1, 'rgba(255, 152, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(38, 25, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d69e2e';
  ctx.beginPath();
  ctx.arc(38, 25, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEnemyFigure(ctx, shape, x, y, isElite, isBoss) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.45, 1.45);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 65, isBoss ? 65 : (isElite ? 50 : 40), 12, 0, 0, Math.PI * 2);
  ctx.fill();

  if (shape === 'eel') {
    ctx.strokeStyle = '#2b6cb0';
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, 30);
    ctx.quadraticCurveTo(40, 10, -10, -20);
    ctx.quadraticCurveTo(-40, -40, 20, -50);
    ctx.stroke();

    ctx.strokeStyle = '#68d391';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-20, 20);
    ctx.quadraticCurveTo(20, 5, 0, -20);
    ctx.stroke();

    ctx.fillStyle = '#2b6cb0';
    ctx.beginPath();
    ctx.arc(25, -45, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(30, -50, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a202c';
    ctx.beginPath();
    ctx.arc(32, -50, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#d69e2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(35, -55);
    ctx.quadraticCurveTo(55, -75, 45, -85);
    ctx.stroke();
    const lGlow = ctx.createRadialGradient(45, -85, 2, 45, -85, 25);
    lGlow.addColorStop(0, 'rgba(104, 211, 145, 0.9)');
    lGlow.addColorStop(1, 'rgba(104, 211, 145, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(45, -85, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#68d391';
    ctx.beginPath();
    ctx.arc(45, -85, 7, 0, Math.PI * 2);
    ctx.fill();

  } else if (shape === 'brute') {
    ctx.fillStyle = '#718096';
    ctx.beginPath();
    ctx.roundRect(-45, -35, 90, 70, 20);
    ctx.fill();
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#cbd5e0';
    [-25, 0, 25].forEach(bx => {
      ctx.beginPath();
      ctx.arc(bx, -25, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#4a5568';
    ctx.fillRect(-60, -10, 20, 14);
    ctx.fillRect(40, -10, 20, 14);

    ctx.fillStyle = '#e53e3e';
    ctx.fillRect(-15, -12, 8, 5);
    ctx.fillRect(7, -12, 8, 5);

    ctx.strokeStyle = '#1a202c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.lineTo(5, 25);
    ctx.lineTo(20, 18);
    ctx.stroke();

  } else if (shape === 'skitter') {
    ctx.fillStyle = '#dd6b20';
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7b341e';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = '#dd6b20';
    ctx.lineWidth = 3;
    [-20, -10, 0, 10, 20].forEach(lx => {
      ctx.beginPath();
      ctx.moveTo(lx, 20);
      ctx.lineTo(lx * 1.4, 45);
      ctx.stroke();
    });

    ctx.fillStyle = '#c53030';
    ctx.beginPath();
    ctx.arc(-42, -10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(42, -10, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(-10, -22, 5, 0, Math.PI * 2);
    ctx.arc(10, -22, 5, 0, Math.PI * 2);
    ctx.fill();

  } else if (shape === 'choirist') {
    ctx.fillStyle = '#2b6cb0';
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(35, 45);
    ctx.lineTo(-35, 45);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#63b3ed';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ebf8ff';
    ctx.beginPath();
    ctx.arc(0, -35, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d69e2e';
    ctx.beginPath();
    ctx.arc(25, 10, 12, Math.PI, 0, false);
    ctx.lineTo(32, 25);
    ctx.lineTo(18, 25);
    ctx.closePath();
    ctx.fill();

  } else if (shape === 'witch') {
    ctx.fillStyle = '#22543d';
    ctx.beginPath();
    ctx.ellipse(0, -10, 32, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38a169';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#1a202c';
    ctx.beginPath();
    ctx.ellipse(0, -35, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-15, -40);
    ctx.lineTo(15, -40);
    ctx.lineTo(0, -80);
    ctx.closePath();
    ctx.fill();

  } else if (shape === 'warden') {
    ctx.fillStyle = '#9b2c2c';
    ctx.beginPath();
    ctx.roundRect(-45, -55, 90, 105, 15);
    ctx.fill();
    ctx.strokeStyle = '#f6ad55';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#63b3ed';
    ctx.fillRect(45, -30, 14, 55);
    ctx.fillStyle = '#d69e2e';
    ctx.beginPath();
    ctx.roundRect(-62, -25, 20, 50, 8);
    ctx.fill();

  } else if (shape === 'boss') {
    ctx.fillStyle = '#742a2a';
    ctx.beginPath();
    ctx.roundRect(-55, -65, 110, 125, 20);
    ctx.fill();
    ctx.strokeStyle = '#d69e2e';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#b7791f';
    ctx.beginPath();
    ctx.arc(60, -10, 35, Math.PI, 0, false);
    ctx.lineTo(95, 35);
    ctx.lineTo(25, 35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f6e05e';
    ctx.lineWidth = 3;
    ctx.stroke();

  } else {
    ctx.fillStyle = '#2b6cb0';
    ctx.beginPath();
    ctx.arc(0, 0, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e53e3e';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.restore();
}

function renderHUD(ctx, run) {
  // Top HUD bar
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, 1280, 54);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(1280, 54);
  ctx.stroke();

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('TIDEBINDER', 24, 33);

  // HP
  ctx.fillStyle = COLORS.hp;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`♥ ${run.hp}/${run.maxHp}`, 160, 33);

  // Gold
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`🪙 ${run.gold}`, 270, 33);

  // Deck count
  ctx.fillStyle = COLORS.teal;
  ctx.fillText(`🎴 Deck: ${run.deck.length} (Press D)`, 370, 33);

  // Relics
  let rx = 590;
  run.relics.forEach(r => {
    ctx.fillStyle = COLORS.panelBorder;
    ctx.beginPath();
    ctx.arc(rx, 27, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(r.name[0], rx, 31);
    ctx.textAlign = 'left';
    rx += 36;
  });

  // Floor & Mute
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Floor ${run.floor}/9`, 1220, 33);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`[M] Mute`, 1220, 48);
  ctx.textAlign = 'left';
}

function renderTitleScreen(ctx, run) {
  // Backdrop is drawn by drawSeaBackground
  ctx.fillStyle = 'rgba(7, 19, 30, 0.75)';
  ctx.fillRect(0, 0, 1280, 720);

  // Faint branching map silhouette in background
  ctx.strokeStyle = 'rgba(32, 164, 243, 0.15)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(300 + i * 150, 200);
    ctx.lineTo(450 + i * 120, 350);
    ctx.lineTo(350 + i * 140, 500);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.teal;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('TIDEBINDER', 640, 180);

  ctx.fillStyle = COLORS.textDim;
  ctx.font = '22px sans-serif';
  ctx.fillText('A Tide-Cartographer Roguelike Deckbuilder', 640, 230);

  // Fanned trio of decorative cards under subtitle
  [-60, 0, 60].forEach((offX, idx) => {
    ctx.save();
    ctx.translate(640 + offX, 310);
    ctx.rotate((idx - 1) * 0.15);
    ctx.fillStyle = '#fbf6ea';
    ctx.beginPath();
    ctx.roundRect(-35, -50, 70, 100, 6);
    ctx.fill();
    ctx.strokeStyle = idx === 1 ? '#d69e2e' : '#20a4f3';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#102a43';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(idx === 0 ? 'Tide' : (idx === 1 ? 'Anchor' : 'Compass'), 0, -20);
    ctx.restore();
  });

  // How-to-play panel (3 short lines)
  ctx.fillStyle = 'rgba(16, 42, 67, 0.85)';
  ctx.beginPath();
  ctx.roundRect(390, 390, 500, 110, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = COLORS.text;
  ctx.font = '15px sans-serif';
  ctx.fillText('• Play cards with mouse or keys [1-9, E/Space]', 640, 422);
  ctx.fillText('• Watch enemy intents and time your guard & strikes', 640, 448);
  ctx.fillText('• Cross the map and ring the Drowned Bell', 640, 474);

  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Click or press Enter to set sail', 640, 535);

  ctx.fillStyle = COLORS.text;
  ctx.font = '14px sans-serif';
  ctx.fillText(`Active Seed: ${run.seed}  |  Controls: Mouse & Keys [1-9, E/Space, D, M, Esc]`, 640, 580);
  ctx.textAlign = 'left';
}

function renderMapScreen(ctx, run, input) {
  // Map screen layout: side panel left, right legend, central map nodes
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(40, 80, 260, 580);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(40, 80, 260, 580);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Cartographer Log', 60, 120);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`Battles Won: ${run.stats.battlesWon}`, 60, 160);
  ctx.fillText(`Relics Owned: ${run.relics.length}`, 60, 190);
  ctx.fillText(`Current Gold: ${run.gold}`, 60, 220);

  // Add 2 relic icons with names in left panel
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Relics (${run.relics.length}):`, 60, 260);
  ctx.font = '13px sans-serif';
  let ry = 285;
  run.relics.forEach(r => {
    ctx.fillStyle = COLORS.text;
    ctx.fillText(`🐚 ${r.name}`, 60, ry);
    ry += 25;
  });

  // Right legend panel
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(980, 80, 260, 580);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(980, 80, 260, 580);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Choose Island', 1000, 120);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('Click a glowing reachable', 1000, 150);
  ctx.fillText('node on the chart to sail.', 1000, 170);

  // Legend icons
  const legends = [
    { icon: '⚔️', name: 'Battle (Reef encounter)' },
    { icon: '💀', name: 'Elite (Harder, Relic)' },
    { icon: '🔥', name: 'Rest (Heal or Upgrade)' },
    { icon: '🐚', name: 'Shop (Buy cards/relics)' },
    { icon: '🌊', name: 'Event (Risk & Reward)' },
    { icon: '📦', name: 'Treasure (Gold & Relic)' },
    { icon: '🔔', name: 'Drowned Bell (Boss)' }
  ];
  let ly = 230;
  legends.forEach(l => {
    ctx.fillText(`${l.icon} ${l.name}`, 1000, ly);
    ly += 35;
  });

  // Draw map edges and nodes
  const reachable = getReachableNodes(run.map, run.currentNodeId);

  run.map.forEach(floor => {
    floor.forEach(node => {
      node.edges.forEach(targetId => {
        const targetNode = findNodeById(run.map, targetId);
        if (targetNode) {
          ctx.strokeStyle = node.visited && targetNode.visited ? COLORS.gold : 'rgba(36, 59, 83, 0.8)';
          ctx.lineWidth = node.visited && targetNode.visited ? 3 : 1.5;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(targetNode.x, targetNode.y);
          ctx.stroke();
        }
      });
    });
  });

  run.map.forEach(floor => {
    floor.forEach(node => {
      const isReachable = reachable.includes(node.id);
      const isCurrent = run.currentNodeId === node.id;

      ctx.fillStyle = node.visited ? '#1a3c5a' : (isReachable ? '#20a4f3' : '#102a43');
      ctx.beginPath();
      ctx.arc(node.x, node.y, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isReachable ? COLORS.gold : COLORS.panelBorder;
      ctx.lineWidth = isReachable ? 3 : 2;
      ctx.stroke();

      let symbol = '⚔️';
      if (node.type === 'elite') symbol = '💀';
      else if (node.type === 'rest') symbol = '🔥';
      else if (node.type === 'shop') symbol = '🐚';
      else if (node.type === 'event') symbol = '🌊';
      else if (node.type === 'treasure') symbol = '📦';
      else if (node.type === 'boss') symbol = '🔔';

      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(symbol, node.x, node.y + 6);
      ctx.textAlign = 'left';

      if (input.consumeClick() && isReachable) {
        const dist = Math.hypot(input.mouseX - node.x, input.mouseY - node.y);
        if (dist <= 26) {
          run.enterNode(node);
        }
      }
    });
  });
}

function findNodeById(map, id) {
  for (const f of map) {
    for (const n of f) {
      if (n.id === id) return n;
    }
  }
  return null;
}

function renderCombatScreen(ctx, run, input) {
  const combat = run.combat;
  if (!combat) return;

  const result = combat.isCombatOver();
  if (result === 'win') {
    run.handleCombatWin();
    return;
  } else if (result === 'lose') {
    run.handleCombatLoss();
    return;
  }

  // Draw two island platforms
  drawIslandPlatform(ctx, 210, 395, 150, 17);
  drawIslandPlatform(ctx, 920, 395, 190, 17);

  // Draw player cartographer figure (left side x=210, y=305)
  drawCartographer(ctx, 210, 305);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Cartographer', 210, 215);
  ctx.fillText(`HP: ${combat.playerHp}/${combat.playerMaxHp}`, 210, 445);
  if (combat.playerBlock > 0) {
    ctx.fillStyle = COLORS.block;
    ctx.fillText(`🛡️ Block: ${combat.playerBlock}`, 210, 470);
  }
  ctx.textAlign = 'left';

  // Draw Enemies right side (x=800, 1040)
  combat.enemies.forEach((en, idx) => {
    if (en.dead) return;
    en.x = combat.enemies.length === 1 ? 920 : (idx === 0 ? 800 : 1040);
    en.y = 295;

    // Drawn enemy figure
    drawEnemyFigure(ctx, en.shape, en.x, en.y, en.elite, en.boss);

    // Intent pill above enemy head with clear gap
    if (en.intent) {
      ctx.fillStyle = 'rgba(16, 42, 67, 0.95)';
      ctx.beginPath();
      ctx.roundRect(en.x - 55, en.y - 150, 110, 36, 18);
      ctx.fill();
      ctx.strokeStyle = en.intent.type === 'attack' ? COLORS.coral : COLORS.teal;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = en.intent.type === 'attack' ? COLORS.coral : COLORS.teal;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      let intentText = '';
      if (en.intent.type === 'attack') intentText = `⚔ Attack ${en.intent.val}`;
      else if (en.intent.type === 'defend') intentText = `🛡 Block ${en.intent.val}`;
      else if (en.intent.type === 'buff') intentText = `🌀 Buff ${en.intent.val}`;
      else if (en.intent.type === 'debuff') intentText = `⚡ Debuff ${en.intent.val}`;
      else intentText = `✨ ${en.intent.name} ${en.intent.val || ''}`.trim();
      ctx.fillText(intentText, en.x, en.y - 127);
    }

    // Enemy name & HP bar below platform edge (without overlapping figure)
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(en.name, en.x, 445);

    ctx.fillStyle = '#4a5568';
    ctx.fillRect(en.x - 50, 458, 100, 12);
    ctx.fillStyle = COLORS.hp;
    ctx.fillRect(en.x - 50, 458, Math.max(0, 100 * (en.hp / en.maxHp)), 12);
    ctx.strokeStyle = '#2d3748';
    ctx.strokeRect(en.x - 50, 458, 100, 12);

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${en.hp} / ${en.maxHp}`, en.x, 486);

    if (en.block > 0) {
      ctx.fillStyle = COLORS.block;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`🛡️ ${en.block}`, en.x - 56, 468);
      ctx.textAlign = 'center';
    }

    // Status chips as small coloured pills under the bar
    let statusText = [];
    if (en.statuses.brine > 0) statusText.push(`Brine ${en.statuses.brine}`);
    if (en.statuses.weak > 0) statusText.push(`Weak ${en.statuses.weak}`);
    if (en.statuses.vulnerable > 0) statusText.push(`Vuln ${en.statuses.vulnerable}`);

    if (statusText.length > 0) {
      let stX = en.x - (statusText.length * 45) / 2;
      statusText.forEach(st => {
        ctx.fillStyle = '#102a43';
        ctx.beginPath();
        ctx.roundRect(stX - 4, 498, 42, 18, 9);
        ctx.fill();
        ctx.strokeStyle = '#38a169';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#38a169';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(st, stX + 17, 511);
        stX += 48;
      });
    }

    // Target selection click
    if (input.consumeClick()) {
      const dist = Math.hypot(input.mouseX - en.x, input.mouseY - (en.y + 40));
      if (dist <= 80) {
        combat.targetEnemyIndex = idx;
        if (combat.selectedCardIndex !== null) {
          combat.playCard(combat.selectedCardIndex, en);
        }
      }
    }
    ctx.textAlign = 'left';
  });

  // Energy Orb bottom-left
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath();
  ctx.arc(92, 618, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.energy;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = COLORS.energy;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${combat.energy}/${combat.maxEnergy}`, 92, 626);
  ctx.font = '12px sans-serif';
  ctx.fillText('ENERGY', 92, 646);
  ctx.textAlign = 'left';

  // Draw Pile & Discard counts
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(30, 410, 60, 80);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(30, 410, 60, 80);
  ctx.fillStyle = COLORS.text;
  ctx.font = '12px sans-serif';
  ctx.fillText(`Draw`, 42, 435);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${combat.drawPile.length}`, 50, 465);

  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(1190, 410, 60, 80);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(1190, 410, 60, 80);
  ctx.fillStyle = COLORS.text;
  ctx.font = '12px sans-serif';
  ctx.fillText(`Disc`, 1202, 435);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${combat.discardPile.length}`, 1210, 465);

  // End Turn Button
  ctx.fillStyle = '#2b6cb0';
  ctx.fillRect(1090, 560, 150, 52);
  ctx.strokeStyle = '#4299e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(1090, 560, 150, 52);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Turn [E]', 1165, 592);
  ctx.textAlign = 'left';

  if (input.consumeClick()) {
    if (input.mouseX >= 1090 && input.mouseX <= 1240 && input.mouseY >= 560 && input.mouseY <= 612) {
      combat.endPlayerTurn();
    }
  }

  // Cards in Hand (5 cards of 150x210 with centre step at 142px centred on x=640)
  const hand = combat.hand;
  const cardW = 150;
  const cardH = 210;
  const step = 142;
  const totalWidth = (hand.length - 1) * step + cardW;
  const startX = 640 - totalWidth / 2;

  // First draw unselected/unhovered cards, then selected/hovered card on top
  const drawList = hand.map((card, idx) => {
    const isSelected = combat.selectedCardIndex === idx;
    const cx = startX + idx * step;
    const cy = isSelected ? 465 : 495;
    const isHovered = input.mouseX >= cx && input.mouseX <= cx + cardW && input.mouseY >= cy && input.mouseY <= cy + cardH;
    return { card, idx, cx, cy, isSelected, isHovered };
  });

  // Sort so selected/hovered are drawn last
  drawList.sort((a, b) => (a.isSelected || a.isHovered ? 1 : 0) - (b.isSelected || b.isHovered ? 1 : 0));

  drawList.forEach(({ card, idx, cx, cy, isSelected, isHovered }) => {
    ctx.save();
    ctx.translate(cx + cardW / 2, cy + cardH / 2);
    // Slight fan rotation
    const rot = (idx - (hand.length - 1) / 2) * 0.03;
    ctx.rotate(rot);

    if (isHovered && !isSelected) {
      ctx.translate(0, -15);
    }
    if (isSelected) {
      ctx.translate(0, -30);
    }

    drawCard(ctx, card, -cardW / 2, -cardH / 2, cardW, cardH, { selected: isSelected, hovered: isHovered });
    ctx.restore();

    // Click to select/play card
    if (input.consumeClick()) {
      if (input.mouseX >= cx && input.mouseX <= cx + cardW && input.mouseY >= cy && input.mouseY <= cy + cardH) {
        if (combat.selectedCardIndex === idx) {
          combat.playCard(idx, combat.enemies[combat.targetEnemyIndex]);
        } else {
          combat.selectedCardIndex = idx;
        }
      }
    }
  });

  // Floating texts update & render
  combat.floatingTexts.forEach(ft => {
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(ft.text, ft.x, ft.y);
    ft.y -= 0.6;
    ft.life -= 0.02;
  });
  combat.floatingTexts = combat.floatingTexts.filter(ft => ft.life > 0);
}

function renderRewardScreen(ctx, run, input) {
  // Backdrop is drawn by drawSeaBackground
  ctx.fillStyle = 'rgba(7, 19, 30, 0.88)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('Spoils of the Reef', 640, 110);

  // Gold line with coin icon
  ctx.fillStyle = COLORS.gold;
  ctx.font = '18px sans-serif';
  ctx.fillText(`🪙 Gold Gained: +${run.rewardData.gold}`, 640, 155);

  if (run.rewardData.relic) {
    ctx.fillStyle = COLORS.teal;
    ctx.fillText(`Relic Acquired: ${run.rewardData.relic.name} - ${run.rewardData.relic.desc}`, 640, 195);
  }

  ctx.fillStyle = COLORS.textDim;
  ctx.font = '16px sans-serif';
  ctx.fillText('Choose a card to add to your deck, or Skip:', 640, 240);

  // Card choices using fixed card drawing (180x260 or 150x210)
  const cards = run.rewardData.cards;
  const cardW = 160;
  const cardH = 230;
  const startX = 640 - (cards.length * 190) / 2;

  cards.forEach((card, idx) => {
    const cx = startX + idx * 190;
    const cy = 280;
    const isHovered = input.mouseX >= cx && input.mouseX <= cx + cardW && input.mouseY >= cy && input.mouseY <= cy + cardH;

    ctx.save();
    if (isHovered) {
      ctx.translate(0, -10);
    }
    drawCard(ctx, card, cx, cy, cardW, cardH, { hovered: isHovered });
    ctx.restore();

    if (input.consumeClick()) {
      if (input.mouseX >= cx && input.mouseX <= cx + cardW && input.mouseY >= cy && input.mouseY <= cy + cardH) {
        run.deck.push(card);
        run.screen = 'map';
      }
    }
  });

  // Skip button
  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.roundRect(540, 560, 200, 50, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Skip Rewards', 640, 592);

  if (input.consumeClick()) {
    if (input.mouseX >= 540 && input.mouseX <= 740 && input.mouseY >= 560 && input.mouseY <= 610) {
      run.screen = 'map';
    }
  }
  ctx.textAlign = 'left';
}

function renderRestScreen(ctx, run, input) {
  ctx.fillStyle = 'rgba(7, 19, 30, 0.9)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.coral;
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Rest Sanctuary', 640, 180);

  ctx.fillStyle = COLORS.text;
  ctx.font = '20px sans-serif';
  ctx.fillText('Choose a respite before the tides pull you deeper:', 640, 240);

  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(390, 320, 220, 180);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(390, 320, 220, 180);
  ctx.fillStyle = COLORS.hp;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Slumber', 500, 370);
  ctx.fillStyle = COLORS.text;
  ctx.font = '16px sans-serif';
  ctx.fillText(`Heal 30% Max HP`, 500, 410);
  ctx.fillText(`(+${Math.floor(run.maxHp * 0.3)} HP)`, 500, 440);

  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(670, 320, 220, 180);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(670, 320, 220, 180);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Meditate', 780, 370);
  ctx.fillStyle = COLORS.text;
  ctx.font = '16px sans-serif';
  ctx.fillText('Upgrade a card', 780, 410);
  ctx.fillText('in your deck', 780, 440);

  if (input.consumeClick()) {
    if (input.mouseX >= 390 && input.mouseX <= 610 && input.mouseY >= 320 && input.mouseY <= 500) {
      const healAmt = Math.floor(run.maxHp * 0.3);
      run.hp = Math.min(run.maxHp, run.hp + healAmt);
      run.screen = 'map';
    } else if (input.mouseX >= 670 && input.mouseX <= 890 && input.mouseY >= 320 && input.mouseY <= 500) {
      const unupgraded = run.deck.find(c => !c.upgraded);
      if (unupgraded) {
        unupgraded.upgraded = true;
        unupgraded.name += '+';
        unupgraded.desc = unupgraded.upgradedDesc || unupgraded.desc;
        unupgraded.effect = unupgraded.upgradedEffect || unupgraded.effect;
      }
      run.screen = 'map';
    }
  }
  ctx.textAlign = 'left';
}

function renderShopScreen(ctx, run, input) {
  ctx.fillStyle = 'rgba(7, 19, 30, 0.95)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Coral Bazaar', 640, 80);

  ctx.fillStyle = COLORS.text;
  ctx.font = '18px sans-serif';
  ctx.fillText(`Gold: ${run.gold}🪙`, 640, 120);

  const shop = run.shopData;
  let sx = 140;
  shop.cards.forEach((item, idx) => {
    ctx.fillStyle = COLORS.panel;
    ctx.fillRect(sx, 160, 200, 300);
    ctx.strokeStyle = COLORS.panelBorder;
    ctx.strokeRect(sx, 160, 200, 300);

    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(item.card.name, sx + 100, 200);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(`Price: ${item.price}🪙`, sx + 100, 420);

    if (input.consumeClick() && run.gold >= item.price && !item.bought) {
      if (input.mouseX >= sx && input.mouseX <= sx + 200 && input.mouseY >= 160 && input.mouseY <= 460) {
        run.gold -= item.price;
        run.deck.push(item.card);
        item.bought = true;
      }
    }
    sx += 260;
  });

  ctx.fillStyle = '#2b6cb0';
  ctx.fillRect(540, 600, 200, 50);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(540, 600, 200, 50);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Leave Shop', 640, 632);

  if (input.consumeClick()) {
    if (input.mouseX >= 540 && input.mouseX <= 740 && input.mouseY >= 600 && input.mouseY <= 650) {
      run.screen = 'map';
    }
  }
  ctx.textAlign = 'left';
}

function renderEventScreen(ctx, run, input) {
  ctx.fillStyle = 'rgba(7, 19, 30, 0.95)';
  ctx.fillRect(0, 0, 1280, 720);

  const ev = run.eventData;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.teal;
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(ev.title, 640, 160);

  ctx.fillStyle = COLORS.text;
  ctx.font = '20px sans-serif';
  ctx.fillText(ev.desc, 640, 240);

  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(240, 350, 380, 140);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(240, 350, 380, 140);
  ctx.fillStyle = COLORS.text;
  ctx.font = '16px sans-serif';
  ctx.fillText(ev.choice1, 430, 420);

  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(660, 350, 380, 140);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.strokeRect(660, 350, 380, 140);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(ev.choice2, 850, 420);

  if (input.consumeClick()) {
    if (input.mouseX >= 240 && input.mouseX <= 620 && input.mouseY >= 350 && input.mouseY <= 490) {
      ev.effect1();
      run.screen = 'map';
    } else if (input.mouseX >= 660 && input.mouseX <= 1040 && input.mouseY >= 350 && input.mouseY <= 490) {
      ev.effect2();
      run.screen = 'map';
    }
  }
  ctx.textAlign = 'left';
}

function renderVictoryScreen(ctx, run) {
  ctx.fillStyle = 'rgba(7, 19, 30, 0.95)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('The Drowned Bell Rings!', 640, 200);

  ctx.fillStyle = COLORS.text;
  ctx.font = '22px sans-serif';
  ctx.fillText('You have charted the depths and vanquished the reef leviathan.', 640, 260);

  ctx.font = '18px sans-serif';
  ctx.fillText(`Battles Won: ${run.stats.battlesWon}  |  Deck Cards: ${run.deck.length}  |  Gold: ${run.gold}🪙`, 640, 350);

  ctx.fillStyle = COLORS.teal;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Click or press Enter to set sail again', 640, 480);
  ctx.textAlign = 'left';
}

function renderDefeatScreen(ctx, run) {
  ctx.fillStyle = 'rgba(7, 19, 30, 0.95)';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hp;
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('The tide takes another chart...', 640, 200);

  ctx.fillStyle = COLORS.textDim;
  ctx.font = '22px sans-serif';
  ctx.fillText('Your ship foundered in the abyss.', 640, 260);

  ctx.font = '18px sans-serif';
  ctx.fillText(`Floors Reached: ${run.floor}/9  |  Battles Won: ${run.stats.battlesWon}`, 640, 350);

  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Click or press Enter to retry', 640, 480);
  ctx.textAlign = 'left';
}

function renderDeckOverlay(ctx, run) {
  ctx.fillStyle = 'rgba(6, 16, 26, 0.92)';
  ctx.fillRect(100, 50, 1080, 620);
  ctx.strokeStyle = COLORS.panelBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(100, 50, 1080, 620);

  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Master Deck (${run.deck.length} cards) - Press D or Esc to close`, 140, 100);

  let x = 140;
  let y = 140;
  run.deck.forEach((card, idx) => {
    drawCard(ctx, card, x, y, 140, 200);
    x += 160;
    if (x > 1050) {
      x = 140;
      y += 220;
    }
  });
}
