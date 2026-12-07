import wave
from pathlib import Path

from piper import PiperVoice


class PiperEngine:
    def __init__(self, model: str) -> None:
        if not Path(model).is_file():
            raise FileNotFoundError(f"model not found: {model} (see README -> Setup)")
        self._voice = PiperVoice.load(model)

    def synthesize_to_wav(self, text: str, path: Path) -> None:
        with wave.open(str(path), "wb") as wav_file:
            self._voice.synthesize_wav(text, wav_file)
