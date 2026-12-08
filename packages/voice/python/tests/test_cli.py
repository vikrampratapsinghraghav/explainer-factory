import io
import json
import wave
from pathlib import Path

import pytest

from tts_cli.cli import main, parse_requests
from tts_cli.engines import create_engine

KEY_A = "aaaaaaaaaaaaaaaa"
KEY_B = "bbbbbbbbbbbbbbbb"


class FakeEngine:
    def __init__(self, fail_on: str | None = None) -> None:
        self.texts: list[str] = []
        self.fail_on = fail_on

    def synthesize_to_wav(self, text: str, path: Path) -> None:
        if text == self.fail_on:
            raise RuntimeError("boom")
        self.texts.append(text)
        with wave.open(str(path), "wb") as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(22050)
            wav_file.writeframes(b"\x00\x00" * 100)


def jsonl(*items: dict) -> io.StringIO:
    return io.StringIO("\n".join(json.dumps(item, ensure_ascii=False) for item in items))


def run(tmp_path: Path, stdin: io.StringIO, engine: FakeEngine) -> int:
    argv = ["--engine", "piper", "--model", "m.onnx", "--out-dir", str(tmp_path)]
    return main(argv, stdin, engine_factory=lambda name, **options: engine)


def test_writes_one_wav_per_phrase(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    engine = FakeEngine()
    code = run(tmp_path, jsonl({"key": KEY_A, "text": "एक"}, {"key": KEY_B, "text": "दो"}), engine)
    assert code == 0
    assert engine.texts == ["एक", "दो"]
    assert sorted(p.name for p in tmp_path.iterdir()) == [f"{KEY_A}.wav", f"{KEY_B}.wav"]
    assert json.loads(capsys.readouterr().out) == {"written": 2}


def test_engine_failure_exits_1_and_leaves_no_partial_file(tmp_path: Path) -> None:
    code = run(tmp_path, jsonl({"key": KEY_A, "text": "ok"}, {"key": KEY_B, "text": "bad"}), FakeEngine("bad"))
    assert code == 1
    assert [p.name for p in tmp_path.iterdir()] == [f"{KEY_A}.wav"]


@pytest.mark.parametrize(
    "line, message",
    [
        ("not json", "not JSON"),
        ('{"key": "../../etc/passwd", "text": "x"}', "hex"),
        ('{"key": "AAAAAAAAAAAAAAAA", "text": "x"}', "hex"),
        (f'{{"key": "{KEY_A}", "text": "  "}}', "non-empty"),
    ],
)
def test_rejects_bad_input(line: str, message: str) -> None:
    with pytest.raises(ValueError, match=message):
        parse_requests([line])


def test_bad_input_exits_2_before_loading_the_engine(tmp_path: Path) -> None:
    def factory(name: str, **options: str) -> FakeEngine:
        raise AssertionError("engine must not load")

    argv = ["--engine", "piper", "--model", "m", "--out-dir", str(tmp_path)]
    assert main(argv, io.StringIO("nope"), engine_factory=factory) == 2


def test_unicode_line_separators_inside_text_are_kept(tmp_path: Path) -> None:
    engine = FakeEngine()
    text = "एक\u2028दो"
    stdin = io.StringIO(json.dumps({"key": KEY_A, "text": text}, ensure_ascii=False))
    assert run(tmp_path, stdin, engine) == 0
    assert engine.texts == [text]


def test_blank_lines_are_ignored() -> None:
    assert parse_requests(["", f'{{"key": "{KEY_A}", "text": "x"}}', "  "]) == [(KEY_A, "x")]


def test_unknown_engine_is_rejected() -> None:
    with pytest.raises(ValueError, match="unknown engine"):
        create_engine("nope", model="m")


def test_passes_voice_options_to_the_engine(tmp_path: Path) -> None:
    seen: dict = {}

    def factory(name: str, **options: str) -> FakeEngine:
        seen.update(name=name, **options)
        return FakeEngine()

    argv = ["--engine", "kokoro", "--model", "k.onnx", "--voices", "v.bin", "--voice", "af_heart", "--out-dir", str(tmp_path)]
    assert main(argv, jsonl({"key": KEY_A, "text": "hi"}), engine_factory=factory) == 0
    assert seen == {"name": "kokoro", "model": "k.onnx", "voices": "v.bin", "voice": "af_heart"}


def test_kokoro_needs_a_voices_file_and_a_voice() -> None:
    with pytest.raises(ValueError, match="voices"):
        create_engine("kokoro", model="k.onnx")
