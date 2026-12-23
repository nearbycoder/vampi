#!/usr/bin/env bash
# Builds the page drawer of lab/ref/client.mjs --native into dist/native. Linux only.
# With --dev it builds faster and draws slower.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export PATH="$HOME/.blood/bin:$PATH"
mkdir -p dist/native
# With DIRECT_LD off Blood links through clang too.
BLOOD_DIRECT_LD=0 BLOOD_CC=$(scripts/desktop-cc.sh "$(scripts/desktop-wgpu.sh)/lib") blood build vampi_lab.main "${1:---release}" -o dist/native/vampi_lab
