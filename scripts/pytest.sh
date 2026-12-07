#!/bin/sh
# Runs the Python TTS CLI tests with the package venv if present, else system python3.
set -e
cd "$(dirname "$0")/../packages/voice/python"
if [ -x .venv/bin/python ]; then PY=.venv/bin/python; else PY=${PYTHON:-python3}; fi
exec "$PY" -m pytest -q
