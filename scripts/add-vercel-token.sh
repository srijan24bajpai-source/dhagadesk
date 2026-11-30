#!/bin/zsh
# Stores a Vercel token as a private GitHub Actions secret. It is never shown or saved on this Mac.
path=($path /opt/homebrew/bin /usr/local/bin $HOME/bin)
command -v gh >/dev/null || { echo "The gh program was not found."; exit 1; }
read -rs "t?Paste the Vercel token (hidden): "; echo
[[ ${#t} -ge 20 && "$t" =~ '^[A-Za-z0-9_-]+$' ]] || { echo "That does not look like a token. Nothing was saved."; exit 1; }
code=$(printf 'header = "Authorization: Bearer %s"\n' "$t" | curl -s -o /dev/null -w '%{http_code}' -K - 'https://api.vercel.com/v9/projects/prj_FMLk0iWW2ZBy6UTDid7ReRbnNJ8N?teamId=team_Qq8IxcG1kwwRDZXEz938ADdz')
[[ "$code" == 200 ]] || { echo "Vercel did not accept that token for Srijan Hub (code $code). Nothing was saved."; exit 1; }
printf '%s' "$t" | gh secret set VERCEL_TOKEN --repo srijancreater/dhagadesk && echo "Done. Tell Claude the Vercel token is added."
