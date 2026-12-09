from pathlib import Path
from typing import Protocol


class Engine(Protocol):
    def synthesize_to_wav(self, text: str, path: Path) -> None:
        """Write `text` as a mono 16-bit PCM WAV file at `path`."""
        ...


ENGINES = ("piper", "kokoro")


def create_engine(name: str, *, model: str, voices: str | None = None, voice: str | None = None) -> Engine:
    # Engines import their heavy libraries lazily so tests and other engines don't need them.
    if name == "piper":
        from .piper_engine import PiperEngine

        return PiperEngine(model)
    if name == "kokoro":
        if not voices or not voice:
            raise ValueError("kokoro needs --voices (voices file) and --voice (e.g. af_heart)")
        from .kokoro_engine import KokoroEngine

        return KokoroEngine(model, voices, voice)
    raise ValueError(f"unknown engine: {name}")
