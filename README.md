# 8 Science-Backed Habits That Rewire Your Brain — 2.5D Vector Motion Graphics

1080×1920 (`9:16`), 30fps editorial 2.5D layered vector motion-graphics explainer built from scratch with **HTML5 Canvas 2D & SVG `Path2D`** (zero low-poly 3D toon spheres or capsules) and rendered deterministically via **Playwright Chromium + FFmpeg** on GitHub Actions.

## Pipeline Overview

1. **Voiceover & Word-Level Whisper Sync (`scripts/extract_captions.py`)**
   - Measures exact duration of `audio/voiceover.mp3` (`157.4209s`) via `ffprobe` so video length matches audio 1:1.
   - Runs `faster-whisper` (`word_timestamps=True`) to generate `captions.json` (balanced 2–4 word phrases rendered in the safe top-third at `y = 242` with active-word gold box highlight).
2. **Procedural WAV Foley & Documentary Ambient Pad (`scripts/generate_sfx.py`)**
   - Synthesizes copyright-safe WAV SFX in pure Python (`numpy` + `wave`) into `audio/sfx/`: `whoosh_in.wav`, `whip_pan.wav`, `pop_ui.wav`, `neural_chime.wav`, `juggle_bounce.wav`, `toothbrush_scrub.wav`, `cold_shower.wav`, `yawn_swell.wav`, `shock_zap.wav`, `heartbeat_thump.wav`, `water_splash.wav`, and `ambient_pad.wav`.
   - Mixed at exact spoken beat timestamps via FFmpeg `adelay` + `amix` (`voiceover.mp3` at `0 dB`, SFX at `-15 dB`, `ambient_pad.wav` at `-26 dB`).
3. **Original Protagonist, Anatomical Brain & 10-Beat Choreography (`src/`)**
   - `src/character.js` — Original protagonist (sage-green crewneck sweater, dark relaxed joggers, white gum-sole sneakers, neat messy bun) with flush facial anatomy, continuous organic breathing/blinking/sway, and gravity-grounded 2-bone IK arms.
   - `src/brain.js` — Multi-lobe Bézier anatomical brain (frontal, parietal, occipital, temporal lobes, striated cerebellum, brainstem, hippocampus cutaway, cortical sulci folds, and physical hMT/V5 juggling growth/shrinkage).
   - `src/scenes.js` & `src/apartments.js` — 10-beat multi-sub-beat timeline across her modern apartment (living room, sunlit bathroom mirror, frosted shower stall, study desk, nighttime bedroom) + top-right 8-pip habit tracker.
