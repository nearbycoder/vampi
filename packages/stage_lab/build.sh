#!/bin/sh
# Builds the stage for the lab: dist/stage.wasm
set -eu
cd "$(dirname "$0")/../.."
if [ -x "$HOME/.blood/toolchains/v0.0.19/blood" ]; then export PATH="$HOME/.blood/toolchains/v0.0.19:$PATH"; elif ! command -v blood >/dev/null 2>&1; then export PATH="$PATH:$HOME/.blood/bin"; fi
node packages/stage/build.mjs
mkdir -p dist
blood build stage_lab --emit cdylib --target wasm32-unknown-unknown -o dist/stage.wasm
