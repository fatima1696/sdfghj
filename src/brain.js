// Multi-Lobe Bezier Anatomical Brain (HTML5 Canvas 2D + SVG Path2D)
// Lateral view facing RIGHT (+x = Frontal/Anterior, -x = Occipital/Posterior)
// Includes hMT/V5 physical swelling (Juggling), Locus Coeruleus Noradrenaline surge (Cold Shower),
// Thermal cooling sweep (Yawn), Direct Olfactory -> Hippocampus tract (Rose Scent), and 8-Node Rewiring web.

import { clamp, lerp, hexToRgba, lerpColor, drawRoundedRect, resetShadow } from './math.js';

const HEAD_CUTAWAY_SVG =
  'M -196 -18 C -208 -86 -166 -162 -76 -182 C 16 -202 126 -178 176 -112 ' +
  'C 198 -82 204 -48 198 -22 C 196 -12 212 8 216 24 C 218 34 204 42 196 44 ' +
  'C 198 58 196 74 188 86 C 184 104 176 126 154 138 C 128 150 92 146 68 130 ' +
  'C 46 116 26 98 4 98 C -18 98 -26 116 -28 148 L -84 148 ' +
  'C -86 124 -102 112 -134 102 C -174 88 -190 42 -196 -18 Z';

const BRAINSTEM_SVG =
  'M -56 36 C -32 34 -12 46 -10 66 C -8 84 -20 98 -26 114 ' +
  'C -31 128 -33 142 -33 156 L -67 156 C -67 138 -66 120 -68 104 ' +
  'C -70 84 -74 58 -56 36 Z';

const CEREBELLUM_SVG =
  'M -166 26 C -140 16 -96 18 -66 34 C -48 44 -48 68 -58 84 ' +
  'C -70 102 -104 108 -134 98 C -164 88 -182 64 -176 42 C -174 34 -170 28 -166 26 Z';

const CEREBELLUM_FOLIA_SVGS = [
  'M -172 38 C -142 28 -98 30 -56 46',
  'M -176 48 C -144 38 -96 40 -53 56',
  'M -175 58 C -142 49 -96 51 -54 66',
  'M -171 68 C -138 60 -96 62 -58 76',
  'M -164 78 C -134 71 -98 73 -65 85',
  'M -152 88 C -126 83 -100 84 -75 93',
];

const OCCIPITAL_SVG =
  'M -126 -104 C -160 -78 -184 -36 -180 6 C -177 28 -160 40 -134 38 ' +
  'C -112 36 -96 26 -90 10 C -96 -22 -108 -64 -126 -104 Z';

const PARIETAL_SVG =
  'M -10 -150 C -58 -154 -98 -136 -126 -104 C -108 -64 -96 -22 -90 10 ' +
  'C -62 -4 -30 -10 12 -6 C 8 -54 -2 -104 -10 -150 Z';

const FRONTAL_SVG =
  'M -10 -150 C 46 -152 108 -134 148 -94 C 176 -66 184 -26 172 8 ' +
  'C 162 34 134 44 102 40 C 76 37 56 24 38 10 C 28 2 20 -4 12 -6 ' +
  'C 8 -54 -2 -104 -10 -150 Z';

const TEMPORAL_SVG =
  'M 38 10 C 58 18 72 34 66 52 C 60 68 36 74 8 72 ' +
  'C -30 70 -72 60 -106 42 C -118 36 -120 20 -90 10 ' +
  'C -60 -4 -26 -10 12 -6 C 22 -4 30 3 38 10 Z';

const CEREBRUM_UNIFIED_SVG =
  'M -10 -150 C 46 -152 108 -134 148 -94 C 176 -66 184 -26 172 8 ' +
  'C 162 34 134 44 102 40 C 76 37 64 28 52 22 C 64 32 68 44 64 55 ' +
  'C 58 69 34 74 8 72 C -32 70 -76 58 -110 40 C -122 39 -128 39 -134 38 ' +
  'C -160 40 -177 28 -180 6 C -184 -36 -160 -78 -126 -104 ' +
  'C -98 -136 -58 -154 -10 -150 Z';

// Curved seahorse Hippocampus silhouette inside medial temporal region
const HIPPOCAMPUS_SVG =
  'M 32 34 C 24 22 4 16 -18 18 C -42 20 -56 6 -48 -12 ' +
  'C -40 -26 -18 -26 -6 -16 C -22 -16 -30 -8 -28 2 ' +
  'C -26 10 -8 10 12 14 C 28 18 42 28 38 38 C 36 42 34 39 32 34 Z';

const MAJOR_FISSURES = [
  'M -10 -150 C -6 -116 4 -86 2 -54 C 0 -30 10 -16 12 -6',
  'M 52 22 C 32 6 8 -8 -24 -6 C -54 -4 -78 4 -98 14',
  'M -126 -104 C -114 -74 -104 -46 -96 -14',
];

const FRONTAL_SULCI = [
  'M 22 -145 C 24 -112 34 -80 32 -48 C 31 -26 36 -12 38 4',
  'M 42 -132 C 68 -124 98 -108 122 -86',
  'M 78 -116 C 72 -98 80 -84 94 -76',
  'M 46 -92 C 78 -86 112 -70 144 -44',
  'M 106 -74 C 102 -56 114 -44 130 -36',
  'M 46 -46 C 76 -44 108 -32 138 -12',
  'M 74 -42 C 68 -22 76 -6 90 8',
  'M 114 -26 C 110 -8 118 12 134 22',
  'M 148 -68 C 158 -48 162 -24 152 -2',
];

const PARIETAL_SULCI = [
  'M -42 -146 C -38 -112 -28 -80 -30 -46 C -31 -26 -24 -14 -22 -4',
  'M -38 -96 C -66 -92 -92 -78 -110 -56',
  'M -72 -134 C -68 -112 -78 -94 -94 -84',
  'M -56 -60 C -76 -54 -94 -38 -100 -18',
  'M -98 -112 C -94 -92 -104 -74 -116 -62',
];

const OCCIPITAL_SULCI = [
  'M -120 -78 C -142 -68 -158 -48 -164 -24',
  'M -108 -44 C -132 -38 -152 -22 -166 -2',
  'M -102 -12 C -126 -8 -148 4 -162 18',
  'M -144 -58 C -138 -38 -144 -18 -154 2',
];

const TEMPORAL_SULCI = [
  'M 46 32 C 18 22 -22 14 -68 20 C -86 22 -98 28 -108 34',
  'M 38 52 C 10 44 -28 38 -72 42',
  'M -12 16 C -16 30 -8 44 2 54',
  'M -52 18 C -56 32 -48 46 -38 56',
];

const NETWORK_NODES = [
  { x: 132, y: -36 }, // Prefrontal
  { x: 86, y: -88 },  // Dorsolateral Frontal
  { x: 18, y: -102 }, // Motor Cortex
  { x: -42, y: -104 },// Somatosensory
  { x: -106, y: -8 }, // hMT / V5 Motion
  { x: -146, y: -24 },// Visual Occipital
  { x: -8, y: 24 },   // Hippocampus / Temporal
  { x: -38, y: 66 },  // Locus Coeruleus / Brainstem
];

const NETWORK_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
  [0, 6], [6, 2], [6, 4], [7, 6], [7, 1], [7, 3],
];

let cached = null;
function getPaths() {
  if (cached) return cached;
  cached = {
    headCutaway: new Path2D(HEAD_CUTAWAY_SVG),
    brainstem: new Path2D(BRAINSTEM_SVG),
    cerebellum: new Path2D(CEREBELLUM_SVG),
    folia: CEREBELLUM_FOLIA_SVGS.map((s) => new Path2D(s)),
    occipital: new Path2D(OCCIPITAL_SVG),
    parietal: new Path2D(PARIETAL_SVG),
    frontal: new Path2D(FRONTAL_SVG),
    temporal: new Path2D(TEMPORAL_SVG),
    cerebrum: new Path2D(CEREBRUM_UNIFIED_SVG),
    hippocampus: new Path2D(HIPPOCAMPUS_SVG),
    fissures: MAJOR_FISSURES.map((s) => new Path2D(s)),
    frontalSulci: FRONTAL_SULCI.map((s) => new Path2D(s)),
    parietalSulci: PARIETAL_SULCI.map((s) => new Path2D(s)),
    occipitalSulci: OCCIPITAL_SULCI.map((s) => new Path2D(s)),
    temporalSulci: TEMPORAL_SULCI.map((s) => new Path2D(s)),
  };
  return cached;
}

export function drawAnatomicalBrain(ctx, opts = {}) {
  const {
    x = 540,
    y = 850,
    scale = 1,
    facing = 1,
    time = 0,
    showHeadOutline = false,
    headOutlineAlpha = 0.55,
    overallGlow = 0.55,
    // Habit-specific regional activations
    v5Glow = 0,          // Beat 1: hMT/V5 visual motion cortex glow
    v5Swelling = 0,      // Beat 1: 0..1 physical cortical growth/shrinkage!
    prefrontalGlow = 0,  // Habits 1, 5, 6, 8: Executive focus & mood regulation
    motorGlow = 0,       // Habits 1, 6: Motor cortex activation
    noradrenaline = 0,   // Habit 2: Cold shower Locus Coeruleus rush
    coolingFlow = 0,     // Habit 3: Cool-blue airflow & blood cooling sweep
    hippocampusGlow = 0, // Habit 4: Olfactory -> Hippocampus memory center
    vagusCalm = 0,       // Habit 7: Diving reflex vagal brainstem slowing
    networkAlpha = 0,    // Connected golden nodes & traveling pulses
    calloutText = '',
    calloutSub = '',
    calloutSide = 'top', // 'top' | 'left' | 'right'
  } = opts;

  const paths = getPaths();
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.0);

  ctx.save();
  ctx.translate(x, y);

  // Ambient warm golden neural aura
  if (overallGlow > 0.02) {
    const r = 245 * scale;
    const halo = ctx.createRadialGradient(0, -15 * scale, 18 * scale, 0, -15 * scale, r);
    const tint = coolingFlow > 0.35 ? '#67e8f9' : '#f6c453';
    halo.addColorStop(0, hexToRgba(tint, 0.32 * overallGlow * (0.88 + 0.12 * pulse)));
    halo.addColorStop(0.6, hexToRgba('#e2872b', 0.12 * overallGlow));
    halo.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -15 * scale, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.scale(facing * scale, scale);

  // 1. Optional Translucent Head Cutaway Outline
  if (showHeadOutline && headOutlineAlpha > 0.01) {
    ctx.save();
    const hg = ctx.createRadialGradient(12, -28, 25, 0, -8, 220);
    hg.addColorStop(0, `rgba(27, 22, 19, ${0.84 * headOutlineAlpha})`);
    hg.addColorStop(1, `rgba(18, 14, 12, ${0.92 * headOutlineAlpha})`);
    ctx.fillStyle = hg;
    ctx.fill(paths.headCutaway);

    ctx.strokeStyle = `rgba(248, 222, 174, ${0.46 * headOutlineAlpha})`;
    ctx.lineWidth = 2.8;
    ctx.stroke(paths.headCutaway);
    ctx.restore();
  }

  // Soft drop shadow behind whole organ
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(18, 13, 11, 0.72)';
  ctx.fill(paths.brainstem);
  ctx.fill(paths.cerebellum);
  ctx.fill(paths.cerebrum);
  resetShadow(ctx);
  ctx.restore();

  // 2. Brainstem (glows cyan-gold during Diving Reflex or Noradrenaline surge)
  const stemBoost = Math.max(noradrenaline, vagusCalm);
  const stemGrad = ctx.createLinearGradient(-40, 35, -50, 156);
  stemGrad.addColorStop(0, lerpColor('#a87668', vagusCalm > 0.3 ? '#67e8f9' : '#ffe082', stemBoost * 0.65));
  stemGrad.addColorStop(1, '#52342c');
  ctx.fillStyle = stemGrad;
  ctx.fill(paths.brainstem);
  ctx.strokeStyle = '#2d1915';
  ctx.lineWidth = 2.2;
  ctx.stroke(paths.brainstem);

  // 3. Striated Cerebellum
  const cereGrad = ctx.createRadialGradient(-115, 48, 10, -118, 60, 75);
  cereGrad.addColorStop(0, '#c27f70');
  cereGrad.addColorStop(0.65, '#915549');
  cereGrad.addColorStop(1, '#5c322b');
  ctx.fillStyle = cereGrad;
  ctx.fill(paths.cerebellum);

  ctx.save();
  ctx.clip(paths.cerebellum);
  ctx.strokeStyle = '#47221d';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  for (const f of paths.folia) ctx.stroke(f);
  ctx.translate(0, -1.3);
  ctx.strokeStyle = 'rgba(255, 214, 188, 0.28)';
  ctx.lineWidth = 1.0;
  for (const f of paths.folia) ctx.stroke(f);
  ctx.restore();

  ctx.strokeStyle = '#361a16';
  ctx.lineWidth = 2.3;
  ctx.stroke(paths.cerebellum);

  // 4. Four Cerebral Lobes with Crisp Cortical Sulci & Gyri Folds
  const coolMix = clamp(coolingFlow * 0.45, 0, 0.45);
  const drawLobe = (path, sulci, cLight, cMid, cDark, glowAmt) => {
    const gAmt = clamp(glowAmt, 0, 1);
    const lCol = lerpColor(lerpColor(cLight, '#ffe494', gAmt * 0.65), '#a5f3fc', coolMix);
    const mCol = lerpColor(lerpColor(cMid, '#f6bc48', gAmt * 0.58), '#38bdf8', coolMix * 0.7);
    const dCol = lerpColor(cDark, '#9e5d19', gAmt * 0.45);

    const g = ctx.createRadialGradient(18, -82, 16, 0, -28, 210);
    g.addColorStop(0, lCol);
    g.addColorStop(0.6, mCol);
    g.addColorStop(1, dCol);
    ctx.fillStyle = g;
    ctx.fill(path);

    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = hexToRgba('#fff3d1', 0.26 + gAmt * 0.35);
    ctx.lineWidth = 4.6;
    ctx.stroke(path);

    ctx.lineCap = 'round';
    ctx.strokeStyle = lerpColor('#522723', '#6e3b0a', gAmt * 0.6);
    ctx.lineWidth = 2.9;
    for (const s of sulci) ctx.stroke(s);

    ctx.translate(0, -1.5);
    ctx.strokeStyle = hexToRgba(gAmt > 0.25 ? '#fff5bd' : '#ffdcc9', 0.28 + gAmt * 0.4);
    ctx.lineWidth = 1.3;
    for (const s of sulci) ctx.stroke(s);
    ctx.restore();
  };

  const globalWake = Math.max(noradrenaline * 0.85, networkAlpha * 0.75);
  drawLobe(paths.occipital, paths.occipitalSulci, '#df9887', '#b36a5b', '#703b32', Math.max(v5Glow * 0.85, globalWake));
  drawLobe(paths.parietal, paths.parietalSulci, '#e8a38f', '#bc7261', '#784136', Math.max(motorGlow * 0.7, v5Glow * 0.5, globalWake));
  drawLobe(paths.frontal, paths.frontalSulci, '#efa993', '#c47965', '#7e4437', Math.max(prefrontalGlow, motorGlow * 0.7, globalWake));
  drawLobe(paths.temporal, paths.temporalSulci, '#e39c8a', '#b56c5c', '#6e3a30', Math.max(hippocampusGlow * 0.85, v5Glow * 0.75, globalWake));

  // 5. Regional Spotlights & Deep Neuroplasticity Overlays (Clipped to Cerebrum)
  ctx.save();
  ctx.clip(paths.cerebrum);

  const drawGlowSpot = (cx, cy, rad, intensity, hex = '#f6c453') => {
    if (intensity <= 0.01) return;
    const rr = rad * (0.94 + 0.08 * pulse);
    const rg = ctx.createRadialGradient(cx, cy, 3, cx, cy, rr);
    rg.addColorStop(0, hexToRgba('#fffbe3', 0.92 * intensity));
    rg.addColorStop(0.38, hexToRgba(hex, 0.75 * intensity));
    rg.addColorStop(1, hexToRgba(hex, 0));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawGlowSpot(122, -40, 88, prefrontalGlow, '#f6c453');
  drawGlowSpot(16, -88, 76, motorGlow, '#ffba49');
  drawGlowSpot(-108, -8, 74 + 26 * v5Swelling, v5Glow, '#f6c453');

  // Habit 3: Cool-Blue Airflow & Fresh Blood Refresh Wave across cortex
  if (coolingFlow > 0.02) {
    const sweepX = lerp(195, -210, (time * 0.55) % 1);
    const cg = ctx.createRadialGradient(sweepX, -45, 10, sweepX, -45, 145);
    cg.addColorStop(0, hexToRgba('#cffafe', 0.65 * coolingFlow));
    cg.addColorStop(0.5, hexToRgba('#38bdf8', 0.35 * coolingFlow));
    cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = cg;
    ctx.fillRect(-200, -170, 400, 260);
    ctx.restore();
  }

  // Habit 2: Noradrenaline Rush Sparks shooting upward from Locus Coeruleus (-38, 52)
  if (noradrenaline > 0.02) {
    drawGlowSpot(-34, 42, 62, noradrenaline, '#ffe066');
    const targets = [
      [135, -42],
      [75, -105],
      [-15, -118],
      [-115, -52],
      [-140, 2],
    ];
    for (let i = 0; i < targets.length; i++) {
      const [tx, ty] = targets[i];
      ctx.strokeStyle = hexToRgba('#ffe074', 0.62 * noradrenaline);
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-36, 48);
      ctx.quadraticCurveTo(-10, -25, tx, ty);
      ctx.stroke();

      const u = (time * 1.35 + i * 0.21) % 1;
      const inv = 1 - u;
      const px = inv * inv * -36 + 2 * inv * u * -10 + u * u * tx;
      const py = inv * inv * 48 + 2 * inv * u * -25 + u * u * ty;
      drawGlowSpot(px, py, 20, noradrenaline, '#ffe066');
    }
  }

  // Habit 4: Direct Olfactory Bulb -> Hippocampus (Memory Center) Glowing Cutaway!
  if (hippocampusGlow > 0.02) {
    drawGlowSpot(-6, 16, 78, hippocampusGlow, '#f472b6');
    ctx.save();
    ctx.fillStyle = hexToRgba('#fde047', 0.85 * hippocampusGlow);
    ctx.strokeStyle = hexToRgba('#fffbeb', 0.95 * hippocampusGlow);
    ctx.lineWidth = 2.2;
    ctx.fill(paths.hippocampus);
    ctx.stroke(paths.hippocampus);

    // Direct Olfactory Tract from nasal/frontal base (+162, +38) straight into Hippocampus (+32, +34)!
    ctx.strokeStyle = hexToRgba('#fbcfe8', 0.88 * hippocampusGlow);
    ctx.lineWidth = 3.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(168, 36);
    ctx.quadraticCurveTo(104, 46, 34, 34);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore(); // end cerebrum clip

  // 6. Major Fissures & Outer Rim
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#381915';
  ctx.lineWidth = 3.4;
  for (const f of paths.fissures) ctx.stroke(f);
  ctx.lineWidth = 3.0;
  ctx.stroke(paths.cerebrum);

  // Beat 1: Physical hMT/V5 Cortical Growth Bulge & Concentric Expansion Ring!
  if (v5Glow > 0.03) {
    const bulgeScale = 1 + 0.42 * clamp(v5Swelling, 0, 1);
    ctx.save();
    ctx.translate(-108, -8);
    ctx.scale(bulgeScale, bulgeScale);

    const vg = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
    vg.addColorStop(0, hexToRgba('#fffbeb', 0.95 * v5Glow));
    vg.addColorStop(0.48, hexToRgba('#f6c453', 0.82 * v5Glow));
    vg.addColorStop(1, 'rgba(246, 196, 83, 0)');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();

    //Swelling cortical gyri contour ring
    ctx.strokeStyle = hexToRgba('#ffe58f', 0.9 * v5Glow);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + 4 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    //Sulcus fold inside swollen patch so it still looks anatomical!
    ctx.strokeStyle = hexToRgba('#78350f', 0.7 * v5Glow);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.quadraticCurveTo(2, 2, 14, -4);
    ctx.moveTo(-10, 10);
    ctx.quadraticCurveTo(4, 14, 15, 7);
    ctx.stroke();
    ctx.restore();
  }

  // 7. Connected 8-Node Golden Synaptic Web
  if (networkAlpha > 0.02) {
    ctx.save();
    for (let i = 0; i < NETWORK_EDGES.length; i++) {
      const [ia, ib] = NETWORK_EDGES[i];
      const a = NETWORK_NODES[ia];
      const b = NETWORK_NODES[ib];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 14;

      ctx.strokeStyle = hexToRgba('#ffe082', 0.52 * networkAlpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, b.x, b.y);
      ctx.stroke();

      const u = (time * (0.8 + (i % 3) * 0.2) + i * 0.17) % 1;
      const inv = 1 - u;
      const px = inv * inv * a.x + 2 * inv * u * mx + u * u * b.x;
      const py = inv * inv * a.y + 2 * inv * u * my + u * u * b.y;
      ctx.fillStyle = hexToRgba('#fffbeb', 0.92 * networkAlpha);
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < NETWORK_NODES.length; i++) {
      const n = NETWORK_NODES[i];
      const np = 0.5 + 0.5 * Math.sin(time * 4.8 + i);
      const rg = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, 13 + 4 * np);
      rg.addColorStop(0, hexToRgba('#ffffff', 0.95 * networkAlpha));
      rg.addColorStop(0.5, hexToRgba('#f6c453', 0.72 * networkAlpha));
      rg.addColorStop(1, 'rgba(246, 196, 83, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 13 + 4 * np, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // restore directional scale so callout pills stay upright!

  // 8. Optional Upright Editorial Callout Pill
  if (calloutText) {
    ctx.save();
    const boxY = calloutSide === 'bottom' ? 185 * scale : -215 * scale;
    const boxX = calloutSide === 'left' ? -120 * scale : calloutSide === 'right' ? 120 * scale : 0;

    ctx.font = `800 22px 'Inter', sans-serif`;
    const wMain = ctx.measureText(calloutText).width;
    ctx.font = `600 16px 'Inter', sans-serif`;
    const wSub = calloutSub ? ctx.measureText(calloutSub).width : 0;
    const pw = Math.max(wMain, wSub) + 44;
    const ph = calloutSub ? 66 : 46;

    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(21, 17, 14, 0.94)';
    drawRoundedRect(ctx, boxX - pw / 2, boxY - ph / 2, pw, ph, 14);
    ctx.fill();
    resetShadow(ctx);

    ctx.strokeStyle = coolingFlow > 0.35 ? '#67e8f9' : '#f6c453';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = coolingFlow > 0.35 ? '#67e8f9' : '#f6c453';
    ctx.font = `800 21px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(calloutText, boxX, calloutSub ? boxY - 11 : boxY + 1);

    if (calloutSub) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `600 15.5px 'Inter', sans-serif`;
      ctx.fillText(calloutSub, boxX, boxY + 14);
    }
    ctx.restore();
  }

  ctx.restore();
}
