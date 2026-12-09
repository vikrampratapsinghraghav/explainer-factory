"""JSON lines {"key", "text"} on stdin -> one <out-dir>/<key>.wav per line.

Exit codes: 0 ok, 1 engine failure, 2 bad input.
"""

import argparse
import json
import re
import sys
from collections.abc import Callable, Iterable
from pathlib import Path
from typing import TextIO

from .engines import ENGINES, Engine, create_engine

# Keys become file names, so only hex is allowed (no path traversal).
KEY_RE = re.compile(r"^[a-f0-9]{8,64}$")


def parse_requests(lines: Iterable[str]) -> list[tuple[str, str]]:
    requests = []
    for number, line in enumerate(lines, start=1):
        if not line.strip():
            continue
        try:
            item = json.loads(line)
        except json.JSONDecodeError as error:
            raise ValueError(f"line {number}: not JSON ({error.msg})") from error
        key, text = item.get("key"), item.get("text")
        if not isinstance(key, str) or not KEY_RE.match(key):
            raise ValueError(f"line {number}: key must be 8-64 lowercase hex characters")
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"line {number}: text must be a non-empty string")
        requests.append((key, text))
    return requests


def main(
    argv: list[str] | None = None,
    stdin: TextIO | None = None,
    engine_factory: Callable[..., Engine] = create_engine,
) -> int:
    parser = argparse.ArgumentParser(prog="tts_cli", description=__doc__)
    parser.add_argument("--engine", required=True, choices=ENGINES)
    parser.add_argument("--model", required=True, help="voice model path")
    parser.add_argument("--voices", help="voices file (kokoro)")
    parser.add_argument("--voice", help="voice name (kokoro), e.g. af_heart")
    parser.add_argument("--out-dir", required=True)
    args = parser.parse_args(argv)

    try:
        # split on "\n" only: splitlines() also breaks on U+2028 etc., which JSON allows unescaped
        requests = parse_requests((stdin or sys.stdin).read().split("\n"))
    except ValueError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    try:
        options = {k: v for k, v in {"voices": args.voices, "voice": args.voice}.items() if v}
        engine = engine_factory(args.engine, model=args.model, **options)
        for key, text in requests:
            target = out_dir / f"{key}.wav"
            partial = out_dir / f"{key}.partial"
            engine.synthesize_to_wav(text, partial)
            # Rename only when complete, so the Node cache never sees a half-written clip.
            partial.replace(target)
    except Exception as error:  # noqa: BLE001 - report any engine failure to the caller
        print(f"error: {args.engine}: {error}", file=sys.stderr)
        return 1

    print(json.dumps({"written": len(requests)}))
    return 0
