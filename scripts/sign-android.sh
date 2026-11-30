#!/bin/zsh
# Builds and signs the Play bundle. You choose the password; it is never saved or shown.
set -e
cd "${0:A:h}/.."
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
path=(/opt/homebrew/bin /usr/local/bin ${HOME}/.nvm/versions/node/*/bin(NOn) "$JAVA_HOME/bin" $path)
KS="${SRIJANHUB_KEYSTORE:-$HOME/keystores/srijanhub/upload.jks}"
if [[ ! -f "$KS" ]]; then
  echo "No upload key yet. Choose a password of 6 or more characters and keep it safe. You need it for every update."
  mkdir -p "${KS:h}"; chmod 700 "${KS:h}"
  keytool -genkeypair -keystore "$KS" -alias upload -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Srijan Hub, O=ASR Services Private Limited, C=IN"
  chmod 600 "$KS"
fi
node scripts/build.mjs --android
(cd android && ./gradlew --no-daemon -q clean bundleRelease)
OUT="android/app/build/outputs/bundle/release/srijanhub-signed.aab"
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$KS" -signedjar "$OUT" android/app/build/outputs/bundle/release/app-release.aab upload
jarsigner -verify "$OUT" | grep -q 'jar verified' && echo "Signed: $PWD/$OUT"
echo "Back up $KS and its password somewhere safe."
