#!/bin/bash
# tools/trials/run.sh <trial.js> [query] [game folder]: runs a trial inside the game (headless Chrome) and prints the lines it pushed to `out`.
# The same trial on two folders (the live version and the new one) gives the comparison.
F=$(realpath "$1"); D=$(mktemp -d); cd "${3:-$(dirname "$0")/../..}" && cp -r index.html touch-controls.js leagues.js body voice "$D/"
{ echo 'logSave=()=>{};setTimeout(()=>{const out=[],Q=new URLSearchParams(location.search);try{'; cat "$F"; echo '}catch(e){out.push("ERR "+e.stack)}const d=document.createElement("pre");d.id="po";d.textContent=out.join("\n")+"\n";document.body.appendChild(d)},50);'; } > "$D/trial.js"
sed -i 's|</body>|<script src="trial.js"></script></body>|' "$D/index.html"
nice -n 15 timeout 280 google-chrome --user-data-dir="$D/prof" --headless=new --disable-gpu --virtual-time-budget=90000 --dump-dom "file://$D/index.html?x&$2" 2>/dev/null | tr '\n' '\001' | sed -n 's/.*<pre id="po">\([^<]*\)<.*/\1/p' | tr '\001' '\n' | sed 's/&quot;/"/g;s/&gt;/>/g;s/&lt;/</g;s/&amp;/\&/g'
rm -rf "${D:?}"
