#!/usr/bin/env bash
# On a Mac of GitHub: puts the owner's certificate in a keychain of its own, and says to the next steps what to sign and notarize with.
# CERTIFICATE, CERTIFICATE_PASSWORD, NOTARY_KEY, NOTARY_KEY_ID and NOTARY_ISSUER come from the secrets of the repository.
set -euo pipefail
if [ -z "$CERTIFICATE" ]; then echo "::notice::No certificate, so the app is signed ad hoc"; exit 0; fi
chain="$RUNNER_TEMP/sign.keychain-db" lock=$(uuidgen)
printf %s "$CERTIFICATE" | base64 --decode > "$RUNNER_TEMP/sign.p12"
security create-keychain -p "$lock" "$chain"
security set-keychain-settings -lut 3600 "$chain"
security unlock-keychain -p "$lock" "$chain"
security import "$RUNNER_TEMP/sign.p12" -k "$chain" -P "$CERTIFICATE_PASSWORD" -T /usr/bin/codesign
rm "$RUNNER_TEMP/sign.p12"
# Apple's certificate between its root and the owner's, which an export can leave out.
curl -fsS --retry 3 -o "$RUNNER_TEMP/g2.cer" https://www.apple.com/certificateauthority/DeveloperIDG2CA.cer
security import "$RUNNER_TEMP/g2.cer" -k "$chain" || true
security set-key-partition-list -S apple-tool:,apple: -s -k "$lock" "$chain" >/dev/null
security list-keychains -d user -s "$chain" login.keychain-db
id=$(security find-identity -v -p codesigning "$chain" | awk '/Developer ID Application/ { print $2; exit }')
[ -n "$id" ] || { echo "::error::The certificate is not a Developer ID Application one"; exit 1; }
echo "VAMPI_SIGN_ID=$id" >> "$GITHUB_ENV"
if [ -n "$NOTARY_KEY" ]; then
  (umask 077; printf %s "$NOTARY_KEY" > "$RUNNER_TEMP/notary.p8")
  { echo "VAMPI_NOTARY_KEY=$RUNNER_TEMP/notary.p8"; echo "VAMPI_NOTARY_KEY_ID=$NOTARY_KEY_ID"; echo "VAMPI_NOTARY_ISSUER=$NOTARY_ISSUER"; } >> "$GITHUB_ENV"
fi
