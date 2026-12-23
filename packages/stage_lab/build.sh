#!/bin/sh
# Builds the stage for the lab: dist/stage.wasm
set -eu
cd "$(dirname "$0")/../.."
export PATH="$HOME/.blood/bin:$PATH"
node packages/stage/build.mjs
mkdir -p dist
blood build stage_lab --emit cdylib --target wasm32-unknown-unknown -o dist/stage.wasm
