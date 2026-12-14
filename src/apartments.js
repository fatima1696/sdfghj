// Modern Apartment Environments, Spotlight Cones, Dust Motes, Study Cards & 8-Pip Habit Tracker HUD

import {
  clamp,
  lerp,
  easeOutBack,
  easeInOutCubic,
  hash11,
  hexToRgba,
  drawRoundedRect,
  resetShadow,
} from './math.js';

/**
 * Sleek 8-Pip Habit Tracker at Top-Right (shown during Habits 1-8).
 * Sits cleanly at y = 96 so it never collides with top-third captions (y = 242).
 */
export function drawHabitTrackerHUD(ctx, habitNum, localT = 1) {
  if (habitNum < 1 || habitNum > 8) return;
  const enter = easeOutBack(clamp(localT / 0.35, 0, 1), 1.25);

  ctx.save();
  ctx.translate(825, 102);
  ctx.scale(lerp(0.92, 1, enter), lerp(0.92, 1, enter));

  ctx.shadowColor = 'rgba(0,0,0,0.48)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(21, 17, 14, 0.88)';
  drawRoundedRect(ctx, -205, -36, 410, 72, 20);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = 'rgba(246, 196, 83, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f6c453';
  ctx.font = `800 18px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HABIT ${habitNum}/8`, -182, 0);

  // 8 Rounded Pips
  for (let i = 1; i <= 8; i++) {
    const px = -46 + (i - 1) * 28;
    const isCurrent = i === habitNum;
    const isDone = i < habitNum;
    const pipScale = isCurrent ? lerp(0.6, 1.18, easeOutBack(clamp(localT / 0.4, 0, 1), 1.8)) : 1.0;

    ctx.save();
    ctx.translate(px, 0);
    ctx.scale(pipScale, pipScale);

    if (isCurrent) {
      ctx.shadowColor = '#f6c453';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#f6c453';
      drawRoundedRect(ctx, -9, -11, 18, 22, 6);
      ctx.fill();
      resetShadow(ctx);
    } else if (isDone) {
      ctx.fillStyle = '#84a98c';
      drawRoundedRect(ctx, -7, -8, 14, 16, 5);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      drawRoundedRect(ctx, -6, -7, 12, 14, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Drifting Warm Dust Motes inside Spotlight Cones.
 */
export function drawDustMotes(ctx, time, count = 28, area = { x: 120, y: 380, w: 840, h: 1100 }, color = '#ffe599', alpha = 0.65) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = hash11(i * 4.13);
    const sy = hash11(i * 9.37);
    const spd = 0.35 + hash11(i * 6.7) * 0.65;
    const r = 1.6 + hash11(i * 2.9) * 3.0;

    const px = area.x + ((sx * area.w + Math.sin(time * spd + i) * 26 + time * 9 * spd) % area.w);
    const py = area.y + ((sy * area.h - time * 12 * spd + area.h * 8) % area.h);
    const tw = 0.4 + 0.6 * Math.sin(time * (1.7 + spd) + i * 1.9);

    ctx.fillStyle = hexToRgba(color, alpha * 0.55 * tw);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Room 1: Warm Modern Living Room (Floor Lamp Cone, Potted Plant, Framed Art, Oak Floor & Woven Rug).
 */
export function drawLivingRoom(ctx, { time = 0, camX = 0, camY = 0, floorY = 1650, showArmchair = false } = {}) {
  ctx.save();

  // Deep warm charcoal wall (#15110e -> #211914)
  const bg = ctx.createRadialGradient(540 - camX * 0.2, 860 - camY * 0.2, 90, 540, 960, 1200);
  bg.addColorStop(0, '#251d17');
  bg.addColorStop(0.6, '#17120f');
  bg.addColorStop(1, '#0f0c0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Far Parallax Wall Decor (0.25x)
  ctx.save();
  ctx.translate(-camX * 0.25, -camY * 0.25);

  // Framed botanical minimalist art print
  ctx.fillStyle = '#2c211b';
  drawRoundedRect(ctx, 130, 520, 220, 290, 10);
  ctx.fill();
  ctx.strokeStyle = '#8b693e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#e7dcc8';
  ctx.fillRect(148, 538, 184, 254);
  // Sage leaf motif inside frame
  ctx.fillStyle = '#6b8e73';
  ctx.beginPath();
  ctx.ellipse(240, 675, 36, 68, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(225, 645, 24, 52, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Floating walnut shelf with books on right wall
  ctx.fillStyle = '#3d2418';
  drawRoundedRect(ctx, 680, 580, 260, 16, 5);
  ctx.fill();
  const shelfBooks = [
    [710, 82, '#7c4d3a'],
    [736, 94, '#54735e'],
    [762, 76, '#c49347'],
    [790, 88, '#384354'],
  ];
  for (const [bx, bh, bc] of shelfBooks) {
    ctx.fillStyle = bc;
    drawRoundedRect(ctx, bx, 580 - bh, 22, bh, 3);
    ctx.fill();
  }

  // Potted Monstera / Fiddle-Leaf Plant in terracotta pot (left midground)
  const plantX = 165;
  const plantY = floorY - 12;
  ctx.fillStyle = '#9a5238';
  ctx.beginPath();
  ctx.moveTo(plantX - 48, plantY - 110);
  ctx.lineTo(plantX + 48, plantY - 110);
  ctx.lineTo(plantX + 36, plantY);
  ctx.lineTo(plantX - 36, plantY);
  ctx.closePath();
  ctx.fill();

  const leafSway = Math.sin(time * 1.3) * 0.04;
  const leaves = [
    [-42, -185, -0.45, 34, 72, '#3d5c45'],
    [35, -195, 0.4, 36, 76, '#4f7357'],
    [-8, -240, 0.05, 38, 84, '#5e8767'],
  ];
  for (const [lx, ly, rot, rx, ry, col] of leaves) {
    ctx.save();
    ctx.translate(plantX, plantY - 105);
    ctx.rotate(rot + leafSway);
    ctx.strokeStyle = '#2c4232';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(lx * 0.5, ly + 105);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(lx * 0.5, ly + 95, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Warm Hardwood Floor & Woven Area Rug
  const floorGrad = ctx.createLinearGradient(0, floorY - 25, 0, 1920);
  floorGrad.addColorStop(0, '#2e1c13');
  floorGrad.addColorStop(1, '#140c08');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, floorY - 20, 1080, 1920 - floorY + 40);

  // Woven oatmeal-terracotta living room rug
  ctx.fillStyle = '#634838';
  drawRoundedRect(ctx, 130, floorY - 6, 820, 44, 18);
  ctx.fill();
  ctx.strokeStyle = '#c89b68';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Brass Arc Floor Lamp on Right + Volumetric Amber Spotlight Cone
  const lampX = 935;
  ctx.strokeStyle = '#cba052';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(lampX, floorY - 10);
  ctx.lineTo(lampX, 740);
  ctx.bezierCurveTo(lampX, 550, 810, 505, 735, 555);
  ctx.stroke();

  // Spotlight Cone
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const cone = ctx.createLinearGradient(730, 565, 540, floorY);
  cone.addColorStop(0, 'rgba(255, 226, 150, 0.34)');
  cone.addColorStop(0.55, 'rgba(246, 196, 83, 0.14)');
  cone.addColorStop(1, 'rgba(246, 196, 83, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(695, 565);
  ctx.lineTo(775, 565);
  ctx.lineTo(940, floorY);
  ctx.lineTo(180, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Brass lamp dome
  ctx.fillStyle = '#d8aa54';
  ctx.beginPath();
  ctx.arc(735, 565, 42, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Optional Cozy Armchair & Side Table (Habit 5: 3 Mins No Phone)
  if (showArmchair) {
    const chairX = 450;
    const chairY = floorY - 12;
    ctx.fillStyle = '#7c583b';
    drawRoundedRect(ctx, chairX - 165, chairY - 360, 330, 310, 46);
    ctx.fill();
    ctx.fillStyle = '#62432b';
    drawRoundedRect(ctx, chairX - 195, chairY - 210, 62, 175, 24);
    ctx.fill();
    drawRoundedRect(ctx, chairX + 133, chairY - 210, 62, 175, 24);
    ctx.fill();
    // Wooden legs
    ctx.strokeStyle = '#3b2114';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(chairX - 140, chairY - 40);
    ctx.lineTo(chairX - 154, chairY + 4);
    ctx.moveTo(chairX + 140, chairY - 40);
    ctx.lineTo(chairX + 154, chairY + 4);
    ctx.stroke();

    // Walnut Side Table on right of armchair
    ctx.fillStyle = '#4a2a1b';
    drawRoundedRect(ctx, 705, chairY - 195, 215, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#2d180f';
    ctx.fillRect(735, chairY - 173, 16, 175);
    ctx.fillRect(874, chairY - 173, 16, 175);
  }

  drawDustMotes(ctx, time, 26, { x: 180, y: 520, w: 720, h: 1050 });
  ctx.restore();
}

/**
 * Room 2: Sunlit Modern Bathroom Vanity, Brass Arched Mirror & Ceramic Sink.
 */
export function drawBathroomVanity(ctx, { time = 0, vanityY = 1360, closeMirror = false } = {}) {
  ctx.save();

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#221c18');
  bg.addColorStop(0.6, '#1a1512');
  bg.addColorStop(1, '#110d0b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle vertical matte tile grid lines
  ctx.strokeStyle = 'rgba(255, 236, 209, 0.045)';
  ctx.lineWidth = 2;
  for (let tx = 90; tx < 1080; tx += 90) {
    ctx.beginPath();
    ctx.moveTo(tx, 340);
    ctx.lineTo(tx, vanityY);
    ctx.stroke();
  }
  for (let ty = 420; ty < vanityY; ty += 140) {
    ctx.beginPath();
    ctx.moveTo(0, ty);
    ctx.lineTo(1080, ty);
    ctx.stroke();
  }

  // Warm LED Backlit Brass Arched Mirror!
  const mw = closeMirror ? 760 : 620;
  const mh = closeMirror ? 940 : 790;
  const mx = 540 - mw / 2;
  const my = closeMirror ? 430 : 455;

  // Warm golden vanity halo behind mirror
  const halo = ctx.createRadialGradient(540, my + mh * 0.45, 120, 540, my + mh * 0.45, mw * 0.78);
  halo.addColorStop(0, 'rgba(246, 196, 83, 0.34)');
  halo.addColorStop(1, 'rgba(246, 196, 83, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 320, 1080, 1250);

  // Mirror glass + subtle diagonal reflection sheen
  const glassGrad = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  glassGrad.addColorStop(0, '#2c2723');
  glassGrad.addColorStop(0.5, '#211d1a');
  glassGrad.addColorStop(1, '#171412');
  ctx.fillStyle = glassGrad;
  drawRoundedRect(ctx, mx, my, mw, mh, mw / 2);
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 245, 224, 0.045)';
  ctx.beginPath();
  ctx.moveTo(mx + 60, my);
  ctx.lineTo(mx + 210, my);
  ctx.lineTo(mx - 40, my + mh);
  ctx.lineTo(mx - 190, my + mh);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Brushed brass mirror frame
  ctx.strokeStyle = '#d4a34b';
  ctx.lineWidth = 9;
  drawRoundedRect(ctx, mx, my, mw, mh, mw / 2);
  ctx.stroke();

  // Warm Vanity Sconces on Left & Right
  for (const sx of [mx - 58, mx + mw + 58]) {
    if (sx < 30 || sx > 1050) continue;
    ctx.fillStyle = '#d4a34b';
    drawRoundedRect(ctx, sx - 10, my + 240, 20, 64, 6);
    ctx.fill();
    ctx.fillStyle = '#fff5d6';
    drawRoundedRect(ctx, sx - 16, my + 160, 32, 86, 16);
    ctx.fill();
  }

  ctx.restore();
}

export function drawBathroomCounterForeground(ctx, vanityY = 1360, runningWater = false, time = 0) {
  ctx.save();

  // Quartz Countertop + Walnut Vanity Cabinet
  ctx.fillStyle = '#e7dfd3';
  drawRoundedRect(ctx, -20, vanityY, 1120, 34, 8);
  ctx.fill();

  const cabGrad = ctx.createLinearGradient(0, vanityY + 34, 0, 1920);
  cabGrad.addColorStop(0, '#3a2317');
  cabGrad.addColorStop(1, '#160d08');
  ctx.fillStyle = cabGrad;
  ctx.fillRect(0, vanityY + 34, 1080, 1920 - vanityY);

  // Ceramic Vessel Sink Basin + Brass Gooseneck Faucet
  ctx.fillStyle = '#f8f5ef';
  ctx.beginPath();
  ctx.moveTo(350, vanityY - 46);
  ctx.lineTo(730, vanityY - 46);
  ctx.quadraticCurveTo(715, vanityY + 6, 665, vanityY + 6);
  ctx.lineTo(415, vanityY + 6);
  ctx.quadraticCurveTo(365, vanityY + 6, 350, vanityY - 46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brass faucet on right side of basin
  ctx.strokeStyle = '#d4a34b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(680, vanityY - 46);
  ctx.lineTo(680, vanityY - 125);
  ctx.arc(648, vanityY - 125, 32, 0, Math.PI, true);
  ctx.stroke();

  if (runningWater) {
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
    ctx.lineWidth = 7;
    ctx.setLineDash([14, 8]);
    ctx.lineDashOffset = -time * 120;
    ctx.beginPath();
    ctx.moveTo(616, vanityY - 120);
    ctx.lineTo(616, vanityY - 46);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

/**
 * Room 3: Frosted Tiled Shower Stall with Warm-to-Icy-Blue Rainfall Water Transition (Habit 2).
 */
export function drawShowerStall(ctx, { time = 0, coldMix = 0 } = {}) {
  ctx.save();
  // Tiled backdrop shifts subtly from warm amber steam to crisp icy-slate blue
  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, coldMix > 0.4 ? '#152232' : '#241d19');
  bg.addColorStop(1, coldMix > 0.4 ? '#0c131d' : '#14100e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Large travertine/slate shower tile grid
  ctx.strokeStyle = coldMix > 0.4 ? 'rgba(148, 197, 255, 0.08)' : 'rgba(255, 225, 190, 0.06)';
  ctx.lineWidth = 2;
  for (let gx = 0; gx <= 1080; gx += 180) {
    ctx.beginPath();
    ctx.moveTo(gx, 320);
    ctx.lineTo(gx, 1920);
    ctx.stroke();
  }
  for (let gy = 380; gy <= 1920; gy += 130) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(1080, gy);
    ctx.stroke();
  }

  // Overhead Brushed-Brass Rainfall Showerhead
  ctx.strokeStyle = '#d4a34b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(540, 330);
  ctx.lineTo(540, 408);
  ctx.stroke();

  ctx.fillStyle = '#d4a34b';
  drawRoundedRect(ctx, 395, 404, 290, 22, 10);
  ctx.fill();

  // Dynamic Rainfall Water Streams behind protagonist
  const streamCol = coldMix > 0.35 ? `rgba(125, 211, 252, ${0.35 + 0.35 * coldMix})` : 'rgba(253, 230, 178, 0.32)';
  ctx.strokeStyle = streamCol;
  ctx.lineWidth = 2.6;
  ctx.setLineDash([24, 26]);
  for (let s = 0; s < 14; s++) {
    const sx = 412 + s * 19.5 + Math.sin(s) * 2;
    ctx.lineDashOffset = -(time * (620 + (s % 4) * 90) + s * 17);
    ctx.beginPath();
    ctx.moveTo(sx, 428);
    ctx.lineTo(sx + (s - 6.5) * 8, 1680);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.restore();
}

/**
 * Room 4: Study Desk with Task Lamp Cone & Optional Rose Scent Diffuser (Habits 3 & 4).
 */
export function drawStudyDeskBg(ctx, { time = 0, deskY = 1350 } = {}) {
  ctx.save();
  const bg = ctx.createRadialGradient(540, 880, 80, 540, 960, 1200);
  bg.addColorStop(0, '#261e18');
  bg.addColorStop(0.6, '#17120f');
  bg.addColorStop(1, '#0e0b09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle study wall shelving
  ctx.fillStyle = 'rgba(255, 226, 185, 0.05)';
  drawRoundedRect(ctx, 110, 540, 320, 14, 5);
  ctx.fill();
  drawRoundedRect(ctx, 660, 540, 310, 14, 5);
  ctx.fill();

  drawDustMotes(ctx, time, 28, { x: 160, y: 480, w: 760, h: 860 });
  ctx.restore();
}

export function drawStudyDeskForeground(ctx, { deskY = 1350, showRoseDiffuser = false, time = 0 } = {}) {
  ctx.save();
  // Walnut desktop surface
  const dGrad = ctx.createLinearGradient(0, deskY, 0, 1920);
  dGrad.addColorStop(0, '#4a2b1c');
  dGrad.addColorStop(0.12, '#2d180f');
  dGrad.addColorStop(1, '#120a06');
  ctx.fillStyle = dGrad;
  ctx.fillRect(0, deskY, 1080, 1920 - deskY);

  ctx.fillStyle = '#6e422c';
  ctx.fillRect(0, deskY, 1080, 6);

  // Sleek brass task lamp on far-left edge casting warm cone
  ctx.strokeStyle = '#d4a34b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(78, deskY);
  ctx.lineTo(78, deskY - 300);
  ctx.lineTo(165, deskY - 348);
  ctx.stroke();
  ctx.fillStyle = '#2d4a3e';
  ctx.beginPath();
  ctx.arc(174, deskY - 340, 34, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();

  // Open notebook & warm coffee mug on desk
  ctx.fillStyle = '#f6ebd8';
  drawRoundedRect(ctx, 370, deskY - 16, 260, 18, 5);
  ctx.fill();

  if (showRoseDiffuser) {
    // Ceramic Rose Essential-Oil Diffuser + Pink-Gold Aromatic Curls!
    const dx = 775;
    const dy = deskY;

    // Soft rose sprig beside diffuser
    ctx.strokeStyle = '#4d7c5b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(dx + 68, dy - 4);
    ctx.quadraticCurveTo(dx + 84, dy - 46, dx + 92, dy - 78);
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(dx + 93, dy - 82, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.arc(dx + 91, dy - 84, 8, 0, Math.PI * 2);
    ctx.fill();

    // Matte cream ceramic diffuser body
    const diffGrad = ctx.createLinearGradient(dx - 46, dy - 120, dx + 46, dy);
    diffGrad.addColorStop(0, '#f5ebe0');
    diffGrad.addColorStop(1, '#d5bdaf');
    ctx.fillStyle = diffGrad;
    ctx.beginPath();
    ctx.moveTo(dx - 46, dy);
    ctx.bezierCurveTo(dx - 52, dy - 72, dx - 22, dy - 115, dx - 14, dy - 128);
    ctx.lineTo(dx + 14, dy - 128);
    ctx.bezierCurveTo(dx + 22, dy - 115, dx + 52, dy - 72, dx + 46, dy);
    ctx.closePath();
    ctx.fill();

    // Warm rose-gold LED ring on diffuser
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(dx - 45, dy - 38);
    ctx.lineTo(dx + 45, dy - 38);
    ctx.stroke();

    // Rising Pink-Gold Scent Curls drifting toward protagonist's nose!
    drawRoseScentCurls(ctx, dx, dy - 134, 555, dy - 375, time);
  }

  ctx.restore();
}

export function drawRoseScentCurls(ctx, startX, startY, endX, endY, time, intensity = 1) {
  ctx.save();
  for (let c = 0; c < 3; c++) {
    const wave = Math.sin(time * 2.2 + c * 1.4) * 32;
    const grad = ctx.createLinearGradient(startX, startY, endX, endY);
    grad.addColorStop(0, hexToRgba('#f472b6', 0.72 * intensity));
    grad.addColorStop(0.55, hexToRgba('#f6c453', 0.65 * intensity));
    grad.addColorStop(1, 'rgba(246, 196, 83, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 5 - c;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX + (c - 1) * 8, startY);
    ctx.bezierCurveTo(
      lerp(startX, endX, 0.3) + wave,
      lerp(startY, endY, 0.35) - 45,
      lerp(startX, endX, 0.7) - wave,
      lerp(startY, endY, 0.75) + 25,
      endX,
      endY + c * 10
    );
    ctx.stroke();

    // Drifting glowing pink-gold scent particles along curl
    for (let p = 0; p < 4; p++) {
      const u = ((time * 0.48 + p * 0.25 + c * 0.11) % 1);
      const px = lerp(startX, endX, u) + Math.sin(u * Math.PI * 2 + time * 2 + c) * 22;
      const py = lerp(startY, endY, u) - Math.sin(u * Math.PI) * 28;
      ctx.fillStyle = hexToRgba(p % 2 === 0 ? '#fbcfe8' : '#fde047', (1 - u) * 0.85 * intensity);
      ctx.beginPath();
      ctx.arc(px, py, 5.5 - u * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Crisp Editorial Citation / Study Card Badge with easeOutBack entrance.
 */
export function drawStudyCard(ctx, { x = 540, y = 1610, w = 880, h = 195, title, stat, citation, accent = '#f6c453', progress = 1 }) {
  const pop = easeOutBack(clamp(progress, 0, 1), 1.25);
  if (pop <= 0.02) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(20, 16, 14, 0.94)';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Left vertical accent bar
  ctx.fillStyle = accent;
  drawRoundedRect(ctx, -w / 2 + 24, -h / 2 + 26, 10, h - 52, 5);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.font = `800 22px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(title, -w / 2 + 54, -h / 2 + 50, w - 90);

  ctx.fillStyle = '#fdf8ef';
  ctx.font = `900 38px 'Inter', sans-serif`;
  ctx.fillText(stat, -w / 2 + 54, 8, w - 90);

  ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
  ctx.font = `600 20px 'Inter', sans-serif`;
  ctx.fillText(citation, -w / 2 + 54, h / 2 - 32, w - 90);

  ctx.restore();
}

/**
 * Circular Countdown / Count-Up Ring Timer Widget (for 30s Cold Shower, 3:00 No Phone, 30s Plank).
 */
export function drawCircularTimer(ctx, { x, y, radius = 84, progress = 0.5, labelTop = 'TIMER', valueText = '0:30', color = '#f6c453' }) {
  ctx.save();
  ctx.translate(x, y);

  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(18, 15, 13, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
  ctx.fill();
  resetShadow(ctx);

  // Track ring
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.stroke();

  // Active progress arc
  ctx.strokeStyle = color;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, -Math.PI / 2, -Math.PI / 2 + clamp(progress, 0, 1) * Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.font = `800 15px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(labelTop, 0, -18);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 34px 'JetBrains Mono', monospace`;
  ctx.fillText(valueText, 0, 20);

  ctx.restore();
}
