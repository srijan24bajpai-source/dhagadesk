#!/bin/zsh
# Puts Razorpay TEST keys into the Vercel project "dhagadesk". Nothing is shown, logged or saved to disk.
set -e
cd "${0:A:h}/.."
# The app's Run button can start a shell that has not loaded nvm, so look in the usual places too.
path=($path /opt/homebrew/bin /usr/local/bin ${HOME}/.nvm/versions/node/*/bin(NOn))
command -v vercel >/dev/null || { echo "The vercel program was not found. Nothing was saved."; exit 1; }
grep -q '"projectName":"dhagadesk"' .vercel/project.json || { echo "Wrong project. Stopped."; exit 1; }
add() {
  local out
  if out=$(printf '%s' "$2" | vercel env add "$1" production --sensitive --force --yes 2>&1); then echo "Saved $1"; return; fi
  echo "Could not save $1. Vercel said:"; echo "${out//$2/[hidden]}" | tail -12; exit 1
}
if [[ "$1" == "--check" ]]; then add DD_DUMMY_CHECK dummyvalue; vercel env rm DD_DUMMY_CHECK production --yes >/dev/null 2>&1; echo "Saving works. The dummy was removed."; exit 0; fi
if [[ -n "$1" ]]; then
  # Razorpay's downloaded CSV. Values are matched by shape, never printed.
  [[ -f "$1" ]] || { echo "That file was not found. Nothing was saved."; exit 1; }
  words=(${(f)"$(tr -d '\r\357\273\277' < "$1" | tr ', \t";' '\n' | grep -E '^[A-Za-z0-9_]+$')"})
  ids=(${(M)words:#rzp_*}); secrets=()
  for w in $words; do [[ "$w" =~ '^[A-Za-z0-9]{20,40}$' ]] && secrets+=("$w"); done
  [[ ${#ids} == 1 && ${#secrets} == 1 ]] || { echo "Could not find exactly one key ID and one secret in that file. Nothing was saved. Run this without a file and paste them."; exit 1; }
  id=$ids[1]; secret=$secrets[1]
else
  read -r "id?Test key ID (starts rzp_test_): "
fi
[[ "$id" =~ '^rzp_test_[A-Za-z0-9]+$' ]] || { echo "That is not a test key ID. Nothing was saved."; exit 1; }
current=$(curl -s -m 10 https://srijanhub.vercel.app/api/config | grep -oE 'rzp_[a-z]+_[A-Za-z0-9]+' | head -1) || true
[[ "$id" != "$current" || "$2" == "--same" ]] || { echo "That is the key Srijan Hub already uses (the old account). Nothing was saved. Use the new file from the ASR account."; exit 1; }
[[ -n "$secret" ]] || { read -rs "secret?Test key secret (hidden as you paste): "; echo; }
[[ "$secret" =~ '^[A-Za-z0-9]{16,64}$' ]] || { echo "That secret does not look right. Nothing was saved."; exit 1; }
code=$(printf 'user = "%s:%s"\n' "$id" "$secret" | curl -s -o /dev/null -w '%{http_code}' -K - 'https://api.razorpay.com/v1/payments?count=1') || code=000
[[ "$code" == 200 ]] || { echo "Razorpay did not accept that key (code $code). Nothing was saved."; exit 1; }
add RAZORPAY_KEY_ID "$id"
add RAZORPAY_KEY_SECRET "$secret"
if vercel env ls production 2>/dev/null | grep -q LICENSE_SECRET; then echo "Kept the existing LICENSE_SECRET"; else add LICENSE_SECRET "$(openssl rand -hex 32)"; fi
unset secret
echo "Done. Tell Claude the test keys are added."
