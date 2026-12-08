import wave
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro


class KokoroEngine:
    """Kokoro-82M (Apache-2.0) via ONNX: natural voices, runs locally, commercial use allowed."""

    def __init__(self, model: str, voices: str, voice: str, speed: float = 1.0) -> None:
        for path in (model, voices):
            if not Path(path).is_file():
                raise FileNotFoundError(f"kokoro file not found: {path} (see README -> Setup)")
        self._kokoro = Kokoro(model, voices)
        self._voice = voice
        self._speed = speed
        # Voice names start with a (American) or b (British).
        self._lang = "en-gb" if voice.startswith("b") else "en-us"

    def synthesize_to_wav(self, text: str, path: Path) -> None:
        samples, rate = self._kokoro.create(text, voice=self._voice, speed=self._speed, lang=self._lang)
        pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype("<i2")
        with wave.open(str(path), "wb") as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(rate)
            wav_file.writeframes(pcm.tobytes())
