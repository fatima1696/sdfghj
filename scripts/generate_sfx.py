#!/usr/bin/env python3
"""
Procedural copyright-safe WAV SFX & warm documentary ambient pad generator (numpy + wave).
Writes individual WAV stems to audio/sfx/ and builds an exact FFmpeg adelay + amix
filtergraph script (audio/sfx/mix_filter.txt) aligned to captions.json timestamps:
  - voiceover.mp3:  0 dB
  - SFX stems:    -15 dB (via adelay)
  - ambient_pad:  -26 dB
"""
import json
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 44100


def save_wav(path: Path, samples: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    peak = float(np.max(np.abs(samples)))
    if peak > 0.98:
        samples = samples * (0.95 / peak)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    # Write stereo WAV for clean FFmpeg adelay L|R channels
    stereo = np.column_stack([pcm, pcm]).ravel()
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(stereo.tobytes())


def pink_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    # Voss-McCartney spectral 1/f shaping via rfft
    white = rng.standard_normal(n)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    scale = 1.0 / np.sqrt(np.maximum(freqs, 20.0))
    shaped = np.fft.irfft(spec * scale, n=n)
    return shaped / (np.max(np.abs(shaped)) + 1e-8)


def bandpass_sweep(noise: np.ndarray, f_start: float, f_end: float, width: float = 420.0) -> np.ndarray:
    # Time-varying resonant sweep via short-windowed STFT filtering
    hop = 512
    win_len = 1024
    window = np.hanning(win_len)
    out = np.zeros_like(noise)
    freqs = np.fft.rfftfreq(win_len, d=1.0 / SR)
    n_frames = max(1, (len(noise) - win_len) // hop)
    for i in range(n_frames):
        idx = i * hop
        u = i / max(1, n_frames - 1)
        fc = f_start * ((f_end / f_start) ** u)
        chunk = noise[idx : idx + win_len] * window
        spec = np.fft.rfft(chunk)
        mask = np.exp(-0.5 * ((freqs - fc) / width) ** 2)
        filtered = np.fft.irfft(spec * mask, n=win_len) * window
        out[idx : idx + win_len] += filtered
    return out / (np.max(np.abs(out)) + 1e-8)


def make_whoosh_in(rng: np.random.Generator) -> np.ndarray:
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pn = pink_noise(len(t), rng)
    swept = bandpass_sweep(pn, 220.0, 1450.0, width=480.0)
    env = np.sin(np.pi * (t / dur) ** 0.75) ** 1.6
    sub = 0.25 * np.sin(2 * np.pi * (85 + 90 * (t / dur) ** 2) * t) * env
    return (0.8 * swept * env + sub) * 0.85


def make_whip_pan(rng: np.random.Generator) -> np.ndarray:
    dur = 0.26
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pn = pink_noise(len(t), rng)
    swept = bandpass_sweep(pn, 380.0, 2600.0, width=760.0)
    env = np.sin(np.pi * (t / dur) ** 0.65) ** 2.0
    return swept * env * 0.9


def make_pop_ui() -> np.ndarray:
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Warm marimba/sine pluck pitching slightly upward
    freq = 520.0 + 260.0 * (1.0 - np.exp(-t * 38.0))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 26.0) * (1.0 - np.exp(-t * 280.0))
    sig = (0.78 * np.sin(phase) + 0.22 * np.sin(2.0 * phase) * np.exp(-t * 45.0)) * env
    return sig * 0.85


def make_neural_chime() -> np.ndarray:
    dur = 0.85
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Warm Lydian-major9 harmonic shimmer (F4, A4, C5, E5, G5)
    notes = [349.23, 440.0, 523.25, 659.25, 783.99]
    sig = np.zeros_like(t)
    for idx, f in enumerate(notes):
        onset = idx * 0.035
        tt = np.maximum(0.0, t - onset)
        active = (t >= onset).astype(np.float64)
        env = active * (1.0 - np.exp(-tt * 90.0)) * np.exp(-tt * (3.8 + idx * 0.45))
        sig += (0.75 * np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 2 * tt)) * env
    return (sig / len(notes)) * 1.45


def make_juggle_bounce() -> np.ndarray:
    dur = 0.95
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    # 3 rhythmic soft leather-ball catches
    for idx, hit in enumerate([0.02, 0.33, 0.64]):
        tt = np.maximum(0.0, t - hit)
        active = (t >= hit).astype(np.float64)
        f0 = 155.0 + idx * 18.0
        pitch_drop = f0 * np.exp(-tt * 18.0) + 75.0
        phase = 2 * np.pi * np.cumsum(pitch_drop) / SR
        env = active * np.exp(-tt * 28.0) * (1.0 - np.exp(-tt * 350.0))
        sig += np.sin(phase) * env * 0.85
    return sig


def make_toothbrush_scrub(rng: np.random.Generator) -> np.ndarray:
    dur = 1.05
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pn = pink_noise(len(t), rng)
    bristle = bandpass_sweep(pn, 1800.0, 3200.0, width=900.0)
    # 4 back-and-forth scrub strokes
    stroke_env = np.abs(np.sin(2 * np.pi * 2.1 * t)) ** 1.8
    window = np.sin(np.pi * t / dur) ** 0.5
    return bristle * stroke_env * window * 0.75


def make_cold_shower(rng: np.random.Generator) -> np.ndarray:
    dur = 1.35
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    white = rng.standard_normal(len(t))
    # Crisp airy water spray via high-shelf spectral filter
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(len(t), d=1.0 / SR)
    mask = np.exp(-0.5 * ((freqs - 3800.0) / 2200.0) ** 2) + 0.35 * np.exp(-0.5 * ((freqs - 1200.0) / 700.0) ** 2)
    spray = np.fft.irfft(spec * mask, n=len(t))
    spray /= np.max(np.abs(spray)) + 1e-8
    env = (1.0 - np.exp(-t * 18.0)) * np.exp(-np.maximum(0, t - 0.75) * 4.5)
    return spray * env * 0.72


def make_yawn_swell(rng: np.random.Generator) -> np.ndarray:
    dur = 1.25
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pn = pink_noise(len(t), rng)
    breath = bandpass_sweep(pn, 620.0, 340.0, width=260.0)
    env = np.sin(np.pi * (t / dur) ** 0.85) ** 1.8
    warm_air = 0.28 * np.sin(2 * np.pi * 220.0 * t) * env
    return (0.72 * breath * env + warm_air) * 0.75


def make_shock_zap(rng: np.random.Generator) -> np.ndarray:
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Crisp cartoon-documentary electric buzz + crackle spikes
    buzz = np.sign(np.sin(2 * np.pi * 120.0 * t + 0.4 * np.sin(2 * np.pi * 37.0 * t)))
    # Low-pass buzz slightly so it isn't harsh
    spec = np.fft.rfft(buzz + 0.55 * rng.standard_normal(len(t)))
    freqs = np.fft.rfftfreq(len(t), d=1.0 / SR)
    mask = np.exp(-0.5 * ((freqs - 1350.0) / 950.0) ** 2)
    zap = np.fft.irfft(spec * mask, n=len(t))
    zap /= np.max(np.abs(zap)) + 1e-8
    am = 0.55 + 0.45 * np.sin(2 * np.pi * 28.0 * t)
    env = (1.0 - np.exp(-t * 140.0)) * np.exp(-t * 7.5)
    return zap * am * env * 0.85


def make_heartbeat_thump() -> np.ndarray:
    dur = 1.15
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    # Two lub-dub cycles
    for base_t, gain in [(0.04, 0.95), (0.24, 0.72), (0.62, 0.88), (0.82, 0.66)]:
        tt = np.maximum(0.0, t - base_t)
        active = (t >= base_t).astype(np.float64)
        freq = 68.0 * np.exp(-tt * 14.0) + 42.0
        phase = 2 * np.pi * np.cumsum(freq) / SR
        env = active * (1.0 - np.exp(-tt * 220.0)) * np.exp(-tt * 19.0)
        sig += gain * np.sin(phase) * env
    return sig * 0.92


def make_water_splash(rng: np.random.Generator) -> np.ndarray:
    dur = 0.75
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    pn = pink_noise(len(t), rng)
    splash = bandpass_sweep(pn, 750.0, 2900.0, width=1100.0)
    env = (1.0 - np.exp(-t * 85.0)) * np.exp(-t * 5.8)
    # Add 3 tiny droplet plinks
    drops = np.zeros_like(t)
    for dt_off, df in [(0.16, 1150.0), (0.31, 1480.0), (0.46, 1320.0)]:
        tt = np.maximum(0.0, t - dt_off)
        act = (t >= dt_off).astype(np.float64)
        drops += act * np.sin(2 * np.pi * (df + 320 * tt) * tt) * np.exp(-tt * 42.0) * 0.24
    return (splash * env * 0.8 + drops) * 0.9


def make_ambient_pad(duration: float) -> np.ndarray:
    n = int(SR * (duration + 0.5))
    t = np.linspace(0, duration + 0.5, n, endpoint=False)
    # Warm documentary Fmaj9 -> Dm9 gentle evolving pad
    chord_a = [174.61, 220.00, 261.63, 329.63, 392.00]  # F3, A3, C4, E4, G4
    chord_b = [146.83, 220.00, 261.63, 329.63, 349.23]  # D3, A3, C4, E4, F4
    blend = 0.5 - 0.5 * np.cos(2 * np.pi * t / 14.0)

    pad = np.zeros_like(t)
    for i, (fa, fb) in enumerate(zip(chord_a, chord_b)):
        detune = 1.0 + (i - 2) * 0.0012
        sig_a = np.sin(2 * np.pi * fa * detune * t) + 0.25 * np.sin(2 * np.pi * fa * 2 * t)
        sig_b = np.sin(2 * np.pi * fb * detune * t) + 0.25 * np.sin(2 * np.pi * fb * 2 * t)
        lfo = 0.82 + 0.18 * np.sin(2 * np.pi * (0.09 + i * 0.03) * t + i)
        pad += ((1.0 - blend) * sig_a + blend * sig_b) * lfo

    pad /= np.max(np.abs(pad)) + 1e-8
    # Smooth 1.2s fade-in and 1.8s fade-out
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t) / 1.8))
    return pad * fade_in * fade_out * 0.75


def find_word_time(words: list[dict], target_seq: list[str], after: float = 0.0, default: float = 0.0) -> float:
    cleaned = [
        (
            w["word"].lower().strip(".,!?;:\"'—-()"),
            float(w["start"]),
        )
        for w in words
    ]
    m = len(target_seq)
    for i in range(len(cleaned) - m + 1):
        if cleaned[i][1] < after:
            continue
        if all(cleaned[i + k][0] == target_seq[k].lower() for k in range(m)):
            return round(cleaned[i][1], 3)
    return default


def main():
    root = Path(__file__).resolve().parent.parent
    sfx_dir = root / "audio" / "sfx"
    sfx_dir.mkdir(parents=True, exist_ok=True)
    captions_path = root / "captions.json"
    vo_path = root / "audio" / "voiceover.mp3"

    if captions_path.exists():
        cap = json.loads(captions_path.read_text(encoding="utf-8"))
        duration = float(cap["duration"])
        all_words = [w for seg in cap.get("segments", []) for w in seg.get("words", [])]
    else:
        out = subprocess.check_output(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(vo_path),
            ],
            text=True,
        ).strip()
        duration = float(out)
        all_words = []

    rng = np.random.default_rng(42)

    stems = {
        "whoosh_in.wav": make_whoosh_in(rng),
        "whip_pan.wav": make_whip_pan(rng),
        "pop_ui.wav": make_pop_ui(),
        "neural_chime.wav": make_neural_chime(),
        "juggle_bounce.wav": make_juggle_bounce(),
        "toothbrush_scrub.wav": make_toothbrush_scrub(rng),
        "cold_shower.wav": make_cold_shower(rng),
        "yawn_swell.wav": make_yawn_swell(rng),
        "shock_zap.wav": make_shock_zap(rng),
        "heartbeat_thump.wav": make_heartbeat_thump(),
        "water_splash.wav": make_water_splash(rng),
        "ambient_pad.wav": make_ambient_pad(duration),
    }

    for fname, samples in stems.items():
        save_wav(sfx_dir / fname, samples)
        print(f"[sfx] Synthesized {sfx_dir / fname}")

    # Extract exact spoken anchor times from captions.json so SFX hit 1:1 with the voiceover!
    t_juggle = find_word_time(all_words, ["juggling"], 2.0, 9.2)
    t_grew = find_word_time(all_words, ["actually", "grew"], 5.0, 12.8)
    t_h1 = find_word_time(all_words, ["number", "one"], 10.0, 16.5)
    t_h2 = find_word_time(all_words, ["number", "two"], t_h1 + 2, 29.0)
    t_rush = find_word_time(all_words, ["noradrenaline"], t_h2, t_h2 + 4.5)
    t_h3 = find_word_time(all_words, ["number", "three"], t_h2 + 2, 40.5)
    t_h4 = find_word_time(all_words, ["number", "four"], t_h3 + 2, 51.0)
    t_mem = find_word_time(all_words, ["memory", "center"], t_h4, t_h4 + 5.0)
    t_h5 = find_word_time(all_words, ["number", "five"], t_h4 + 2, 63.0)
    t_shock = find_word_time(all_words, ["electric", "shock"], t_h5, t_h5 + 7.5)
    t_h6 = find_word_time(all_words, ["number", "six"], t_h5 + 2, 75.0)
    t_heart = find_word_time(all_words, ["heart", "pumping"], t_h6, t_h6 + 4.0)
    t_h7 = find_word_time(all_words, ["number", "seven"], t_h6 + 2, 86.0)
    t_diving = find_word_time(all_words, ["diving", "reflex"], t_h7, t_h7 + 3.2)
    t_h8 = find_word_time(all_words, ["number", "eight"], t_h7 + 2, 94.0)
    t_grat = find_word_time(all_words, ["measurable", "lift"], t_h8, t_h8 + 5.5)
    t_none = find_word_time(all_words, ["none", "of"], t_h8 + 3, 105.0)
    t_send = find_word_time(all_words, ["send", "this"], t_none + 2, duration - 3.6)

    cues = [
        {"file": "whoosh_in.wav", "time": 0.12},
        {"file": "juggle_bounce.wav", "time": max(0.5, t_juggle - 0.15)},
        {"file": "neural_chime.wav", "time": t_grew},
        # Habit 1
        {"file": "whip_pan.wav", "time": max(0.2, t_h1 - 0.12)},
        {"file": "pop_ui.wav", "time": t_h1 + 0.05},
        {"file": "toothbrush_scrub.wav", "time": t_h1 + 1.4},
        {"file": "neural_chime.wav", "time": t_h1 + 4.2},
        # Habit 2
        {"file": "whip_pan.wav", "time": max(0.2, t_h2 - 0.12)},
        {"file": "pop_ui.wav", "time": t_h2 + 0.05},
        {"file": "cold_shower.wav", "time": t_h2 + 1.5},
        {"file": "neural_chime.wav", "time": t_rush},
        # Habit 3
        {"file": "whoosh_in.wav", "time": max(0.2, t_h3 - 0.10)},
        {"file": "pop_ui.wav", "time": t_h3 + 0.05},
        {"file": "yawn_swell.wav", "time": t_h3 + 1.2},
        # Habit 4
        {"file": "whip_pan.wav", "time": max(0.2, t_h4 - 0.12)},
        {"file": "pop_ui.wav", "time": t_h4 + 0.05},
        {"file": "neural_chime.wav", "time": t_mem},
        # Habit 5
        {"file": "whip_pan.wav", "time": max(0.2, t_h5 - 0.12)},
        {"file": "pop_ui.wav", "time": t_h5 + 0.05},
        {"file": "shock_zap.wav", "time": t_shock},
        # Habit 6
        {"file": "whip_pan.wav", "time": max(0.2, t_h6 - 0.12)},
        {"file": "pop_ui.wav", "time": t_h6 + 0.05},
        {"file": "heartbeat_thump.wav", "time": t_heart},
        # Habit 7
        {"file": "whoosh_in.wav", "time": max(0.2, t_h7 - 0.10)},
        {"file": "pop_ui.wav", "time": t_h7 + 0.05},
        {"file": "water_splash.wav", "time": t_h7 + 0.9},
        {"file": "heartbeat_thump.wav", "time": t_diving},
        # Habit 8
        {"file": "whip_pan.wav", "time": max(0.2, t_h8 - 0.12)},
        {"file": "pop_ui.wav", "time": t_h8 + 0.05},
        {"file": "neural_chime.wav", "time": t_grat},
        # Takeaway & Outro
        {"file": "whoosh_in.wav", "time": max(0.2, t_none - 0.10)},
        {"file": "neural_chime.wav", "time": t_none + 1.4},
        {"file": "pop_ui.wav", "time": t_send},
    ]

    manifest = {
        "duration": duration,
        "anchors": {
            "juggling": t_juggle,
            "grew": t_grew,
            "habit1": t_h1,
            "habit2": t_h2,
            "habit3": t_h3,
            "habit4": t_h4,
            "habit5": t_h5,
            "habit6": t_h6,
            "habit7": t_h7,
            "habit8": t_h8,
            "takeaway": t_none,
            "outro": t_send,
        },
        "cues": cues,
    }
    (sfx_dir / "sfx_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"[sfx] Wrote {len(cues)} beat-synced SFX cues -> {sfx_dir / 'sfx_manifest.json'}")


if __name__ == "__main__":
    main()
