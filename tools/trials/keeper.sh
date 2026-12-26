#!/bin/bash
# tools/trials/keeper.sh [game folder] [tries] : the shots with the keeper, about 100 for each hold, distance and level apart; two at a time
D=$(dirname "$0"); F=$(realpath "${1:-$D/../..}"); N=${2:-100}
{ for d in 8 14 20 26; do for h in .1 .2 .3 .45; do echo "h=$h&d=$d&n=$N"; done; done           # power and distance
  for d in 10 18; do for s in 64 90; do echo "h=.25&d=$d&s=$s&n=$N"; done; for k in 55 90; do echo "h=.25&d=$d&k=$k&n=$N"; done; echo "h=.25&d=$d&w=50&n=$N"; done; } |   # the shooter, the keeper, from an angle
xargs -P 2 -I{} "$D/run.sh" "$D/keeper.js" {} "$F" | sort
