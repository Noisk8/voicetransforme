#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p dist
"${CLANG:-clang}" --target=wasm32 -O2 -fno-builtin -nostdlib dsp.c \
 -Wl,--no-entry -Wl,--allow-undefined -Wl,--export-memory \
 -Wl,--export=input -Wl,--export=output -Wl,--export=params -Wl,--export=init \
 -Wl,--export=process -Wl,--export=peak -Wl,--export=pitch_hz -o dist/voice.wasm
