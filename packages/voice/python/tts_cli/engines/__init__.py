from pathlib import Path
from typing import Protocol


class Engine(Protocol):
    def synthesize_to_wav(self, text: str, path: Path) -> None:
        """Write `text` as a mono 16-bit PCM WAV file at `path`."""
        ...


ENGINES = ("piper",)


def create_engine(name: str, *, model: str) -> Engine:
    # Engines import their heavy libraries lazily so tests and other engines don't need them.
    if name == "piper":
        from .piper_engine import PiperEngine

        return PiperEngine(model)
    raise ValueError(f"unknown engine: {name}")
