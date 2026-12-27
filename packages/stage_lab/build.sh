#!/bin/sh
# Builds the stage for the lab: dist/stage.wasm
set -eu
cd "$(dirname "$0")/../.."
command -v blood >/dev/null 2>&1 || export PATH="$PATH:$HOME/.blood/bin" # workspace.blood says which version
node packages/stage/build.mjs
mkdir -p dist
blood build stage_lab --emit cdylib --target wasm32-unknown-unknown -o dist/stage.wasm
