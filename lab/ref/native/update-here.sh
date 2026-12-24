#!/usr/bin/env bash
# Makes this checkout one that looks for new versions on this machine. Only for a copy that is thrown away: it changes the source.
#   update-here.sh key FILE              a new key in FILE, whose other half the app knows from then on
#   update-here.sh version 9.9.9 [FILE]  the next build is that version, and with FILE knows that key
set -euo pipefail
cd "$(dirname "$0")/../../.."
release=packages/renew/release.blood
change() { sed -E "$1" "$2" > "$2.new" && mv "$2.new" "$2"; }
know() {
    local half
    half=$(node -e 'const c = require("node:crypto"); console.log(c.createPublicKey(require("node:fs").readFileSync(process.argv[1])).export({ format: "der", type: "spki" }).subarray(-32).toString("hex"))' "$1")
    change "s|^(priv const FROM: str = ).*|\1\"http://127.0.0.1:18977\"|; s|^(priv const KEY: str = ).*|\1\"$half\"|; s|^(priv const PROTO: str = ).*|\1\"=http\"|" $release
}
case $1 in
    key)
        node -e 'const c = require("node:crypto"); require("node:fs").writeFileSync(process.argv[1], c.generateKeyPairSync("ed25519").privateKey.export({ format: "pem", type: "pkcs8" }), { mode: 0o600 })' "$2"
        know "$2" ;;
    version)
        if [ -n "${3:-}" ]; then know "$3"; fi
        for f in $release packages/coven/you.blood; do change "s|^(pub const VERSION: str = ).*|\1\"$2\"|" $f; done ;;
esac
