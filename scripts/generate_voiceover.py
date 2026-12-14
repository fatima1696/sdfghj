#!/usr/bin/env python3
"""
Synthesizes audio/voiceover.mp3 from the exact reworded script using Kokoro v1.0 ONNX
in a warm, encouraging, conversational male voice (blended am_michael + am_liam)
with natural rhythmic pauses between each numbered habit.
"""
import os
import subprocess
import wave
from pathlib import Path
import numpy as np
from kokoro_onnx import Kokoro

KOKORO_DIR = Path(os.environ.get("KOKORO_DIR", r"C:\Users\user\.faceless-shorts\kokoro"))
MODEL_PATH = KOKORO_DIR / "kokoro-v1.0.onnx"
VOICES_PATH = KOKORO_DIR / "voices-v1.0.bin"

#Conversational segments: (paragraph_text, speed, trailing_pause_sec)
SCRIPT_BLOCKS = [
    (
        "Here are eight science-backed habits that physically rewire your brain, "
        "and most of them take less than a minute.",
        1.06,
        0.34,
    ),
    (
        "Your brain reshapes itself around whatever you repeat, a process called neuroplasticity. "
        "When adults practiced juggling for three months, brain scans showed the area that tracks movement actually grew. "
        "When they stopped, it shrank right back.",
        1.05,
        0.42,
    ),
    (
        "Number one, brush your teeth with your non-dominant hand. "
        "Your brain can't run on autopilot, so it's forced to focus on every single stroke. "
        "In one study, people with a short temper did everyday tasks with their weaker hand for two weeks, "
        "and afterwards they snapped back less when provoked.",
        1.06,
        0.40,
    ),
    (
        "Number two, finish your shower with thirty seconds of cold water. "
        "That sudden cold triggers a rush of noradrenaline, the chemical that snaps you into alertness. "
        "In a Dutch trial of over three thousand people, the cold-shower group called in sick twenty-nine percent less.",
        1.06,
        0.40,
    ),
    (
        "Number three, yawn on purpose. "
        "One leading theory suggests a deep yawn pulls in cool air and fresh blood to cool the brain down and wake it up. "
        "People really do yawn more in winter, though brain cooling itself is still just a theory.",
        1.05,
        0.40,
    ),
    (
        "Number four, use the exact same scent every time you sit down to work. "
        "Smell is the only sense wired straight into your memory center, so your brain links that scent to focus. "
        "In one study, smelling rose while learning helped people remember more when that same scent returned during sleep.",
        1.06,
        0.40,
    ),
    (
        "Number five, sit for three minutes without your phone. "
        "It trains your attention to stay put. "
        "Sounds simple, yet in a University of Virginia study, twelve out of eighteen men chose to give themselves "
        "an electric shock rather than sit alone with their thoughts for fifteen minutes.",
        1.06,
        0.40,
    ),
    (
        "Number six, hold a thirty-second plank before a hard task. "
        "It gets your heart pumping and wakes up your body. "
        "Short ten-minute bursts of exercise are proven to give focus a small lift, "
        "though a plank that short hasn't been tested directly yet.",
        1.06,
        0.40,
    ),
    (
        "Number seven, splash cold water on your face. "
        "This instantly triggers your diving reflex, slowing your heart rate within seconds. "
        "That one is rock solid.",
        1.05,
        0.40,
    ),
    (
        "Number eight, say what you're grateful for out loud in the mirror. "
        "Across twenty-seven studies, practicing gratitude gave mood a real, measurable lift. "
        "The mirror part hasn't been tested in a lab, but looking yourself in the eye makes it much harder to rush through.",
        1.05,
        0.42,
    ),
    (
        "None of these rewire your brain overnight. Repeating them daily is what does. "
        "You don't have to overhaul your whole life to change your brain, just repeat the small things consistently.",
        1.01,
        0.42,
    ),
    (
        "Send this to someone who thinks they're too old to change.",
        0.99,
        0.45,
    ),
]


def trim_silence(samples: np.ndarray, threshold: float = 0.004, pad_samples: int = 720) -> np.ndarray:
    idx = np.where(np.abs(samples) > threshold)[0]
    if len(idx) == 0:
        return samples
    start = max(0, int(idx[0]) - pad_samples)
    end = min(len(samples), int(idx[-1]) + pad_samples)
    return samples[start:end]


def main():
    root = Path(__file__).resolve().parent.parent
    out_mp3 = root / "audio" / "voiceover.mp3"
    out_mp3.parent.mkdir(parents=True, exist_ok=True)

    print(f"[voiceover] Loading Kokoro v1.0 from {MODEL_PATH}...")
    kokoro = Kokoro(str(MODEL_PATH), str(VOICES_PATH))

    # Warm, grounded, conversational male blend: am_michael (warmth/depth) + am_liam (friendly naturalness)
    try:
        v_michael = kokoro.get_voice_style("am_michael")
        v_liam = kokoro.get_voice_style("am_liam")
        voice_style = 0.68 * v_michael + 0.32 * v_liam
    except Exception:
        voice_style = "am_michael"

    sample_rate = 24000
    chunks = [np.zeros(int(0.08 * sample_rate), dtype=np.float32)]

    for i, (text, speed, pause_sec) in enumerate(SCRIPT_BLOCKS):
        audio, sr = kokoro.create(text, voice=voice_style, speed=speed, lang="en-us")
        sample_rate = sr
        trimmed = trim_silence(np.asarray(audio, dtype=np.float32))
        # Soft 12ms cosine micro-fade at edges to prevent clicks
        fade_n = min(int(0.012 * sr), len(trimmed) // 4)
        if fade_n > 2:
            ramp = np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
            trimmed[:fade_n] *= ramp
            trimmed[-fade_n:] *= ramp[::-1]
        chunks.append(trimmed)
        chunks.append(np.zeros(int(pause_sec * sr), dtype=np.float32))
        print(f"[voiceover] Block {i + 1}/{len(SCRIPT_BLOCKS)} synthesized ({len(trimmed)/sr:.2f}s)")

    full_audio = np.concatenate(chunks)
    peak = float(np.max(np.abs(full_audio))) or 1.0
    full_audio = (full_audio / peak) * 0.90

    tmp_wav = out_mp3.with_suffix(".tmp.wav")
    pcm16 = np.clip(full_audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(tmp_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm16.tobytes())

    # Encode normalized stereo 44.1kHz MP3 with gentle broadcast loudness normalization
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(tmp_wav),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "44100",
            "-ac", "2",
            "-c:a", "libmp3lame",
            "-b:a", "192k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tmp_wav.unlink(missing_ok=True)

    dur_str = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(out_mp3),
        ],
        text=True,
    ).strip()
    print(f"[voiceover] Wrote {out_mp3} (exact duration = {float(dur_str):.4f}s)")


if __name__ == "__main__":
    main()
