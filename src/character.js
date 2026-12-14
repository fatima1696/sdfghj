// Fresh Original Protagonist Rig (HTML5 Canvas 2D / SVG Path2D — Zero 3D spheres or capsules)
// Relatable woman in her late 20s: sage-green crewneck sweater, dark relaxed joggers,
// white gum-sole sneakers, neat messy bun, FLUSH facial anatomy (crisp dark eyes, zero white rings),
// and non-stop organic motion (breathing, blinking, micro-tilts, shoulder sway, 2-bone IK hands).

import {
  clamp,
  lerp,
  hexToRgba,
  solveTwoBoneIK,
  drawRoundedRect,
  resetShadow,
  getOrganicBlink,
} from './math.js';
import { drawAnatomicalBrain } from './brain.js';

const PALETTE = {
  skinLight: '#f2c6a8',
  skinMid: '#e4b08e',
  skinShadow: '#c78d6c',
  blush: 'rgba(214, 112, 94, 0.18)',
  hairBase: '#2a1b16',
  hairMid: '#3c2720',
  hairHi: '#593b30',
  scrunchie: '#b7c9ad',
  sageLight: '#7a9c82',
  sageMid: '#5f8067',
  sageDark: '#425b48',
  sageRib: '#8cae93',
  joggerLight: '#2d313d',
  joggerDark: '#1b1e26',
  sneakerWhite: '#f5f1e8',
  sneakerSole: '#c99b68',
  eyeDark: '#211512',
  lipWarm: '#a65b4c',
};

/**
 * Primary 3/4 & Front Organic Protagonist Rig (Standing, Vanity, Shower, Desk, Armchair).
 * Never stands stationary: continuous breathing, shoulder sway, head micro-tilt, blinks, and IK hands.
 */
export function drawProtagonist(ctx, opts = {}) {
  const {
    x = 540,          // Hip / Pelvis X
    y = 1380,         // Hip / Pelvis Y
    scale = 1,
    time = 0,
    showLegs = false, // True for full-body living room / armchair
    seated = false,
    facing = 1,       // 1 = slight 3/4 right, -1 = slight 3/4 left, 0 = front
    expression = 'warm', // 'warm' | 'focus' | 'brush' | 'gasp' | 'yawn' | 'calm' | 'speak' | 'splash'
    lookX = 0,        // -1..1 subtle gaze offset
    lookY = 0,
    headTiltAdd = 0,
    leanY = 0,        // Positive = leaning forward slightly (e.g. over sink)
    shiver = 0,       // Cold shower micro-vibration
    xrayAlpha = 0,    // 0..1 translucent cranium cutaway showing anatomical brain
    brainOpts = {},
    // World-space hand targets (defaults to natural lively resting gesture if omitted)
    leftHandTarget = null,
    rightHandTarget = null,
    leftHandProp = null,   // 'toothbrush' | 'ball' | 'cupWater' | null
    rightHandProp = null,  // 'phone' | 'ball' | 'cupWater' | null
    rimColor = '#f6c453',
    rimAlpha = 0.55,
  } = opts;

  // Continuous anti-robotic organic motion layers
  const breath = Math.sin(time * 2.15) * 4.2 * scale;
  const swayX = (Math.sin(time * 1.45) * 5.5 + (shiver > 0 ? Math.sin(time * 42) * 3.2 * shiver : 0)) * scale;
  const headMicroTilt = Math.sin(time * 1.25 + 0.6) * 0.032 + headTiltAdd;
  const blink = getOrganicBlink(time, 0.3);

  const hipX = x + swayX * 0.45;
  const hipY = y;
  const chestX = x + swayX;
  const chestY = y - (215 - leanY * 25) * scale + breath;
  const neckBaseY = chestY - 46 * scale;
  const headX = chestX + facing * 4 * scale;
  const headY = neckBaseY - 88 * scale + leanY * 14 * scale;

  ctx.save();

  // 1. Legs (Dark Relaxed Joggers + White Gum-Sole Sneakers)
  if (showLegs) {
    drawRelaxedLegs(ctx, hipX, hipY, scale, seated, time);
  }

  // 2. Sage-Green Crewneck Sweater Torso
  ctx.save();
  ctx.translate(chestX, hipY);
  ctx.scale(scale, scale);
  const bOff = (breath - leanY * 18 * scale) / scale;

  const torsoGrad = ctx.createLinearGradient(-90, -265 + bOff, 95, 25);
  torsoGrad.addColorStop(0, PALETTE.sageLight);
  torsoGrad.addColorStop(0.58, PALETTE.sageMid);
  torsoGrad.addColorStop(1, PALETTE.sageDark);

  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-88, 16);
  ctx.bezierCurveTo(-96, -85, -104, -205 + bOff, -56, -252 + bOff);
  ctx.quadraticCurveTo(0, -266 + bOff, 56, -252 + bOff);
  ctx.bezierCurveTo(104, -205 + bOff, 96, -85, 88, 16);
  ctx.quadraticCurveTo(0, 26, -88, 16);
  ctx.closePath();
  ctx.fill();

  // Subtle sweater drape folds & warm spotlight rim
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(28, 42, 32, 0.24)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-42, -165 + bOff);
  ctx.quadraticCurveTo(-24, -70, -34, 15);
  ctx.moveTo(44, -155 + bOff);
  ctx.quadraticCurveTo(28, -65, 36, 15);
  ctx.stroke();

  if (rimAlpha > 0.03) {
    ctx.strokeStyle = hexToRgba(rimColor, 0.42 * rimAlpha);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(52, -252 + bOff);
    ctx.bezierCurveTo(102, -205 + bOff, 96, -85, 88, 16);
    ctx.stroke();
  }
  ctx.restore();

  // Waistband rib hem
  ctx.fillStyle = PALETTE.sageDark;
  drawRoundedRect(ctx, -88, 2, 176, 20, 8);
  ctx.fill();

  // Neck column + soft chin cast shadow
  ctx.fillStyle = PALETTE.skinMid;
  drawRoundedRect(ctx, -21, -296 + bOff, 42, 54, 16);
  ctx.fill();
  ctx.fillStyle = 'rgba(138, 82, 58, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -264 + bOff, 21, 12, 0, 0, Math.PI);
  ctx.fill();

  // Ribbed Sage Crewneck Collar (drawn over neck base for zero seam!)
  ctx.fillStyle = PALETTE.sageRib;
  ctx.beginPath();
  ctx.moveTo(-42, -252 + bOff);
  ctx.quadraticCurveTo(0, -230 + bOff, 42, -252 + bOff);
  ctx.lineTo(31, -264 + bOff);
  ctx.quadraticCurveTo(0, -246 + bOff, -31, -264 + bOff);
  ctx.closePath();
  ctx.fill();

  ctx.restore(); // end torso

  // 3. Head, Neat Messy Bun, Flush Facial Features & Optional Translucent Brain Cutaway
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headMicroTilt);
  ctx.scale(scale, scale);

  // Neat Messy Bun perched naturally at upper crown (offset slightly opposite gaze)
  const bunX = -facing * 16;
  const bunY = -92;
  if (xrayAlpha < 0.92) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha * 0.78;

    // Fluffy multi-lobe messy bun silhouette (organic Bezier curves, never a geometric ball)
    const bunGrad = ctx.createLinearGradient(bunX - 40, bunY - 38, bunX + 38, bunY + 26);
    bunGrad.addColorStop(0, PALETTE.hairHi);
    bunGrad.addColorStop(0.5, PALETTE.hairMid);
    bunGrad.addColorStop(1, PALETTE.hairBase);
    ctx.fillStyle = bunGrad;
    ctx.beginPath();
    ctx.moveTo(bunX - 38, bunY + 12);
    ctx.bezierCurveTo(bunX - 48, bunY - 18, bunX - 24, bunY - 42, bunX + 2, bunY - 38);
    ctx.bezierCurveTo(bunX + 28, bunY - 42, bunX + 46, bunY - 16, bunX + 36, bunY + 14);
    ctx.closePath();
    ctx.fill();

    // Stray organic bun hair loop wisps
    ctx.strokeStyle = PALETTE.hairMid;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bunX - 34, bunY - 12);
    ctx.quadraticCurveTo(bunX - 52, bunY - 24, bunX - 38, bunY - 32);
    ctx.moveTo(bunX + 32, bunY - 16);
    ctx.quadraticCurveTo(bunX + 48, bunY - 28, bunX + 32, bunY - 34);
    ctx.stroke();

    // Sage-cream fabric scrunchie at base of bun
    ctx.fillStyle = PALETTE.scrunchie;
    ctx.beginPath();
    ctx.ellipse(bunX, bunY + 11, 33, 9.5, -0.05 * facing, 0, Math.PI * 2);
    ctx.fill();

    // Back hair volume behind ears
    ctx.fillStyle = PALETTE.hairBase;
    ctx.beginPath();
    ctx.ellipse(0, -10, 74, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ears
  ctx.save();
  ctx.globalAlpha = lerp(1, 0.35, xrayAlpha);
  ctx.fillStyle = PALETTE.skinShadow;
  ctx.beginPath();
  ctx.ellipse(-65, 8, 10, 17, -0.14, 0, Math.PI * 2);
  ctx.ellipse(65, 8, 10, 17, 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted Warm Face Silhouette (tapered cheekbones & chin, zero circle/capsule look)
  const faceGrad = ctx.createLinearGradient(-52, -68, 54, 82);
  faceGrad.addColorStop(0, PALETTE.skinLight);
  faceGrad.addColorStop(0.62, PALETTE.skinMid);
  faceGrad.addColorStop(1, PALETTE.skinShadow);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-63, -20);
  ctx.bezierCurveTo(-65, -70, -34, -84, 0, -84);
  ctx.bezierCurveTo(34, -84, 65, -70, 63, -20);
  ctx.bezierCurveTo(61, 24, 46, 60, 16, 77);
  ctx.quadraticCurveTo(0, 84, -16, 77);
  ctx.bezierCurveTo(-46, 60, -61, 24, -63, -20);
  ctx.closePath();
  ctx.fill();

  // Soft warm cheek blush flush on skin
  ctx.fillStyle = PALETTE.blush;
  ctx.beginPath();
  ctx.ellipse(-34, 22, 15, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(34, 22, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // FLUSH FACIAL ANATOMY: Small crisp dark eyes (zero staring white rings!), thin brows, soft nose, natural mouth
  ctx.save();
  ctx.globalAlpha = lerp(1, 0.45, xrayAlpha);
  const faceShiftX = facing * 5 + lookX * 4;
  const faceShiftY = lookY * 3;

  // Eyes & Thin Expressive Brows
  const isClosed = expression === 'yawn' || expression === 'splash' || blink > 0.72;
  for (const dir of [-1, 1]) {
    const ex = dir * 23 + faceShiftX;
    const ey = 1 + faceShiftY;

    if (isClosed) {
      // Gentle curved closed-lid crescent
      ctx.strokeStyle = PALETTE.eyeDark;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expression === 'yawn') {
        ctx.moveTo(ex - 8, ey + 2);
        ctx.quadraticCurveTo(ex, ey - 4, ex + 8, ey + 2);
      } else {
        ctx.moveTo(ex - 8, ey);
        ctx.quadraticCurveTo(ex, ey + 4, ex + 8, ey);
      }
      ctx.stroke();
    } else {
      const openScale = expression === 'gasp' ? 1.18 : 1 - blink * 0.65;
      // Subtle warm upper eyelid crease flush with skin
      ctx.strokeStyle = 'rgba(130, 76, 56, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 7.5, ey - 5.5);
      ctx.quadraticCurveTo(ex, ey - 8.5, ex + 7.5, ey - 5.5);
      ctx.stroke();

      // Small crisp dark-espresso pupil/iris oval drawn FLUSH on skin (NO white eyeball ring!)
      ctx.fillStyle = PALETTE.eyeDark;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 3.6, 4.3 * openScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny warm pinpoint catchlight
      ctx.fillStyle = '#fff9f0';
      ctx.beginPath();
      ctx.arc(ex + 1.3, ey - 1.4 * openScale, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thin expressive curved eyebrow
    let browLift = 0;
    if (expression === 'gasp') browLift = -5.5;
    else if (expression === 'yawn') browLift = -3.5;
    else if (expression === 'focus' || expression === 'brush') browLift = -1.8;

    ctx.strokeStyle = PALETTE.hairBase;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 11, ey - 13 + browLift);
    ctx.quadraticCurveTo(ex, ey - 17.5 + browLift, ex + 11, ey - 12.5 + browLift);
    ctx.stroke();
  }

  // Understated flush nose bridge & soft tip
  ctx.strokeStyle = 'rgba(148, 86, 62, 0.62)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(faceShiftX + facing * 1.5, 4 + faceShiftY);
  ctx.lineTo(faceShiftX + facing * 4.5, 22 + faceShiftY);
  ctx.quadraticCurveTo(faceShiftX + facing * 1.5, 25 + faceShiftY, faceShiftX - facing * 2.5, 23 + faceShiftY);
  ctx.stroke();

  // Flush Expressive Mouth
  const mx = faceShiftX;
  const my = 43 + faceShiftY;
  ctx.lineCap = 'round';
  if (expression === 'yawn') {
    // Deep natural oval yawn
    ctx.fillStyle = '#5e2822';
    ctx.beginPath();
    ctx.ellipse(mx, my + 3, 10.5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96c5e';
    ctx.beginPath();
    ctx.ellipse(mx, my + 10, 6.5, 4.5, 0, 0, Math.PI);
    ctx.fill();
  } else if (expression === 'gasp') {
    // Crisp alert cold-shower gasp
    ctx.fillStyle = '#632b24';
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 7.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'speak') {
    // Animated warm speaking mouth for mirror gratitude
    const openAmt = 2.5 + 5.5 * Math.abs(Math.sin(time * 8.5));
    ctx.fillStyle = '#6b2f28';
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 9.5, openAmt, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'brush') {
    // Focused brushing mouth with foamy toothpaste bubbles!
    ctx.strokeStyle = PALETTE.lipWarm;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx - 10, my + 1);
    ctx.quadraticCurveTo(mx, my + 4, mx + 10, my + 1);
    ctx.stroke();
    // Toothpaste foam puffs at corner of mouth
    ctx.fillStyle = '#f8fafc';
    for (const [fx, fy, fr] of [[-7, 1, 5.5], [0, 2, 6.5], [8, 1, 5], [4, 5, 4.2]]) {
      ctx.beginPath();
      ctx.arc(mx + fx, my + fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expression === 'focus' || expression === 'splash') {
    ctx.strokeStyle = PALETTE.lipWarm;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mx - 9, my + 1);
    ctx.quadraticCurveTo(mx, my + 3, mx + 9, my);
    ctx.stroke();
  } else {
    // Warm grounded smile ('warm' | 'calm')
    ctx.strokeStyle = PALETTE.lipWarm;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx - 12, my - 1);
    ctx.quadraticCurveTo(mx, my + 7, mx + 12, my - 1);
    ctx.stroke();
  }
  ctx.restore();

  // Front Hair Curtain Bangs & Soft Loose Face-Framing Tendrils
  if (xrayAlpha < 0.88) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha * 0.88;
    const hGrad = ctx.createLinearGradient(-66, -88, 66, -12);
    hGrad.addColorStop(0, PALETTE.hairHi);
    hGrad.addColorStop(0.5, PALETTE.hairMid);
    hGrad.addColorStop(1, PALETTE.hairBase);
    ctx.fillStyle = hGrad;

    ctx.beginPath();
    ctx.moveTo(-65, -14);
    ctx.bezierCurveTo(-70, -64, -36, -92, 0, -90);
    ctx.bezierCurveTo(36, -92, 70, -64, 65, -14);
    ctx.bezierCurveTo(48, -38, 22, -52, -4, -56);
    ctx.bezierCurveTo(-24, -44, -48, -34, -65, -14);
    ctx.closePath();
    ctx.fill();

    // Delicate loose messy-bun tendrils framing temples
    ctx.strokeStyle = PALETTE.hairBase;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-61, -18);
    ctx.bezierCurveTo(-69, 6, -65, 26, -57, 38);
    ctx.moveTo(61, -18);
    ctx.bezierCurveTo(69, 6, 65, 26, 57, 38);
    ctx.stroke();
    ctx.restore();
  }

  // Translucent Cranium Cutaway + Nested Multi-Lobe Anatomical Brain!
  if (xrayAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(xrayAlpha, 0, 1);
    drawAnatomicalBrain(ctx, {
      x: 0,
      y: -26,
      scale: 0.41,
      facing: facing >= 0 ? 1 : -1,
      time,
      showHeadOutline: true,
      headOutlineAlpha: 0.65,
      ...brainOpts,
    });
    ctx.restore();
  }

  ctx.restore(); // end head

  // 4. Articulated 2-Bone IK Sage Sweater Arms + Sculpted Hands & Props
  // Note: Character faces viewer -> Character's RIGHT arm is on Viewer-LEFT (-x),
  //       Character's LEFT (non-dominant) arm is on Viewer-RIGHT (+x)!
  const viewerLeftShoulderX = chestX - 72 * scale;
  const viewerLeftShoulderY = chestY - 22 * scale;
  const viewerRightShoulderX = chestX + 72 * scale;
  const viewerRightShoulderY = chestY - 22 * scale;

  const defaultIdleSwing = Math.sin(time * 2.15 + 1.1) * 7 * scale;
  let rawA = rightHandTarget || {
    x: chestX - 92 * scale,
    y: hipY - 8 * scale + defaultIdleSwing,
  };
  let rawB = leftHandTarget || {
    x: chestX + 92 * scale,
    y: hipY - 8 * scale - defaultIdleSwing,
  };
  let propA = rightHandProp;
  let propB = leftHandProp;

  // If caller passed viewer-left/right coordinates in opposite slots (without a specific left-hand prop like toothbrush),
  // automatically uncross so left-side shoulder connects to left-side target!
  if (!leftHandProp && !rightHandProp && rawA.x > rawB.x) {
    const tmp = rawA;
    rawA = rawB;
    rawB = tmp;
  }

  // Viewer-Left Arm (Character's Right Arm)
  drawSageArm(ctx, {
    sx: viewerLeftShoulderX,
    sy: viewerLeftShoulderY,
    tx: rawA.x,
    ty: rawA.y,
    scale,
    outwardSign: -1,
    prop: propA,
    headX,
    headY,
    time,
  });

  // Viewer-Right Arm (Character's Left / Non-Dominant Arm)
  drawSageArm(ctx, {
    sx: viewerRightShoulderX,
    sy: viewerRightShoulderY,
    tx: rawB.x,
    ty: rawB.y,
    scale,
    outwardSign: 1,
    prop: propB,
    headX,
    headY,
    time,
  });

  ctx.restore();

  return {
    headX,
    headY,
    mouthX: headX + facing * 5 * scale,
    mouthY: headY + 42 * scale,
    chestX,
    chestY,
    lShoulderX: viewerLeftShoulderX,
    rShoulderX: viewerRightShoulderX,
  };
}

function drawSageArm(ctx, { sx, sy, tx, ty, scale, outwardSign, prop, headX, headY, time }) {
  // Natural 2.5D foreshortened limb lengths so elbows drape comfortably beside ribcage
  const reachDist = Math.hypot(tx - sx, ty - sy);
  const baseSeg = Math.max(94 * scale, Math.min(126 * scale, reachDist * 0.58));
  const upperLen = baseSeg;
  const foreLen = baseSeg * 0.98;
  const ik = solveTwoBoneIK(sx, sy, tx, ty, upperLen, foreLen, outwardSign);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft cast shadow
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 34 * scale;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 7 * scale);
  ctx.lineTo(ik.elbowX, ik.elbowY + 7 * scale);
  ctx.lineTo(ik.wristX, ik.wristY + 5 * scale);
  ctx.stroke();

  // Base sage sleeve shadow + lit upper sleeve
  ctx.strokeStyle = PALETTE.sageDark;
  ctx.lineWidth = 36 * scale;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ik.elbowX, ik.elbowY);
  ctx.lineTo(ik.wristX, ik.wristY);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.sageLight;
  ctx.lineWidth = 30 * scale;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 2 * scale);
  ctx.lineTo(ik.elbowX, ik.elbowY - 2 * scale);
  ctx.lineTo(ik.wristX, ik.wristY - 1.5 * scale);
  ctx.stroke();

  // Ribbed sage cuff at wrist
  ctx.save();
  ctx.translate(ik.wristX, ik.wristY);
  ctx.rotate(ik.foreAngle);
  ctx.fillStyle = PALETTE.sageRib;
  drawRoundedRect(ctx, -8 * scale, -14 * scale, 15 * scale, 28 * scale, 5 * scale);
  ctx.fill();

  // Sculpted Vector Hand (palm + thumb + curved fingers)
  ctx.fillStyle = PALETTE.skinLight;
  ctx.beginPath();
  ctx.ellipse(16 * scale, 0, 17 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skinMid;
  ctx.beginPath();
  ctx.ellipse(9 * scale, -10 * scale, 8 * scale, 4.5 * scale, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Prop physically anchored in hand!
  if (prop === 'toothbrush') {
    // Non-dominant left hand holding coral-amber toothbrush across mouth!
    ctx.save();
    const ang = Math.atan2(headY + 42 * scale - ik.wristY, headX - ik.wristX);
    ctx.translate(ik.wristX, ik.wristY);
    ctx.rotate(ang);
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(-14 * scale, 0);
    ctx.lineTo(68 * scale, 0);
    ctx.stroke();
    // White bristles at mouth tip
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 52 * scale, -10 * scale, 18 * scale, 9 * scale, 3 * scale);
    ctx.fill();
    ctx.restore();
  } else if (prop === 'phone') {
    ctx.save();
    ctx.translate(ik.wristX + 10 * scale, ik.wristY + 4 * scale);
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, -26 * scale, -8 * scale, 52 * scale, 14 * scale, 4 * scale);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();
    ctx.restore();
  } else if (prop === 'cupWater') {
    ctx.save();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.beginPath();
    ctx.arc(ik.wristX + (bendDir < 0 ? -12 : 12) * scale, ik.wristY - 4 * scale, 14 * scale, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawRelaxedLegs(ctx, hipX, hipY, scale, seated, time) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(scale, scale);

  const kneeShift = Math.sin(time * 1.45) * 3;

  if (!seated) {
    for (const dir of [-1, 1]) {
      const lx = dir * 42;
      ctx.strokeStyle = dir === -1 ? PALETTE.joggerDark : PALETTE.joggerLight;
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, 12);
      ctx.lineTo(lx + dir * 4 + kneeShift, 155);
      ctx.lineTo(lx + dir * 6, 295);
      ctx.stroke();

      // Jogger elastic ankle cuff
      ctx.fillStyle = '#14161d';
      drawRoundedRect(ctx, lx + dir * 6 - 18, 286, 36, 18, 6);
      ctx.fill();

      // Crisp White Sneaker + Gum Sole
      const sx = lx + dir * 10;
      ctx.fillStyle = PALETTE.sneakerWhite;
      ctx.beginPath();
      ctx.moveTo(sx - 22, 304);
      ctx.lineTo(sx + 24, 304);
      ctx.quadraticCurveTo(sx + 38, 314, sx + 36, 326);
      ctx.lineTo(sx - 24, 326);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = PALETTE.sneakerSole;
      drawRoundedRect(ctx, sx - 25, 324, 62, 9, 4);
      ctx.fill();
    }
  } else {
    // Seated in armchair: thighs angled forward + calves vertical + white sneakers
    for (const dir of [-1, 1]) {
      const lx = dir * 46;
      ctx.strokeStyle = dir === -1 ? PALETTE.joggerDark : PALETTE.joggerLight;
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, 14);
      ctx.lineTo(lx + dir * 18, 86);
      ctx.lineTo(lx + dir * 16, 238);
      ctx.stroke();

      const sx = lx + dir * 18;
      ctx.fillStyle = PALETTE.sneakerWhite;
      drawRoundedRect(ctx, sx - 22, 238, 52, 24, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.sneakerSole;
      drawRoundedRect(ctx, sx - 23, 258, 54, 8, 4);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Low-Angle Side-Profile 30-Second Forearm Plank Rig (Beat 7 — Habit 6)
 * Includes sage crewneck, dark joggers, white sneakers, core engagement micro-tremor,
 * and optional dual Chest Heart-Pump + Prefrontal Brain X-Ray!
 */
export function drawProtagonistPlank(ctx, opts = {}) {
  const {
    cx = 540,
    floorY = 1410,
    scale = 1,
    time = 0,
    xrayAlpha = 0,
  } = opts;

  const breath = Math.sin(time * 3.4) * 3.5 * scale;
  const microTremor = Math.sin(time * 24) * 1.4 * scale;
  const heartPulse = Math.pow(Math.max(0, Math.sin(time * 7.2)), 3); // ~138 BPM exercise heart beat!

  ctx.save();
  ctx.translate(cx, floorY);
  ctx.scale(scale, scale);

  // Yoga / Exercise Mat on living room rug
  ctx.fillStyle = '#3b4d43';
  drawRoundedRect(ctx, -430, -12, 860, 16, 8);
  ctx.fill();
  ctx.strokeStyle = '#8cae93';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Key plank joints (feet on left at -335, hips at -95, shoulders at +175, head at +275)
  const toeX = -335;
  const toeY = -14;
  const ankleX = -325;
  const ankleY = -58;
  const hipX = -82;
  const hipY = -128 + breath * 0.6 + microTremor;
  const shoulderX = 168;
  const shoulderY = -172 + breath + microTremor;
  const elbowX = 158;
  const elbowY = -24;
  const handX = 248;
  const handY = -22;
  const headX = 258;
  const headY = -192 + breath * 0.8;

  // White Sneakers planted on toes
  ctx.fillStyle = PALETTE.sneakerWhite;
  ctx.beginPath();
  ctx.moveTo(ankleX - 18, ankleY - 6);
  ctx.lineTo(ankleX + 16, ankleY + 4);
  ctx.lineTo(toeX + 12, toeY);
  ctx.lineTo(toeX - 16, toeY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.sneakerSole;
  ctx.lineWidth = 7;
  ctx.strokeStyle = PALETTE.sneakerSole;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ankleX - 20, ankleY - 4);
  ctx.lineTo(toeX - 16, toeY);
  ctx.stroke();

  // Dark Relaxed Joggers (Ankles -> Hips)
  ctx.strokeStyle = PALETTE.joggerLight;
  ctx.lineWidth = 46;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ankleX, ankleY);
  ctx.lineTo(hipX, hipY);
  ctx.stroke();

  // Far Forearm (depth layer)
  ctx.strokeStyle = PALETTE.sageDark;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 12, shoulderY + 4);
  ctx.lineTo(elbowX + 18, elbowY);
  ctx.lineTo(handX + 14, handY);
  ctx.stroke();

  // Sage Crewneck Sweater Torso (Hips -> Shoulders)
  const swGrad = ctx.createLinearGradient(hipX, hipY - 40, shoulderX, shoulderY + 40);
  swGrad.addColorStop(0, PALETTE.sageDark);
  swGrad.addColorStop(0.5, PALETTE.sageMid);
  swGrad.addColorStop(1, PALETTE.sageLight);
  ctx.strokeStyle = swGrad;
  ctx.lineWidth = 68;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();

  // Neck + Side-Profile Head with Neat Messy Bun looking slightly down-forward at mat
  ctx.strokeStyle = PALETTE.skinMid;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 24, shoulderY - 8);
  ctx.lineTo(headX - 18, headY + 6);
  ctx.stroke();

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(0.28);

  // Messy bun at crown-back
  ctx.fillStyle = PALETTE.hairMid;
  ctx.beginPath();
  ctx.arc(-52, -36, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.scrunchie;
  ctx.beginPath();
  ctx.ellipse(-38, -28, 8, 19, 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Side face silhouette
  ctx.fillStyle = PALETTE.skinLight;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  // Nose & chin profile
  ctx.beginPath();
  ctx.moveTo(36, -12);
  ctx.lineTo(51, 6);
  ctx.lineTo(39, 14);
  ctx.lineTo(34, 34);
  ctx.closePath();
  ctx.fill();

  // Hair cap
  ctx.fillStyle = PALETTE.hairBase;
  ctx.beginPath();
  ctx.arc(-6, -8, 45, Math.PI * 0.72, Math.PI * 1.92);
  ctx.closePath();
  ctx.fill();

  // Flush side eye & focused brow
  ctx.fillStyle = PALETTE.eyeDark;
  ctx.beginPath();
  ctx.ellipse(26, -2, 3.2, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hairBase;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(18, -13);
  ctx.quadraticCurveTo(26, -16, 34, -12);
  ctx.stroke();

  // Focused mouth
  ctx.strokeStyle = PALETTE.lipWarm;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(28, 22);
  ctx.lineTo(39, 21);
  ctx.stroke();

  // X-Ray Brain inside Plank Head
  if (xrayAlpha > 0.02) {
    ctx.globalAlpha = xrayAlpha;
    drawAnatomicalBrain(ctx, {
      x: -4,
      y: -8,
      scale: 0.24,
      facing: 1,
      time,
      showHeadOutline: true,
      prefrontalGlow: 1.0,
      motorGlow: 0.9,
      overallGlow: 0.9,
    });
  }
  ctx.restore();

  // Near Grounded Forearm on Mat
  ctx.strokeStyle = PALETTE.sageLight;
  ctx.lineWidth = 32;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 6);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  ctx.fillStyle = PALETTE.skinLight;
  ctx.beginPath();
  ctx.ellipse(handX + 14, handY, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chest Heart-Pumping X-Ray + Arterial Surge to Brain!
  if (xrayAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = xrayAlpha;
    const heartX = shoulderX - 38;
    const heartY = shoulderY + 6;
    const hScale = 1 + 0.24 * heartPulse;

    // Arterial pulse line from heart -> neck -> prefrontal brain
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 48;
    ctx.beginPath();
    ctx.moveTo(heartX, heartY);
    ctx.quadraticCurveTo(shoulderX + 18, shoulderY - 14, headX - 6, headY - 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing Heart X-Ray Window
    const hg = ctx.createRadialGradient(heartX, heartY, 2, heartX, heartY, 54 * hScale);
    hg.addColorStop(0, 'rgba(255, 228, 230, 0.95)');
    hg.addColorStop(0.45, 'rgba(244, 63, 94, 0.72)');
    hg.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(heartX, heartY, 54 * hScale, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Vector Anatomical Heart Silhouette
    ctx.save();
    ctx.translate(heartX, heartY);
    ctx.scale(hScale, hScale);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-24, 4, -22, -18, -8, -18);
    ctx.bezierCurveTo(-2, -18, 0, -11, 0, -11);
    ctx.bezierCurveTo(0, -11, 2, -18, 8, -18);
    ctx.bezierCurveTo(22, -18, 24, 4, 0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  ctx.restore();
}
