// 10-Beat High-Density 2.5D Documentary Motion Graphics Timeline (1080x1920, 30fps)
// Features full-world camera choreography (backgrounds + character + props move together),
// dramatic 2.0x-2.35x zoom-ins straight into the protagonist's translucent anatomical brain,
// subtle handheld documentary drift, whip-pans, and 8-pip top-right habit tracker.

import {
  clamp,
  lerp,
  easeInOutCubic,
  smoothRange,
  popRange,
  hexToRgba,
  drawRoundedRect,
  resetShadow,
} from './math.js';
import { drawAnatomicalBrain } from './brain.js';
import { drawProtagonist, drawProtagonistPlank } from './character.js';
import {
  drawHabitTrackerHUD,
  drawLivingRoom,
  drawBathroomVanity,
  drawBathroomCounterForeground,
  drawShowerStall,
  drawStudyDeskBg,
  drawStudyDeskForeground,
  drawRoseScentCurls,
  drawStudyCard,
  drawCircularTimer,
  drawDustMotes,
} from './apartments.js';

// Exact Beat Start/End Boundaries synced 1:1 with audio/voiceover.mp3 & captions.json
const T = {
  B1_END: 20.75,   // Intro + Juggling Neuroplasticity Study
  H1_END: 38.60,   // Habit 1: Non-Dominant Toothbrush
  H2_END: 54.75,   // Habit 2: 30s Cold Shower
  H3_END: 69.20,   // Habit 3: Intentional Yawn
  H4_END: 86.25,   // Habit 4: Exact Same Work Scent (Rose)
  H5_END: 102.70,  // Habit 5: 3 Mins Without Phone (12/18 Electric Shock study)
  H6_END: 117.55,  // Habit 6: 30s Plank Before Hard Task
  H7_END: 127.20,  // Habit 7: Cold Water Face Splash (Diving Reflex)
  H8_END: 142.80,  // Habit 8: Mirror Gratitude Out Loud
};

export function renderTimelineScene(ctx, t) {
  ctx.save();

  if (t < T.B1_END) {
    renderBeat1_IntroJuggling(ctx, t);
  } else if (t < T.H1_END) {
    whipCut(ctx, t, T.B1_END, (c) => renderBeat1_IntroJuggling(c, T.B1_END - 0.02), (c) => renderBeat2_Toothbrush(c, t), 'horizontal');
  } else if (t < T.H2_END) {
    whipCut(ctx, t, T.H1_END, (c) => renderBeat2_Toothbrush(c, T.H1_END - 0.02), (c) => renderBeat3_ColdShower(c, t), 'horizontal');
  } else if (t < T.H3_END) {
    whipCut(ctx, t, T.H2_END, (c) => renderBeat3_ColdShower(c, T.H2_END - 0.02), (c) => renderBeat4_Yawn(c, t), 'zoom');
  } else if (t < T.H4_END) {
    whipCut(ctx, t, T.H3_END, (c) => renderBeat4_Yawn(c, T.H3_END - 0.02), (c) => renderBeat5_RoseScent(c, t), 'horizontal');
  } else if (t < T.H5_END) {
    whipCut(ctx, t, T.H4_END, (c) => renderBeat5_RoseScent(c, T.H4_END - 0.02), (c) => renderBeat6_NoPhone(c, t), 'horizontal');
  } else if (t < T.H6_END) {
    whipCut(ctx, t, T.H5_END, (c) => renderBeat6_NoPhone(c, T.H5_END - 0.02), (c) => renderBeat7_Plank(c, t), 'vertical');
  } else if (t < T.H7_END) {
    whipCut(ctx, t, T.H6_END, (c) => renderBeat7_Plank(c, T.H6_END - 0.02), (c) => renderBeat8_ColdSplash(c, t), 'zoom');
  } else if (t < T.H8_END) {
    whipCut(ctx, t, T.H7_END, (c) => renderBeat8_ColdSplash(c, T.H7_END - 0.02), (c) => renderBeat9_MirrorGratitude(c, t), 'horizontal');
  } else {
    whipCut(ctx, t, T.H8_END, (c) => renderBeat9_MirrorGratitude(c, T.H8_END - 0.02), (c) => renderBeat10_TakeawayOutro(c, t), 'zoom');
  }

  // Subtle warm documentary edge vignette
  const vig = ctx.createRadialGradient(540, 960, 480, 540, 960, 1220);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.76, 'rgba(10,7,5,0.2)');
  vig.addColorStop(1, 'rgba(8,6,4,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1080, 1920);

  // Top-right 8-Pip Habit Tracker HUD during Habits 1-8
  const habitIdx = getActiveHabitNumber(t);
  if (habitIdx > 0) {
    const starts = [0, T.B1_END, T.H1_END, T.H2_END, T.H3_END, T.H4_END, T.H5_END, T.H6_END, T.H7_END];
    drawHabitTrackerHUD(ctx, habitIdx, t - starts[habitIdx]);
  }

  ctx.restore();
}

function getActiveHabitNumber(t) {
  if (t < T.B1_END || t >= T.H8_END) return 0;
  if (t < T.H1_END) return 1;
  if (t < T.H2_END) return 2;
  if (t < T.H3_END) return 3;
  if (t < T.H4_END) return 4;
  if (t < T.H5_END) return 5;
  if (t < T.H6_END) return 6;
  if (t < T.H7_END) return 7;
  return 8;
}

function whipCut(ctx, t, cutT, drawA, drawB, mode = 'horizontal') {
  const dur = 0.24;
  const dt = t - cutT;
  if (dt >= dur) {
    drawB(ctx);
    return;
  }
  const p = easeInOutCubic(clamp(dt / dur, 0, 1));
  if (mode === 'zoom') {
    if (p < 0.5) {
      const s = lerp(1, 1.15, p * 2);
      ctx.save();
      ctx.translate(540, 960);
      ctx.scale(s, s);
      ctx.translate(-540, -960);
      drawA(ctx);
      ctx.restore();
    } else {
      const s = lerp(0.88, 1, (p - 0.5) * 2);
      ctx.save();
      ctx.translate(540, 960);
      ctx.scale(s, s);
      ctx.translate(-540, -960);
      drawB(ctx);
      ctx.restore();
    }
    ctx.fillStyle = `rgba(21, 17, 14, ${Math.sin(p * Math.PI) * 0.28})`;
    ctx.fillRect(0, 0, 1080, 1920);
    return;
  }
  const dx = mode === 'horizontal' ? -1080 * p : 0;
  const dy = mode === 'vertical' ? -1920 * p : 0;
  ctx.save();
  ctx.translate(dx, dy);
  drawA(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(mode === 'horizontal' ? dx + 1080 : 0, mode === 'vertical' ? dy + 1920 : 0);
  drawB(ctx);
  ctx.restore();
}

/**
 * Full-world camera transform with automatic edge-clamping (never exposes empty black borders)
 * plus subtle organic handheld documentary breathing drift.
 */
function applyWorldCamera(ctx, time, scale, focusX = 540, focusY = 980, viewY = 980, driftAmp = 1.0) {
  const s = Math.max(1.03, scale);
  const driftX = Math.sin(time * 0.85) * 10 * driftAmp;
  const driftY = Math.cos(time * 0.65) * 8 * driftAmp;

  const minFX = 540 / s;
  const maxFX = 1080 - 540 / s;
  const fx = clamp(focusX + driftX, Math.min(minFX, 540), Math.max(maxFX, 540));

  const minFY = viewY / s;
  const maxFY = 1920 - (1920 - viewY) / s;
  const fy = clamp(focusY + driftY, Math.min(minFY, viewY), Math.max(maxFY, viewY));

  ctx.fillStyle = '#15110e';
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.translate(540, viewY);
  ctx.scale(s, s);
  ctx.translate(-fx, -fy);
}

// ============================================================================
// BEAT 1 (0.00s - 20.75s): Intro & Juggling Neuroplasticity Study
// Sub-beat 1A (0..12.0s): Dynamic push-in & arc pan on living room juggling
// Sub-beat 1B (12.0..18.2s): Dramatic 2.35x ZOOM INTO HER BRAIN as hMT/V5 swells & glows gold!
// Sub-beat 1C (18.2..20.75s): Pull back out as balls are caught & hMT/V5 shrinks back
// ============================================================================
function renderBeat1_IntroJuggling(ctx, t) {
  const stoppedJuggling = t >= 18.25;
  const introPush = smoothRange(0.2, 11.5, t);
  const brainZoomIn = smoothRange(11.8, 13.3, t);
  const brainPullOut = smoothRange(18.2, 20.1, t);
  const brainFocus = brainZoomIn * (1 - brainPullOut);

  const camScale = lerp(lerp(1.04, 1.28, introPush), 2.35, brainFocus);
  const camFocusX = 540 + Math.sin(t * 0.9) * 28 * (1 - brainFocus);
  const camFocusY = lerp(lerp(1220, 1160, introPush), 1090, brainFocus);

  const growUp = smoothRange(13.0, 16.8, t);
  const shrinkBack = smoothRange(18.4, 20.1, t);
  const v5Swelling = clamp(growUp * (1 - shrinkBack), 0, 1);
  const v5Glow = clamp(0.32 + 0.68 * v5Swelling, 0.28, 1);
  const xrayAlpha = clamp(brainFocus * 0.96, 0, 1);

  ctx.save();
  applyWorldCamera(ctx, t, camScale, camFocusX, camFocusY, 980, 1.0);

  drawLivingRoom(ctx, { time: t, camX: (camFocusX - 540) * 0.5, camY: (camFocusY - 1080) * 0.4, floorY: 1745 });

  // Compute smooth 3-ball cascade juggling arcs & active hand catches!
  const jSpeed = 3.2;
  const stopCatchBlend = smoothRange(18.05, 18.85, t);

  const lCatchX = 415 + Math.cos(t * jSpeed * Math.PI) * 34 * (1 - stopCatchBlend);
  const lCatchY = 1340 + Math.sin(t * jSpeed * Math.PI) * 26 * (1 - stopCatchBlend);
  const rCatchX = 665 + Math.cos(t * jSpeed * Math.PI + Math.PI) * 34 * (1 - stopCatchBlend);
  const rCatchY = 1340 + Math.sin(t * jSpeed * Math.PI + Math.PI) * 26 * (1 - stopCatchBlend);

  drawProtagonist(ctx, {
    x: 540,
    y: 1465,
    scale: 1.0,
    time: t,
    showLegs: true,
    facing: 1,
    expression: stoppedJuggling ? 'calm' : 'warm',
    lookY: stoppedJuggling ? 0 : -0.55,
    rightHandTarget: { x: lCatchX, y: lerp(lCatchY, 1375, stopCatchBlend) },
    leftHandTarget: { x: rCatchX, y: lerp(rCatchY, 1375, stopCatchBlend) },
    xrayAlpha,
    brainOpts: {
      overallGlow: 0.55 + 0.45 * v5Swelling,
      v5Glow,
      v5Swelling,
      motorGlow: 0.5 * v5Swelling,
      networkAlpha: 0.65 * v5Swelling,
    },
  });

  // 3 Glowing Amber Juggling Balls along figure-8 cascade parabola!
  ctx.save();
  for (let b = 0; b < 3; b++) {
    const phase = ((t * 0.88 + b / 3) % 1);
    const arcX = lerp(415, 665, 0.5 + 0.5 * Math.sin(phase * Math.PI * 2));
    const arcHeight = Math.abs(Math.sin(phase * Math.PI * 2));
    const arcY = 1290 - arcHeight * 275;

    const restX = b === 0 ? 418 : b === 1 ? 652 : 676;
    const restY = b === 2 ? 1312 : 1325;
    const bx = lerp(arcX, restX, stopCatchBlend);
    const by = lerp(arcY, restY, stopCatchBlend);

    if (stopCatchBlend < 0.7) {
      ctx.strokeStyle = hexToRgba('#f6c453', 0.25 * (1 - stopCatchBlend));
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(540, 1250, 145, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const bg = ctx.createRadialGradient(bx - 5, by - 6, 2, bx, by, 26);
    bg.addColorStop(0, '#fffbeb');
    bg.addColorStop(0.45, '#f6c453');
    bg.addColorStop(1, '#d97706');
    ctx.shadowColor = 'rgba(246, 196, 83, 0.65)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, 21, 0, Math.PI * 2);
    ctx.fill();
    resetShadow(ctx);
  }
  ctx.restore();

  ctx.restore(); // end world camera

  // Sub-beat 1A Hook Badge (0..6.2s)
  if (t < 6.4) {
    const hookPop = popRange(0.2, 0.75, t) * (1 - smoothRange(5.8, 6.4, t));
    drawStudyCard(ctx, {
      x: 540,
      y: 525,
      w: 820,
      h: 165,
      title: 'NEUROPLASTICITY · < 60 SECONDS',
      stat: '8 Habits That Rewire Your Brain',
      citation: 'Your brain reshapes itself around what you repeat',
      progress: hookPop,
    });
  }

  // Sub-beat 1B/1C Callout Pill during Brain Zoom
  if (brainFocus > 0.35) {
    const statusLabel =
      t >= 18.55
        ? 'STOPPED JUGGLING → SHRANK RIGHT BACK'
        : '3-MONTH JUGGLING · hMT/V5 GREW (+GRAY MATTER)';
    drawStudyCard(ctx, {
      x: 540,
      y: 1615,
      w: 880,
      h: 175,
      title: 'hMT / V5 MOTION AREA',
      stat: statusLabel,
      citation: 'Draganski et al. (2004, Nature) · Neuroplasticity MRI Scan',
      progress: clamp((brainFocus - 0.35) / 0.4, 0, 1),
    });
  }
}

// ============================================================================
// BEAT 2 (20.75s - 38.60s): Habit 1 — Brush Teeth With Non-Dominant Hand
// 2A (20.75..26.3s): Bathroom mirror push-in, switches toothbrush to LEFT hand
// 2B (26.3..30.6s): 2.25x ZOOM INTO HER BRAIN ("autopilot off · full focus")
// 2C (30.6..38.6s): Pull back + Split study card (Denson et al., 2011)
// ============================================================================
function renderBeat2_Toothbrush(ctx, t) {
  const localT = t - T.B1_END;
  const pushA = smoothRange(0.2, 5.2, localT);
  const brainZoom = smoothRange(5.2, 6.3, localT) * (1 - smoothRange(9.5, 10.4, localT));
  const sub2C = t >= 30.6;

  const camScale = sub2C ? 1.05 : lerp(lerp(1.08, 1.32, pushA), 2.25, brainZoom);
  const camFocusY = sub2C ? 1120 : lerp(lerp(1120, 1050, pushA), 990, brainZoom);

  ctx.save();
  applyWorldCamera(ctx, t, camScale, 540, camFocusY, 980, 1.0);

  drawBathroomVanity(ctx, { time: t, vanityY: 1420 });

  const switchP = smoothRange(0.3, 1.3, localT);
  const wobbleX = Math.sin(t * 11.5) * 18 + Math.sin(t * 19.3) * 7;
  const wobbleY = Math.cos(t * 14.2) * 8;
  const leftBrushX = lerp(660, 565 + wobbleX, switchP);
  const leftBrushY = lerp(1340, 1022 + wobbleY, switchP);

  drawProtagonist(ctx, {
    x: 540,
    y: 1390,
    scale: 1.08,
    time: t,
    facing: -1,
    expression: 'brush',
    headTiltAdd: Math.sin(t * 4.5) * 0.04,
    leftHandTarget: { x: leftBrushX, y: leftBrushY },
    leftHandProp: 'toothbrush',
    rightHandTarget: { x: 420, y: 1375 },
    xrayAlpha: clamp(brainZoom * 0.94, 0, 1),
    brainOpts: {
      prefrontalGlow: 1.0,
      motorGlow: 0.95,
      networkAlpha: 0.85,
      overallGlow: 0.9,
    },
  });

  drawBathroomCounterForeground(ctx, 1420, false, t);
  ctx.restore();

  if (!sub2C && brainZoom < 0.35) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1645,
      w: 840,
      h: 165,
      title: 'HABIT 1 · NON-DOMINANT HAND',
      stat: 'Switches Off Brain Autopilot',
      citation: 'Deliberate wobbly strokes demand active motor + prefrontal control',
      progress: popRange(0.4, 1.0, localT),
    });
  }

  if (brainZoom >= 0.35 && !sub2C) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1625,
      w: 860,
      h: 170,
      title: 'AUTOPILOT OFF · FULL FOCUS',
      stat: 'Prefrontal + Motor Cortex Engaged',
      citation: 'Non-dominant practice builds cognitive control',
      progress: clamp((brainZoom - 0.35) / 0.4, 0, 1),
    });
  }

  if (sub2C) {
    const p = popRange(30.6, 31.2, t, 1.25);
    drawSelfControlSplitCard(ctx, 540, 680, p, t);
    drawStudyCard(ctx, {
      x: 540,
      y: 1650,
      w: 880,
      h: 185,
      title: '2-WEEK WEAKER-HAND TRIAL',
      stat: 'Snapped Back Less When Provoked',
      citation: 'Denson et al. (2011) · Self-Control & Aggression Study',
      progress: p,
    });
  }
}

function drawSelfControlSplitCard(ctx, cx, cy, pop, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(18, 28, 24, 0.95)';
  drawRoundedRect(ctx, -445, -185, 425, 360, 26);
  ctx.fill();
  resetShadow(ctx);
  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#6ee7b7';
  ctx.font = `800 22px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('WEAKER-HAND GROUP', -232, -130);

  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const wx = -390 + u * 316;
    const wy = -10 + Math.sin(u * Math.PI * 3 - time * 3.5) * 32;
    if (i === 0) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.stroke();

  ctx.fillStyle = '#ecfdf5';
  ctx.font = `800 26px 'Inter', sans-serif`;
  ctx.fillText('CALM BREATH ✓', -232, 118);

  ctx.fillStyle = 'rgba(32, 18, 18, 0.95)';
  drawRoundedRect(ctx, 20, -185, 425, 360, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#fca5a5';
  ctx.font = `800 22px 'Inter', sans-serif`;
  ctx.fillText('PROVOKED IMPULSE', 232, -130);

  ctx.save();
  ctx.translate(232, -12);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  const spikes = 12;
  for (let s = 0; s < spikes * 2; s++) {
    const a = (s / (spikes * 2)) * Math.PI * 2;
    const r = s % 2 === 0 ? 78 : 48;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (s === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fecaca';
  ctx.font = `900 34px 'JetBrains Mono', monospace`;
  ctx.fillText('#@!*', 0, 10);

  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-76, 68);
  ctx.lineTo(76, -68);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#fde68a';
  ctx.font = `800 26px 'Inter', sans-serif`;
  ctx.fillText('LESS SNAPPING BACK', 232, 118);

  ctx.restore();
}

// ============================================================================
// BEAT 3 (38.60s - 54.75s): Habit 2 — 30 Seconds of Cold Shower Water
// 3A (38.6..43.0s): Tiled shower stall push-in as warm mist turns icy blue
// 3B (43.0..48.2s): 2.15x ZOOM INTO BRAIN Locus Coeruleus Noradrenaline Surge!
// 3C (48.2..54.75s): Pull back slightly + Noradrenaline meter + "-29% SICK DAYS"
// ============================================================================
function renderBeat3_ColdShower(ctx, t) {
  const localT = t - T.H1_END;
  const coldMix = smoothRange(0.8, 2.3, localT);
  const pushIn = smoothRange(0.2, 4.2, localT);
  const brainZoom = smoothRange(4.2, 5.4, localT) * (1 - smoothRange(9.2, 10.2, localT));
  const showTrial = t >= 48.1;

  const camScale = showTrial ? 1.25 : lerp(lerp(1.06, 1.32, pushIn), 2.15, brainZoom);
  const camFocusY = showTrial ? 1090 : lerp(lerp(1160, 1080, pushIn), 1055, brainZoom);

  ctx.save();
  applyWorldCamera(ctx, t, camScale, 540, camFocusY, 980, 1.0 + coldMix * 0.4);

  drawShowerStall(ctx, { time: t, coldMix });

  const armLift = coldMix * 75;
  drawProtagonist(ctx, {
    x: 540,
    y: 1470,
    scale: 1.1,
    time: t,
    facing: 0,
    expression: coldMix > 0.45 ? 'gasp' : 'calm',
    shiver: coldMix * (1 - smoothRange(8.0, 12.0, localT)),
    leftHandTarget: { x: 660, y: 1290 - armLift },
    rightHandTarget: { x: 420, y: 1290 - armLift },
    xrayAlpha: clamp(brainZoom * 0.92, 0, 1),
    brainOpts: {
      noradrenaline: 1.0,
      prefrontalGlow: 0.85,
      overallGlow: 0.95,
    },
    rimColor: '#67e8f9',
    rimAlpha: 0.85,
  });

  ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
  ctx.fillRect(80, 1340, 920, 580);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80, 1340);
  ctx.lineTo(1000, 1340);
  ctx.stroke();

  ctx.restore();

  const secLeft = Math.max(0, Math.ceil(30 * (1 - clamp(localT / 14, 0, 1))));
  drawCircularTimer(ctx, {
    x: 190,
    y: 535,
    radius: 76,
    progress: clamp(localT / 14, 0.15, 1),
    labelTop: coldMix > 0.4 ? 'COLD BLAST' : 'WARM → COLD',
    valueText: `0:${String(secLeft).padStart(2, '0')}`,
    color: coldMix > 0.4 ? '#38bdf8' : '#f6c453',
  });

  if (t >= 43.0) {
    const surge = smoothRange(43.0, 45.6, t);
    ctx.save();
    const mx = 895;
    const my = 720;
    ctx.fillStyle = 'rgba(18, 22, 30, 0.92)';
    drawRoundedRect(ctx, mx - 92, my - 230, 184, 460, 24);
    ctx.fill();
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    drawRoundedRect(ctx, mx - 34, my - 155, 68, 295, 16);
    ctx.fill();

    const barH = 295 * surge;
    const bg = ctx.createLinearGradient(0, my + 140 - barH, 0, my + 140);
    bg.addColorStop(0, '#fffbeb');
    bg.addColorStop(0.35, '#f6c453');
    bg.addColorStop(1, '#d97706');
    ctx.shadowColor = '#f6c453';
    ctx.shadowBlur = 18;
    ctx.fillStyle = bg;
    drawRoundedRect(ctx, mx - 34, my + 140 - barH, 68, Math.max(16, barH), 16);
    ctx.fill();
    resetShadow(ctx);

    ctx.fillStyle = '#f6c453';
    ctx.font = `900 15px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('NORADRENALINE', mx, my - 185);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 22px 'Inter', sans-serif`;
    ctx.fillText('ALERT!', mx, my + 188);
    ctx.restore();
  }

  if (showTrial) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1630,
      w: 890,
      h: 195,
      title: 'DUTCH RANDOMIZED TRIAL (3,018 ADULTS)',
      stat: '-29% Fewer Sick Days Called In',
      citation: 'Buijze et al. (2016) · 30–90s daily cold shower finish',
      accent: '#38bdf8',
      progress: popRange(48.1, 48.7, t),
    });
  }
}

// ============================================================================
// BEAT 4 (54.75s - 69.20s): Habit 3 — Yawn On Purpose
// 4A (54.75..58.6s): Push-in on study desk taking a deep intentional yawn
// 4B (58.6..63.6s): 2.25x ZOOM INTO HER BRAIN as cool-blue airflow sweeps cortex!
// 4C (63.6..69.2s): Pull back + Winter Snowflake/Thermometer badge "THEORY (Tucson, 160 people)"
// ============================================================================
function renderBeat4_Yawn(ctx, t) {
  const localT = t - T.H2_END;
  const isYawning = t < 62.6;
  const showBrainRefresh = t >= 58.6;
  const showWinterTheory = t >= 63.6;

  const pushA = smoothRange(0.2, 3.8, localT);
  const brainZoom = smoothRange(58.6, 59.7, t) * (1 - smoothRange(63.4, 64.4, t));
  const camScale = showWinterTheory ? 1.12 : lerp(lerp(1.06, 1.38, pushA), 2.25, brainZoom);
  const camFocusY = showWinterTheory ? 1080 : lerp(lerp(1140, 1045, pushA), 1015, brainZoom);

  ctx.save();
  applyWorldCamera(ctx, t, camScale, 540, camFocusY, 980, 1.0);

  drawStudyDeskBg(ctx, { time: t, deskY: 1380 });

  const yawnWave = isYawning ? smoothRange(0.7, 2.0, localT) * (1 - smoothRange(7.0, 7.8, localT)) : 0;

  const anchors = drawProtagonist(ctx, {
    x: 540,
    y: 1405,
    scale: 1.04,
    time: t,
    facing: 1,
    expression: yawnWave > 0.35 ? 'yawn' : 'warm',
    headTiltAdd: -0.08 * yawnWave,
    leftHandTarget: yawnWave > 0.3
      ? { x: 685, y: 1125 - yawnWave * 35 }
      : { x: 655, y: 1340 },
    rightHandTarget: yawnWave > 0.3
      ? { x: 405, y: 1140 - yawnWave * 35 }
      : { x: 445, y: 1340 },
    xrayAlpha: clamp(brainZoom * 0.94, 0, 1),
    brainOpts: {
      coolingFlow: 0.95,
      prefrontalGlow: 0.8,
      networkAlpha: 0.72,
      overallGlow: 0.9,
    },
  });

  if (t >= 56.2 && t < 66.5) {
    const airAlpha = clamp(smoothRange(56.2, 57.2, t) * (1 - smoothRange(65.5, 66.8, t)), 0.35, 1);
    ctx.save();
    for (let a = 0; a < 3; a++) {
      const ay = anchors.mouthY - 12 + a * 12;
      const grad = ctx.createLinearGradient(780, ay - 25, anchors.mouthX + 12, ay);
      grad.addColorStop(0, 'rgba(103, 232, 249, 0)');
      grad.addColorStop(0.5, hexToRgba('#67e8f9', 0.72 * airAlpha));
      grad.addColorStop(1, hexToRgba('#bae6fd', 0.9 * airAlpha));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4.2 - a * 0.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(780, ay - 28 + Math.sin(t * 3 + a) * 16);
      ctx.quadraticCurveTo(665, ay + Math.cos(t * 3.5 + a) * 18, anchors.mouthX + 14, ay);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawStudyDeskForeground(ctx, { deskY: 1385, showRoseDiffuser: false, time: t });
  ctx.restore();

  if (showBrainRefresh && !showWinterTheory) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1620,
      w: 860,
      h: 170,
      title: 'COOL AIR + FRESH BLOOD',
      stat: 'Thermoregulatory Wake-Up Hypothesis',
      citation: 'Deep yawn draws cool air & boosts carotid blood flow',
      accent: '#67e8f9',
      progress: clamp((brainZoom - 0.3) / 0.4, 0, 1),
    });
  }

  if (showWinterTheory) {
    const p = popRange(63.6, 64.25, t, 1.22);
    drawWinterTheoryBadge(ctx, 540, 1615, p);
  }
}

function drawWinterTheoryBadge(ctx, x, y, pop) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);

  const w = 900;
  const h = 205;
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(17, 23, 31, 0.95)';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  const ix = -w / 2 + 88;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.beginPath();
  ctx.arc(ix, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(ix - 14, -6);
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * 26, Math.sin(ang) * 26);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(ix + 24, 4);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -6, -32, 12, 42, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, 14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-3, -12, 6, 24);
  ctx.restore();

  ctx.fillStyle = '#67e8f9';
  ctx.font = `800 21px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('THEORY · WINTER YAWN STUDY (Tucson, 160 people)', -w / 2 + 166, -44, w - 195);

  ctx.fillStyle = '#f8fafc';
  ctx.font = `900 34px 'Inter', sans-serif`;
  ctx.fillText('More Yawning in Winter — Brain Cooling Still a Theory', -w / 2 + 166, 10, w - 195);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 20px 'Inter', sans-serif`;
  ctx.fillText('Gallup & Eldakar (2011) · Ambient temperature field study', -w / 2 + 166, 58, w - 195);

  ctx.restore();
}

// ============================================================================
// BEAT 5 (69.20s - 86.25s): Habit 4 — Exact Same Scent Every Time You Work
// 5A (69.2..74.1s): Pan from rose diffuser across desk to protagonist
// 5B (74.1..80.2s): 2.3x MACRO ZOOM INTO HER BRAIN (Olfactory -> Hippocampus)
// 5C (80.2..86.25s): Nighttime bedroom push-in — sleeping peacefully as scent sparks recall
// ============================================================================
function renderBeat5_RoseScent(ctx, t) {
  const localT = t - T.H3_END;
  const isSleepScene = t >= 80.2;

  if (!isSleepScene) {
    const panP = smoothRange(0.2, 4.6, localT);
    const brainZoom = smoothRange(74.1, 75.2, t);
    const camScale = lerp(lerp(1.12, 1.32, panP), 2.30, brainZoom);
    const camFocusX = lerp(lerp(635, 495, panP), 470, brainZoom);
    const camFocusY = lerp(lerp(1190, 1080, panP), 1015, brainZoom);

    ctx.save();
    applyWorldCamera(ctx, t, camScale, camFocusX, camFocusY, 980, 1.0);

    drawStudyDeskBg(ctx, { time: t, deskY: 1385 });

    drawProtagonist(ctx, {
      x: 470,
      y: 1405,
      scale: 1.04,
      time: t,
      facing: 1,
      expression: 'focus',
      leftHandTarget: { x: 550, y: 1368 },
      rightHandTarget: { x: 395, y: 1368 },
      xrayAlpha: clamp(brainZoom * 0.95, 0, 1),
      brainOpts: {
        hippocampusGlow: 1.0,
        prefrontalGlow: 0.75,
        networkAlpha: 0.8,
        overallGlow: 0.92,
      },
    });

    drawStudyDeskForeground(ctx, { deskY: 1385, showRoseDiffuser: true, time: t });
    ctx.restore();

    if (brainZoom > 0.35) {
      drawStudyCard(ctx, {
        x: 540,
        y: 1625,
        w: 880,
        h: 175,
        title: 'DIRECT WIRE → HIPPOCAMPUS',
        stat: 'Olfactory Bulb Bypasses Thalamus',
        citation: 'Scent signals travel straight into the brain’s memory center',
        accent: '#f472b6',
        progress: clamp((brainZoom - 0.35) / 0.4, 0, 1),
      });
    }
  } else {
    const sleepZoom = smoothRange(80.2, 85.5, t);
    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.06, 1.48, sleepZoom), lerp(520, 440, sleepZoom), lerp(1120, 1080, sleepZoom), 980, 0.7);

    const bg = ctx.createLinearGradient(0, 0, 0, 1920);
    bg.addColorStop(0, '#101322');
    bg.addColorStop(1, '#090b14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    drawDustMotes(ctx, t, 22, { x: 100, y: 400, w: 880, h: 900 }, '#fbcfe8', 0.55);

    ctx.save();
    ctx.fillStyle = '#242232';
    drawRoundedRect(ctx, 90, 1050, 900, 460, 36);
    ctx.fill();
    ctx.fillStyle = '#e2dcd5';
    drawRoundedRect(ctx, 165, 1145, 420, 210, 48);
    ctx.fill();

    drawProtagonist(ctx, {
      x: 385,
      y: 1580,
      scale: 1.02,
      time: t,
      facing: 1,
      expression: 'splash',
      headTiltAdd: -0.22,
      xrayAlpha: 0.92,
      brainOpts: {
        hippocampusGlow: 1.0,
        networkAlpha: 1.0,
        overallGlow: 0.95,
      },
    });

    const duvet = ctx.createLinearGradient(110, 1340, 970, 1740);
    duvet.addColorStop(0, '#46546b');
    duvet.addColorStop(1, '#273040');
    ctx.fillStyle = duvet;
    drawRoundedRect(ctx, 95, 1340, 890, 380, 44);
    ctx.fill();
    ctx.restore();

    drawRoseScentCurls(ctx, 885, 1290, 440, 1180, t, 1.0);
    ctx.restore();

    drawStudyCard(ctx, {
      x: 540,
      y: 1625,
      w: 880,
      h: 175,
      title: 'SLEEP MEMORY REACTIVATION',
      stat: 'Rose Odor Boosted Next-Day Recall',
      citation: 'Rasch et al. (2007, Science) · Hippocampal memory consolidation',
      accent: '#f472b6',
      progress: popRange(80.3, 80.9, t),
    });
  }
}

// ============================================================================
// BEAT 6 (86.25s - 102.70s): Habit 5 — Sit 3 Minutes Without Your Phone
// 6A (86.25..89.8s): Pan following hand placing phone face-down on side table
// 6B (89.8..93.5s): 2.05x ZOOM INTO CALM BRAIN (Prefrontal regulation)
// 6C (93.5..102.7s): Pull back + "12 / 18 MEN" Electric-Shock Button Card (Wilson et al., 2014)
// ============================================================================
function renderBeat6_NoPhone(ctx, t) {
  const localT = t - T.H4_END;
  const placeDown = smoothRange(0.3, 1.7, localT);
  const brainZoom = smoothRange(3.4, 4.6, localT) * (1 - smoothRange(7.0, 7.8, localT));
  const showShockCard = t >= 93.4;

  const camScale = showShockCard ? 1.04 : lerp(lerp(1.06, 1.24, placeDown), 2.05, brainZoom);
  const camFocusX = showShockCard ? 540 : lerp(lerp(590, 510, placeDown), 450, brainZoom);
  const camFocusY = showShockCard ? 1240 : lerp(1220, 1040, brainZoom);

  ctx.save();
  applyWorldCamera(ctx, t, camScale, camFocusX, camFocusY, 980, 0.85);

  drawLivingRoom(ctx, { time: t, floorY: 1680, showArmchair: true });

  const settleBack = smoothRange(2.0, 3.2, localT);
  const handToTableX = lerp(560, 765, placeDown);
  const handFinalX = lerp(handToTableX, 535, settleBack);
  const handFinalY = lerp(lerp(1350, 1464, placeDown), 1410, settleBack);

  drawProtagonist(ctx, {
    x: 450,
    y: 1415,
    scale: 1.0,
    time: t,
    showLegs: true,
    seated: true,
    facing: 1,
    expression: 'calm',
    leftHandTarget: { x: handFinalX, y: handFinalY },
    leftHandProp: settleBack < 0.15 ? 'phone' : null,
    rightHandTarget: { x: 365, y: 1410 },
    xrayAlpha: clamp(brainZoom * 0.92, 0, 1),
    brainOpts: {
      prefrontalGlow: 1.0,
      overallGlow: 0.88,
      networkAlpha: 0.75,
    },
  });

  if (settleBack >= 0.1) {
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, 755, 1462, 68, 12, 4);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  ctx.restore();

  const remSec = Math.max(158, 180 - Math.floor(localT * 2.2));
  const mm = Math.floor(remSec / 60);
  const ss = String(remSec % 60).padStart(2, '0');
  drawCircularTimer(ctx, {
    x: showShockCard ? 205 : 855,
    y: 530,
    radius: 78,
    progress: clamp(0.15 + localT * 0.05, 0, 1),
    labelTop: 'NO PHONE',
    valueText: `${mm}:${ss}`,
    color: '#f6c453',
  });

  if (showShockCard) {
    const p = popRange(93.4, 94.1, t, 1.25);
    drawElectricShockStudyCard(ctx, 540, 825, p, t);
  }
}

function drawElectricShockStudyCard(ctx, cx, cy, pop, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);

  const w = 900;
  const h = 470;
  ctx.shadowColor = 'rgba(0,0,0,0.62)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = 'rgba(18, 20, 28, 0.96)';
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 30);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#f6c453';
  ctx.font = `800 22px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('UNIV. OF VIRGINIA STUDY · WILSON ET AL. (2014, SCIENCE)', -w / 2 + 44, -h / 2 + 52, w - 88);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 54px 'Inter', sans-serif`;
  ctx.fillText('12 / 18 MEN', -w / 2 + 44, -h / 2 + 122);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = `600 22px 'Inter', sans-serif`;
  ctx.fillText('Chose a painful electric shock over', -w / 2 + 44, -h / 2 + 164);
  ctx.fillText('15 minutes alone with their thoughts', -w / 2 + 44, -h / 2 + 194);

  for (let i = 0; i < 18; i++) {
    const col = i % 9;
    const row = Math.floor(i / 9);
    const px = -w / 2 + 64 + col * 46;
    const py = 26 + row * 72;
    const shocked = i < 12;
    ctx.fillStyle = shocked ? '#38bdf8' : 'rgba(148, 163, 184, 0.28)';
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, px - 12, py + 13, 24, 28, 8);
    ctx.fill();
  }

  const zapActive = t >= 98.1 && Math.sin(t * 26) > -0.2;
  const btnX = 245;
  const btnY = 48;
  const press = t >= 97.9 ? Math.abs(Math.sin(t * 6)) * 10 : 0;

  ctx.fillStyle = '#334155';
  drawRoundedRect(ctx, btnX - 105, btnY + 26, 210, 44, 16);
  ctx.fill();

  ctx.fillStyle = zapActive ? '#38bdf8' : '#ef4444';
  ctx.shadowColor = zapActive ? '#38bdf8' : '#ef4444';
  ctx.shadowBlur = zapActive ? 28 : 14;
  drawRoundedRect(ctx, btnX - 78, btnY - 24 + press, 156, 56 - press * 0.4, 22);
  ctx.fill();
  resetShadow(ctx);

  ctx.fillStyle = '#eab28f';
  drawRoundedRect(ctx, btnX - 20, btnY - 120 + press, 40, 102, 20);
  ctx.fill();

  if (t >= 97.9) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(btnX + dir * 75, btnY - 10);
      ctx.lineTo(btnX + dir * 112, btnY - 48);
      ctx.lineTo(btnX + dir * 96, btnY - 56);
      ctx.lineTo(btnX + dir * 138, btnY - 96);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ============================================================================
// BEAT 7 (102.70s - 117.55s): Habit 6 — Hold a 30-Second Plank Before a Hard Task
// 7A (102.7..106.4s): Low-angle tracking pan along the plank
// 7B (106.4..110.0s): 1.95x ZOOM INTO CHEST HEART-PUMP + PREFRONTAL BRAIN X-RAY
// 7C (110.0..117.55s): Pull back + Honest note badge
// ============================================================================
function renderBeat7_Plank(ctx, t) {
  const localT = t - T.H5_END;
  const trackPan = smoothRange(0, 3.6, localT);
  const xrayZoom = smoothRange(3.6, 4.7, localT) * (1 - smoothRange(7.1, 8.0, localT));
  const xrayAmt = smoothRange(3.6, 4.6, localT);
  const showHonestBadge = t >= 109.9;

  const camScale = showHonestBadge ? 1.12 : lerp(lerp(1.06, 1.32, trackPan), 1.95, xrayZoom);
  const camFocusX = showHonestBadge ? 540 : lerp(lerp(420, 620, trackPan), 720, xrayZoom);
  const camFocusY = showHonestBadge ? 1240 : lerp(1280, 1250, xrayZoom);

  ctx.save();
  applyWorldCamera(ctx, t, camScale, camFocusX, camFocusY, 980, 1.0);

  drawLivingRoom(ctx, { time: t, floorY: 1470 });
  drawProtagonistPlank(ctx, {
    cx: 535,
    floorY: 1455,
    scale: 1.06,
    time: t,
    xrayAlpha: xrayAmt,
  });

  ctx.restore();

  const plankSec = Math.min(30, Math.floor(localT * 2.4) + 1);
  drawCircularTimer(ctx, {
    x: 210,
    y: 560,
    radius: 82,
    progress: plankSec / 30,
    labelTop: 'PLANK HOLD',
    valueText: `0:${String(plankSec).padStart(2, '0')}`,
    color: '#f6c453',
  });

  if (xrayAmt > 0.1 && !showHonestBadge) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1650,
      w: 860,
      h: 175,
      title: 'CARDIOVASCULAR AROUSAL',
      stat: 'Heart Pumping → Instant Wake-Up Signal',
      citation: 'Increases cerebral blood flow & catecholamine alertness before hard work',
      accent: '#fb7185',
      progress: xrayAmt,
    });
  }

  if (showHonestBadge) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1645,
      w: 900,
      h: 195,
      title: 'EVIDENCE CHECK · HONEST SCIENCE NOTE',
      stat: '10-Min Exercise Proven (+Focus Lift)',
      citation: 'Chang et al. (2012) · A 30-second plank alone hasn’t been lab-tested yet',
      accent: '#f6c453',
      progress: popRange(109.9, 110.5, t),
    });
  }
}

// ============================================================================
// BEAT 8 (117.55s - 127.20s): Habit 7 — Splash Cold Water on Your Face
// 8A (117.55..121.0s): Punchy zoom-in on bathroom sink splash
// 8B (121.0..127.2s): 1.95x ZOOM INTO BRAINSTEM VAGUS CALM + Diving Reflex BPM HUD
// ============================================================================
function renderBeat8_ColdSplash(ctx, t) {
  const localT = t - T.H6_END;
  const pushA = smoothRange(0, 3.2, localT);
  const brainZoom = smoothRange(3.2, 4.4, localT);
  const showHUD = t >= 120.8;

  const camScale = lerp(lerp(1.08, 1.45, pushA), 1.95, brainZoom);
  const camFocusY = lerp(1120, 1040, clamp(pushA + brainZoom, 0, 1));

  ctx.save();
  applyWorldCamera(ctx, t, camScale, 540, camFocusY, 980, 1.0);

  drawBathroomVanity(ctx, { time: t, vanityY: 1410 });

  const splashCycle = clamp(Math.sin(localT * 2.6) * 0.5 + 0.5, 0, 1);
  const cupY = lerp(1360, 1050, easeInOutCubic(splashCycle));

  const anchors = drawProtagonist(ctx, {
    x: 540,
    y: 1400,
    scale: 1.08,
    time: t,
    facing: 0,
    leanY: 0.65,
    expression: splashCycle > 0.6 ? 'splash' : 'calm',
    leftHandTarget: { x: 590, y: cupY },
    rightHandTarget: { x: 490, y: cupY },
    leftHandProp: 'cupWater',
    rightHandProp: 'cupWater',
    xrayAlpha: clamp(brainZoom * 0.85, 0, 1),
    brainOpts: {
      vagusCalm: 1.0,
      coolingFlow: 0.6,
      overallGlow: 0.85,
    },
    rimColor: '#38bdf8',
    rimAlpha: 0.85,
  });

  if (splashCycle > 0.38) {
    ctx.save();
    const burst = (splashCycle - 0.38) / 0.62;
    for (let d = 0; d < 12; d++) {
      const ang = -Math.PI + (d / 11) * Math.PI;
      const dist = 45 + burst * (95 + (d % 3) * 28);
      const dx = anchors.headX + Math.cos(ang) * dist;
      const dy = anchors.headY + 25 + Math.sin(ang) * dist * 0.75 + burst * burst * 38;
      ctx.fillStyle = d % 2 === 0 ? '#7dd3fc' : '#e0f2fe';
      ctx.beginPath();
      ctx.arc(dx, dy, 6.5 - burst * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBathroomCounterForeground(ctx, 1410, true, t);
  ctx.restore();

  if (showHUD) {
    const dropP = smoothRange(121.0, 124.8, t);
    const bpm = Math.round(lerp(92, 61, dropP));
    const pop = popRange(120.8, 121.35, t, 1.22);

    ctx.save();
    ctx.translate(540, 1610);
    ctx.scale(pop, pop);

    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = 'rgba(14, 22, 32, 0.94)';
    drawRoundedRect(ctx, -430, -145, 860, 290, 28);
    ctx.fill();
    resetShadow(ctx);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = `800 21px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('MAMMALIAN DIVING REFLEX · VAGUS NERVE', -386, -92);

    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const px = -386 + u * 490;
      const freq = lerp(5.5, 2.5, u * dropP);
      const ph = (u * freq - t * 0.9) % 1;
      let spike = 0;
      if (Math.abs(ph - 0.5) < 0.045) spike = -58;
      else if (Math.abs(ph - 0.56) < 0.03) spike = 24;
      const py = 18 + spike;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 82px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(`${bpm}`, 386, 18);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = `800 22px 'Inter', sans-serif`;
    ctx.fillText('BPM ↓ ROCK SOLID', 386, 66);

    ctx.restore();
  }
}

// ============================================================================
// BEAT 9 (127.20s - 142.80s): Habit 8 — Gratitude Out Loud in the Mirror
// Continuous intimate mirror push-in (1.20x -> 1.62x) with golden voice ripples
// ============================================================================
function renderBeat9_MirrorGratitude(ctx, t) {
  const localT = t - T.H7_END;
  const zoom = lerp(1.20, 1.62, smoothRange(0, 14.5, localT));

  ctx.save();
  applyWorldCamera(ctx, t, zoom, 540, 1060, 980, 0.75);

  drawBathroomVanity(ctx, { time: t, vanityY: 1510, closeMirror: true });

  const anchors = drawProtagonist(ctx, {
    x: 540,
    y: 1470,
    scale: 1.15,
    time: t,
    facing: 0,
    expression: t < 139.0 ? 'speak' : 'warm',
    leftHandTarget: { x: 675, y: 1435 },
    rightHandTarget: { x: 405, y: 1435 },
    rimColor: '#f6c453',
    rimAlpha: 0.9,
  });

  ctx.save();
  for (let r = 0; r < 4; r++) {
    const prog = ((t * 0.72 + r * 0.25) % 1);
    const rad = 28 + prog * 195;
    ctx.strokeStyle = hexToRgba('#f6c453', (1 - prog) * 0.62);
    ctx.lineWidth = 3.2 - prog * 1.8;
    ctx.beginPath();
    ctx.arc(anchors.mouthX, anchors.mouthY, rad, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(anchors.mouthX, anchors.mouthY, rad, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();
  }
  ctx.restore();

  drawBathroomCounterForeground(ctx, 1510, false, t);
  ctx.restore();

  if (t >= 130.7 && t < 136.5) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1625,
      w: 900,
      h: 195,
      title: 'META-ANALYSIS ACROSS 27 STUDIES',
      stat: 'Real, Measurable Lift in Mood',
      citation: 'Cregg & Cheavens (2020) · Gratitude Interventions Review',
      accent: '#f6c453',
      progress: popRange(130.7, 131.3, t),
    });
  } else if (t >= 136.5) {
    drawStudyCard(ctx, {
      x: 540,
      y: 1625,
      w: 900,
      h: 195,
      title: 'HONEST LAB NOTE · WHY THE MIRROR HELPS',
      stat: 'Eye Contact Makes It Harder to Rush',
      citation: 'Mirror element untested in a lab — slows automatic lip-service',
      accent: '#6ee7b7',
      progress: popRange(136.5, 137.1, t),
    });
  }
}

// ============================================================================
// BEAT 10 (142.80s - 157.42s): Daily Repetition Takeaway & "Send This" Share Card
// ============================================================================
function renderBeat10_TakeawayOutro(ctx, t) {
  const isShareCard = t >= 153.0;

  if (!isShareCard) {
    const localT = t - T.H8_END;
    const pullBack = smoothRange(0, 3.8, localT);

    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.22, 1.04, pullBack), 540, 1020, 980, 0.7);
    drawLivingRoom(ctx, { time: t, floorY: 1730 });

    drawAnatomicalBrain(ctx, {
      x: 540,
      y: 720,
      scale: lerp(1.38, 1.26, pullBack),
      facing: 1,
      time: t,
      showHeadOutline: true,
      headOutlineAlpha: 0.62,
      prefrontalGlow: 1.0,
      motorGlow: 1.0,
      v5Glow: 0.9,
      hippocampusGlow: 0.95,
      noradrenaline: 0.65,
      networkAlpha: 1.0,
      overallGlow: 1.0,
    });

    const habitShort = ['Brush', 'Cold', 'Yawn', 'Scent', 'Quiet', 'Plank', 'Splash', 'Mirror'];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + t * 0.38;
      const ox = 540 + Math.cos(ang) * 355;
      const oy = 720 + Math.sin(ang) * 235;
      const itemPop = popRange(0.15 + i * 0.1, 0.65 + i * 0.1, localT);

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(itemPop, itemPop);
      ctx.fillStyle = 'rgba(22, 18, 14, 0.94)';
      drawRoundedRect(ctx, -56, -34, 112, 68, 18);
      ctx.fill();
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = '#f6c453';
      ctx.font = `800 15px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(`#${i + 1}`, 0, -10);
      ctx.fillStyle = '#fdf8ef';
      ctx.font = `700 18px 'Inter', sans-serif`;
      ctx.fillText(habitShort[i], 0, 16);
      ctx.restore();
    }

    drawProtagonist(ctx, {
      x: 540,
      y: 1625,
      scale: 0.98,
      time: t,
      facing: 0,
      expression: 'warm',
    });

    ctx.restore();
  } else {
    drawLivingRoom(ctx, { time: t, floorY: 1730 });
    const pop = popRange(153.0, 153.65, t, 1.18);
    const pulse = 1 + 0.03 * Math.sin(t * 5.2);

    ctx.save();
    ctx.translate(540, 1020);
    ctx.scale(pop, pop);

    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = 'rgba(22, 17, 14, 0.96)';
    drawRoundedRect(ctx, -410, -470, 820, 940, 46);
    ctx.fill();
    resetShadow(ctx);

    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    drawAnatomicalBrain(ctx, {
      x: 0,
      y: -215,
      scale: 0.88,
      facing: 1,
      time: t,
      prefrontalGlow: 1,
      motorGlow: 1,
      hippocampusGlow: 1,
      networkAlpha: 1,
      overallGlow: 1,
    });

    ctx.fillStyle = '#fde68a';
    ctx.font = `800 22px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('NEUROPLASTICITY HAS NO AGE LIMIT', 0, 18);

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 44px 'Inter', sans-serif`;
    ctx.fillText('Send this to someone who', 0, 92);
    ctx.fillText('thinks they’re too old to change.', 0, 148);

    ctx.save();
    ctx.translate(0, 295);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(246, 196, 83, 0.55)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#f6c453';
    drawRoundedRect(ctx, -235, -48, 470, 96, 48);
    ctx.fill();
    resetShadow(ctx);

    ctx.save();
    ctx.translate(-145, 0);
    ctx.fillStyle = '#15110e';
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.lineTo(22, -18);
    ctx.lineTo(6, 20);
    ctx.lineTo(-2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#15110e';
    ctx.font = `900 34px 'Inter', sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText('Send This Video', 28, 2);
    ctx.restore();

    ctx.restore();
  }
}
