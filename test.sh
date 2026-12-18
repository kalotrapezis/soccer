#!/bin/sh
# Παίζει αυτόματα ολόκληρους αγώνες σε headless Chrome και μετράει την «αίσθηση» (index.html?test).
# Χρήση: ./test.sh [σπόρος] [ενότητες, π.χ. testV5h,testV3b]   → PASS/FAIL και οι αριθμοί.  Κωδικός εξόδου: 0 = όλα καλά, 1 = απέτυχε, 2 = δεν βγήκε αποτέλεσμα.
cd "$(dirname "$0")" || exit 2
q=test; [ -n "$1" ] && q="test&seed=$1"; [ -n "$2" ] && q="$q&only=$2"
t0=$(date +%s%N)
out=$(google-chrome --headless=new --disable-gpu --virtual-time-budget=120000 --dump-dom "file://$PWD/index.html?$q" 2>/dev/null)
t1=$(date +%s%N)
res=$(printf '%s' "$out" | tr '\n' '\001' | sed -n 's/.*<pre id="testOut"[^>]*>\([^<]*\)<\/pre>.*/\1/p' | tr '\001' '\n' | sed 's/&gt;/>/g;s/&lt;/</g;s/&quot;/"/g;s/&amp;/\&/g')
if [ -z "$res" ]; then echo "Δεν βγήκε αποτέλεσμα (κόλλησε ή άργησε το τεστ)."; exit 2; fi
printf '%s\n' "$res"
echo "Πραγματικός χρόνος (μαζί με το άνοιγμα του Chrome): $(( (t1 - t0) / 1000000 )) ms"
case "$res" in PASS*) exit 0 ;; *) exit 1 ;; esac
