#!/bin/sh
# Runs the headless tests of the client and of its web package. Arguments go to `blood test`.
#
# Blood 0.0.19 refuses inline assembly in a dependency's C code, and `ui` has some that is compiled
# only when desktop headers are installed. Hiding those headers selects its headless code instead.
set -eu
cd "$(dirname "$0")/.."
hide=""
for dir in /usr/include/xcb /usr/include/fontconfig /usr/include/webgpu; do
    if [ -d "$dir" ]; then hide="$hide --tmpfs $dir"; fi
done
if [ -z "$hide" ]; then exec blood test packages/client apps/web "$@"; fi
command -v bwrap >/dev/null || { echo "install bubblewrap to run these tests beside desktop headers" >&2; exit 1; }
# shellcheck disable=SC2086 # one word per argument is wanted
exec bwrap --dev-bind / / $hide blood test packages/client apps/web "$@"
