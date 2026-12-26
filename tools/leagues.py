#!/usr/bin/env python3
# The Spanish and the English league: 2 × 8 invented teams, 20 men each. See PLAN.md «Two more leagues».
# Each team follows a real club's colours, strength and kind of players; no real names anywhere, not even here.
# Run: python3 tools/leagues.py  ->  leagues.js (loaded by index.html). Weights, attributes and styles come from
# squads.py; importing it also writes tools/squads.js again, the same bytes.
import json, os, random, re
from squads import ATTR, BODY, BALL, DEF, GK, OVW, STYLE, ATTACKERS, ARCH, ORDER, role, ov

CAP = 96   # 97-100: nobody, ever
# The man's row: archetype, side, overall | pace shooting passing dribbling defending physical (a keeper: dive hands kick
# reflexes speed positioning) | height age foot, weak foot usage and accuracy | what stands out | name, number.
# TEAMS row: name, shirt, shorts, emblem stripes, stripe colour, second kit (none: white with his shirt's colour)
NAMES = [
 {'Πάμπλο': 'Pablo', 'Χαβιέρ': 'Javier', 'Σέρχιο': 'Sergio', 'Κάρλος': 'Carlos', 'Μιγκέλ': 'Miguel', 'Ντιέγο': 'Diego', 'Αντριάν': 'Adrián', 'Ραούλ': 'Raúl', 'Ρουμπέν': 'Rubén', 'Ιβάν': 'Iván', 'Αϊτόρ': 'Aitor', 'Χόρχε': 'Jorge', 'Ούγο': 'Hugo', 'Αλεχάντρο': 'Alejandro', 'Φερνάντο': 'Fernando', 'Ραφαέλ': 'Rafael', 'Ενρίκε': 'Enrique', 'Τομάς': 'Tomás', 'Λουίς': 'Luis', 'Εμίλιο': 'Emilio', 'Μανουέλ': 'Manuel', 'Φρανθίσκο': 'Francisco', 'Μάριο': 'Mario', 'Νικολάς': 'Nicolás', 'Γκιγιέρμο': 'Guillermo', 'Χουάν': 'Juan', 'Βίκτορ': 'Víctor', 'Σαντιάγο': 'Santiago', 'Μπόρχα': 'Borja', 'Πέδρο': 'Pedro', 'Χοσέ': 'José', 'Ισμαέλ': 'Ismael', 'Άνχελ': 'Ángel', 'Ρικάρντο': 'Ricardo', 'Εστέμπαν': 'Esteban', 'Λορένθο': 'Lorenzo', 'Μαρτίν': 'Martín', 'Ροντρίγο': 'Rodrigo', 'Ιγνάθιο': 'Ignacio', 'Ντομίνγκο': 'Domingo', 'Αντρές': 'Andrés', 'Χουλιάν': 'Julián', 'Φελίπε': 'Felipe', 'Σαλβαδόρ': 'Salvador', 'Ρομπέρτο': 'Roberto', 'Ερνέστο': 'Ernesto', 'Χοακίν': 'Joaquín'},
 {'Τζακ': 'Jack', 'Χάρι': 'Harry', 'Τζορτζ': 'George', 'Όλιβερ': 'Oliver', 'Τσάρλι': 'Charlie', 'Τόμας': 'Thomas', 'Τζέιμς': 'James', 'Γουίλιαμ': 'William', 'Χένρι': 'Henry', 'Άρθουρ': 'Arthur', 'Όσκαρ': 'Oscar', 'Έντουαρντ': 'Edward', 'Φρέντι': 'Freddie', 'Άλφι': 'Alfie', 'Σαμ': 'Sam', 'Μαξ': 'Max', 'Μπεν': 'Ben', 'Λουκ': 'Luke', 'Άνταμ': 'Adam', 'Ντάνιελ': 'Daniel', 'Τζο': 'Joe', 'Μάθιου': 'Matthew', 'Ράιαν': 'Ryan', 'Νέιθαν': 'Nathan', 'Κάλουμ': 'Callum', 'Τζέικ': 'Jake', 'Άντριου': 'Andrew', 'Ρόμπερτ': 'Robert', 'Πίτερ': 'Peter', 'Στίβεν': 'Stephen', 'Σάιμον': 'Simon', 'Κέβιν': 'Kevin', 'Μπράιαν': 'Brian', 'Κρεγκ': 'Craig', 'Γκάρεθ': 'Gareth', 'Σον': 'Sean', 'Φίλιπ': 'Philip', 'Χιου': 'Hugh', 'Τόμπι': 'Toby', 'Έλιοτ': 'Elliott', 'Γκρέιαμ': 'Graham', 'Ντάρεν': 'Darren', 'Μαρκ': 'Mark', 'Τζέρεμι': 'Jeremy', 'Άντονι': 'Anthony', 'Κόνορ': 'Connor', 'Στιούαρτ': 'Stuart', 'Τζόναθαν': 'Jonathan'}]
LEAGUES = [
 (['Λευκοί Μαδρίτης', '#f6f6f6', '#ffffff', 1, '#d8a92a', ['#1f2a5a', '#1f2a5a']], 'Madrid Whites', [1, 2, 7], '''
gk Κ 90 | 87 89 77 90 47 90 | 199 34 Α 2 2 |  | Χουάν 1
gkfeet Κ 80 | 79 79 78 81 36 79 | 191 27 Δ 2 2 |  | Σαντιάγο 12
fbatt Δ 83 | 81 69 73 79 77 88 | 189 30 Δ 2 2 | hdr84 jmp86 sta90 | Σέρχιο 2
fbatt Δ 84 | 74 73 90 79 77 73 | 180 28 Δ 3 3 | crs95 hps95 fk91 cur92 lps89 pow85 | Τομάς 16
stopper Κ 84 | 78 54 70 73 85 82 | 185 28 Δ 2 2 | jmp88 | Ρικάρντο 19
stopper Κ 84 | 78 40 66 68 85 86 | 195 27 Δ 2 2 | str91 hdr86 | Άνχελ 18
cbpass Κ 81 | 73 54 72 72 81 76 | 196 21 Δ 3 3 | lps83 hps86 hdr82 | Βίκτορ 8
fbdef Α 85 | 75 63 79 79 83 77 | 174 28 Α 2 2 | sta92 agg86 | Μανουέλ 5
fbatt Α 81 | 85 66 77 79 74 82 | 185 23 Α 2 2 |  | Ισμαέλ 4
anchor Κ 84 | 74 71 79 77 82 81 | 189 26 Δ 3 3 | int89 hps84 str86 | Νικολάς 15
b2b Κ 87 | 91 83 83 81 82 84 | 181 28 Δ 2 3 | pow94 sta95 spd90 | Φερνάντο 10
b2b Κ 90 | 79 87 83 88 80 86 | 185 23 Δ 3 4 | mov93 ctl92 sta91 hdr83 | Φελίπε 9
b2b Κ 81 | 79 67 81 83 79 80 | 181 24 Α 2 2 | tck85 | Ιβάν 7
playmkr Κ 83 | 77 79 86 85 54 58 | 174 21 Α 1 2 | pow87 fk88 cur90 | Εμίλιο 13
playmkr Κ 84 | 51 78 85 88 72 64 | 173 32 Α 2 2 | sta90 bal91 ctl92 | Ντιέγο 17
wingfw Α 89 | 92 84 81 92 30 70 | 175 26 Δ 3 3 | acc95 dri94 bal85 | Χοακίν 14
poacher Κ 91 | 96 91 80 92 29 75 | 178 28 Δ 3 4 | spd96 acc96 fin94 pow90 hdr72 | Μιγκέλ 3
wingfw Δ 84 | 94 77 75 87 47 69 | 181 20 Δ 3 3 | acc93 str74 | Ντομίνγκο 11
wingfw Α 84 | 86 76 80 87 33 62 | 173 25 Δ 3 4 |  | Αντρές 6
target Κ 77 | 78 76 61 68 39 79 | 194 21 Δ 2 2 | hdr84 str82 | Εστέμπαν 20'''),
 (['Κυανέρυθροι Καταλονίας', '#a5203f', '#1c3f94', 3, '#1c4aa0', ['#f4d03a', '#a5203f']], 'Catalonia Blue-Reds', [0, 2, 8], '''
gkfeet Κ 86 | 84 85 80 87 47 84 | 192 25 Δ 3 3 |  | Ισμαέλ 1
gk Κ 81 | 79 78 75 81 36 81 | 196 36 Δ 2 2 |  | Ραούλ 12
fbdef Δ 85 | 81 54 75 78 82 84 | 181 28 Δ 2 2 | jmp90 sta88 | Μπόρχα 19
fbatt Δ 83 | 85 72 85 86 78 71 | 183 32 Δ 4 4 | crs88 dri87 | Γκιγιέρμο 20
cbpass Κ 86 | 77 43 70 76 85 81 | 183 19 Δ 3 3 | lps90 hps89 int90 | Ντιέγο 16
cbpass Κ 85 | 80 58 78 75 85 82 | 183 25 Δ 3 3 | lps86 | Ρικάρντο 18
stopper Κ 79 | 73 40 66 70 82 71 | 187 30 Δ 3 3 | int84 | Χόρχε 10
fbatt Α 82 | 89 53 76 80 78 69 | 175 23 Α 2 2 | spd93 acc92 | Χοακίν 6
fbdef Α 79 | 73 54 74 71 80 80 | 186 24 Α 2 2 |  | Ιβάν 11
anchor Κ 90 | 62 77 86 81 86 80 | 190 30 Δ 3 3 | lps94 hps91 int91 pow88 ctl90 rd92 | Ενρίκε 2
playmkr Κ 90 | 76 76 88 91 77 76 | 174 24 Δ 3 4 | ctl95 dri92 lps95 sta90 rd78 int82 | Νικολάς 5
playmkr Κ 86 | 76 70 85 83 77 77 | 181 29 Δ 3 3 | lps91 dri88 sta86 tck74 | Ρουμπέν 8
b2b Κ 85 | 81 85 81 85 63 73 | 174 23 Δ 3 3 | pow90 mov91 sta90 | Ούγο 15
b2b Κ 83 | 75 67 79 85 67 70 | 174 22 Δ 2 2 | agg93 sta90 tck78 | Εστέμπαν 4
playmkr Κ 84 | 73 80 81 85 52 58 | 180 28 Δ 3 4 | mov88 fin84 | Τομάς 9
wingfw Δ 90 | 86 83 86 94 37 61 | 181 19 Α 2 3 | dri96 cur95 crs91 lps88 acc92 | Ερνέστο 14
wingfw Α 88 | 92 87 86 88 54 75 | 177 30 Α 2 2 | fin90 mov94 pow89 fk88 sta93 crs89 | Ντομίνγκο 13
wingfw Α 82 | 90 77 76 81 50 70 | 184 25 Δ 3 3 | sta90 spd93 | Σαντιάγο 3
wingfw Δ 82 | 96 81 71 82 35 70 | 180 24 Α 2 2 | spd95 acc94 | Άνχελ 7
poacher Κ 80 | 78 78 75 85 40 69 | 175 29 Δ 3 3 | dri86 agg80 | Χουλιάν 17'''),
 (['Κόκκινοι Μαδρίτης', '#cf2230', '#1f3a8a', 3, '#ffffff'], 'Madrid Reds', [1, 2, 4], '''
gk Κ 88 | 84 89 80 88 45 85 | 189 33 Δ 3 3 |  | Αντρές 1
gkfeet Κ 81 | 79 83 73 83 45 81 | 191 32 Δ 2 2 |  | Σέρχιο 12
fbatt Δ 85 | 91 80 80 82 78 82 | 185 31 Δ 3 3 | sta95 spd92 pow87 | Βίκτορ 20
fbatt Α 85 | 72 76 87 86 71 64 | 172 31 Α 2 2 | fk95 crs92 cur93 pow88 | Μιγκέλ 16
stopper Κ 82 | 64 47 63 63 82 81 | 185 28 Δ 2 2 | agg95 tck89 | Αντριάν 19
cbpass Κ 83 | 77 67 75 74 84 84 | 188 29 Α 3 3 | hdr87 hps84 crs74 pow76 | Χοακίν 5
stopper Κ 81 | 65 39 60 64 80 79 | 186 30 Δ 2 2 |  | Κάρλος 13
cbpass Κ 81 | 80 57 72 75 80 83 | 189 23 Δ 2 2 | spd82 jmp86 | Χόρχε 7
anchor Κ 83 | 70 77 77 76 81 85 | 185 27 Δ 2 2 | agg90 pow85 | Σαλβαδόρ 3
b2b Κ 83 | 81 72 77 82 76 78 | 180 23 Δ 2 3 | sta90 | Λουίς 10
playmkr Κ 80 | 50 71 85 78 76 76 | 177 34 Δ 3 3 | spd52 acc52 hps87 crs85 rd80 sta82 | Άνχελ 18
playmkr Κ 83 | 79 75 84 81 65 68 | 175 25 Δ 3 4 | crs87 fk86 hps87 | Αϊτόρ 2
b2b Κ 80 | 74 68 74 78 80 77 | 186 25 Δ 2 2 | int84 | Ντομίνγκο 6
winger Δ 82 | 91 76 74 80 56 82 | 173 24 Δ 2 2 | sta95 agg90 str78 | Μάριο 17
winger Δ 80 | 73 77 81 83 52 64 | 174 25 Α 1 2 | cur87 crs86 fk84 | Ραφαέλ 9
poacher Κ 86 | 85 87 82 86 58 76 | 169 26 Δ 3 3 | fin90 sta92 fk87 pow89 rd62 | Ρικάρντο 4
target Κ 83 | 74 84 70 75 37 83 | 195 31 Α 2 2 | str92 hdr86 pow88 | Ούγο 8
wingfw Α 83 | 86 82 72 84 33 67 | 173 29 Δ 4 4 | dri87 acc89 | Φελίπε 15
poacher Κ 81 | 80 81 72 82 40 71 | 177 26 Δ 3 3 | mov88 pen88 | Ισμαέλ 11
wingfw Α 70 | 79 69 65 71 30 54 | 177 25 Α 2 2 |  | Τομάς 14'''),
 (['Κόκκινοι Βισκάγιας', '#dc2a2a', '#1c1c1c', 2, '#ffffff'], 'Biscay Reds', [2, 0, 5], '''
gk Κ 85 | 85 81 76 84 49 82 | 191 29 Δ 2 2 | kick82 | Ροντρίγο 1
gkfeet Κ 70 | 71 69 63 72 34 69 | 190 23 Δ 2 2 |  | Ραούλ 12
fbatt Δ 77 | 81 46 72 74 70 76 | 182 27 Δ 2 2 | crs82 | Αντρές 20
fbatt Δ 75 | 82 63 70 71 68 76 | 179 23 Δ 2 2 |  | Φρανθίσκο 8
stopper Κ 82 | 75 49 61 69 82 82 | 183 27 Δ 2 2 | agg89 jmp86 | Μαρτίν 16
cbpass Κ 83 | 52 53 77 70 86 80 | 191 32 Α 3 3 | lps86 hps89 hdr86 spd56 | Γκιγιέρμο 3
stopper Κ 79 | 64 50 72 66 83 74 | 182 31 Δ 2 2 | int85 | Τομάς 11
stopper Κ 77 | 65 43 53 58 79 78 | 186 26 Δ 2 2 | str84 | Φελίπε 5
fbatt Α 79 | 76 67 75 74 77 82 | 181 36 Α 2 2 | pow84 sta80 | Βίκτορ 18
playmkr Κ 79 | 51 65 78 79 74 69 | 174 33 Δ 3 3 | tck74 rd77 agg82 | Εστέμπαν 17
b2b Κ 79 | 76 71 75 78 78 79 | 178 23 Δ 2 2 | sta91 pow82 | Αντριάν 9
anchor Κ 77 | 67 62 72 74 76 75 | 179 25 Δ 2 2 |  | Χουλιάν 19
playmkr Κ 82 | 76 79 81 84 68 82 | 187 26 Δ 3 3 | mov88 hdr78 str79 fin83 | Άνχελ 2
anchor Κ 72 | 62 54 66 67 73 74 | 177 23 Α 2 2 |  | Ιβάν 4
wingfw Δ 80 | 91 79 73 76 46 84 | 187 32 Δ 2 2 | spd93 sta92 str85 | Μάριο 7
wingfw Α 84 | 93 78 79 86 36 67 | 182 24 Δ 4 3 | acc95 dri90 crs86 | Χοακίν 14
target Κ 78 | 70 77 73 77 51 78 | 188 30 Δ 2 2 |  | Φερνάντο 15
wingfw Α 79 | 81 77 78 80 66 67 | 174 31 Δ 4 4 | pow84 | Χαβιέρ 6
wingfw Δ 76 | 85 72 69 78 45 66 | 177 24 Α 2 2 |  | Ρομπέρτο 13
target Κ 72 | 67 70 59 68 34 83 | 192 25 Δ 2 2 | str90 | Ραφαέλ 10'''),
 (['Πράσινοι Ανδαλουσίας', '#0f9a4a', '#ffffff', 3, '#ffffff'], 'Andalusia Greens', [0, 1, 7], '''
gkfeet Κ 79 | 77 77 77 78 42 77 | 192 29 Α 2 2 |  | Χοσέ 1
gk Κ 76 | 74 73 68 77 44 75 | 188 28 Δ 2 2 |  | Χοακίν 12
fbdef Δ 76 | 78 53 71 75 72 65 | 178 31 Δ 2 2 |  | Εστέμπαν 11
fbatt Δ 71 | 80 50 64 67 63 64 | 179 22 Δ 2 2 |  | Λουίς 13
stopper Κ 79 | 58 41 62 69 80 77 | 187 33 Δ 3 3 | int85 hps78 agg68 jmp68 | Ροντρίγο 17
stopper Κ 79 | 65 39 60 67 79 79 | 189 25 Α 2 2 | agg85 str85 spd70 | Ρομπέρτο 6
cbpass Κ 79 | 67 59 70 72 80 77 | 183 35 Δ 3 3 | hps84 lps82 | Γκιγιέρμο 15
cbpass Κ 76 | 79 39 64 72 76 76 | 184 23 Α 2 2 | spd80 | Μπόρχα 2
fbatt Α 77 | 88 50 69 76 70 75 | 168 27 Α 2 2 | spd90 sta88 | Ιβάν 18
anchor Κ 78 | 56 67 75 73 77 73 | 185 30 Α 2 2 | hps83 | Σαντιάγο 3
b2b Κ 81 | 65 76 83 79 75 72 | 177 30 Δ 3 4 | sta92 hps86 lps86 | Βίκτορ 10
b2b Κ 76 | 76 75 72 73 74 77 | 182 26 Δ 2 2 | pow88 | Αλεχάντρο 20
playmkr Κ 83 | 57 79 84 85 58 59 | 176 34 Δ 3 4 | ctl91 dri88 cur88 spd58 acc62 fk84 | Σέρχιο 9
playmkr Κ 80 | 75 77 81 80 68 69 | 178 30 Α 2 2 | hps86 | Λορένθο 19
playmkr Κ 79 | 60 70 82 84 71 69 | 179 30 Δ 3 3 | dri86 tck70 | Κάρλος 8
wingfw Δ 82 | 85 80 79 81 47 72 | 173 26 Α 1 2 | cur92 pow86 agg82 | Μιγκέλ 16
wingfw Α 81 | 89 74 74 85 38 71 | 178 25 Δ 2 3 | dri89 acc92 | Ραφαέλ 5
poacher Κ 79 | 82 79 74 80 46 78 | 175 27 Δ 2 3 | pow85 | Νικολάς 4
target Κ 79 | 74 78 65 77 44 74 | 186 24 Δ 3 3 | fin83 | Χουάν 7
wingfw Δ 76 | 81 77 74 74 68 70 | 176 30 Δ 2 2 | rd66 tck66 sta88 | Εμίλιο 14'''),
 (['Κίτρινοι Μεσογείου', '#ffd815', '#ffd815', 1, '#1f4fa0', ['#1f3f7a', '#1f3f7a']], 'Mediterranean Yellows', [3, 2, 6], '''
gk Κ 82 | 81 82 72 81 43 86 | 192 36 Δ 2 2 |  | Εμίλιο 1
gkfeet Κ 78 | 79 77 71 78 29 79 | 194 25 Δ 2 2 |  | Μιγκέλ 12
fbdef Δ 79 | 79 41 64 74 79 83 | 187 24 Δ 2 2 | agg89 | Πάμπλο 20
fbatt Δ 74 | 81 65 69 72 68 74 | 188 22 Δ 2 2 | hdr76 | Ισμαέλ 5
stopper Κ 79 | 66 48 72 70 79 75 | 186 28 Δ 2 2 | tck86 | Λορένθο 6
cbpass Κ 79 | 77 60 73 72 77 83 | 190 23 Α 2 2 | str84 | Μανουέλ 16
stopper Κ 76 | 56 40 59 68 77 77 | 189 25 Δ 2 2 | hdr84 | Ρουμπέν 19
fbatt Α 79 | 82 57 76 75 75 76 | 184 27 Α 2 2 | crs84 sta88 | Ραφαέλ 3
fbatt Α 80 | 82 76 77 80 76 73 | 177 25 Α 2 2 | pow85 | Μάριο 7
anchor Κ 80 | 73 73 74 77 79 81 | 188 27 Α 2 2 | pow88 str86 | Αντριάν 10
b2b Κ 79 | 60 73 74 75 77 76 | 187 30 Δ 3 3 | hdr82 | Χόρχε 9
winger Α 82 | 85 76 76 83 50 68 | 173 23 Δ 3 3 | dri88 mov85 | Ιβάν 13
winger Δ 77 | 89 70 67 77 67 73 | 184 27 Δ 2 2 | spd92 | Αϊτόρ 14
b2b Κ 73 | 70 63 70 74 68 73 | 180 22 Δ 2 2 |  | Πέδρο 15
playmkr Κ 69 | 65 57 69 71 59 61 | 180 20 Δ 2 2 |  | Μπόρχα 18
poacher Κ 81 | 71 82 77 79 47 72 | 180 34 Α 2 2 | fin89 pen86 acc70 | Ντιέγο 8
wingfw Δ 81 | 88 79 76 85 38 70 | 182 31 Α 1 2 | dri87 cur87 fk83 | Φερνάντο 17
poacher Κ 81 | 83 83 75 82 40 74 | 175 26 Δ 3 3 | dri86 fin86 | Ιγνάθιο 2
poacher Κ 80 | 81 82 78 81 60 66 | 179 33 Δ 3 3 | mov87 | Γκιγιέρμο 4
target Κ 72 | 86 72 55 66 30 68 | 185 26 Δ 2 2 | spd86 jmp82 | Χουλιάν 11'''),
 (['Μπλε Σαν Σεμπαστιάν', '#1f6fd0', '#ffffff', 2, '#ffffff'], 'San Sebastián Blues', [0, 0, 5], '''
gk Κ 82 | 81 78 81 82 44 80 | 191 31 Δ 2 2 | kick83 | Ραφαέλ 1
gk Κ 74 | 72 75 66 75 32 71 | 187 25 Δ 2 2 |  | Φρανθίσκο 12
fbdef Δ 77 | 76 54 71 72 78 75 | 177 24 Δ 2 2 | agg88 tck83 | Φερνάντο 5
cbpass Κ 78 | 71 64 74 71 77 80 | 182 29 Δ 2 2 | sta82 | Χοακίν 7
stopper Κ 79 | 67 39 57 67 79 78 | 186 20 Δ 2 2 | hdr84 | Γκιγιέρμο 16
cbpass Κ 74 | 48 41 52 56 75 70 | 183 25 Α 2 2 |  | Χόρχε 19
stopper Κ 77 | 69 39 58 58 78 76 | 194 21 Δ 2 2 |  | Αντριάν 4
fbatt Α 78 | 80 74 78 80 71 66 | 170 26 Α 2 2 | crs88 dri84 fk83 | Μπόρχα 2
fbdef Α 73 | 72 57 67 73 71 69 | 176 29 Α 2 2 |  | Σαντιάγο 17
anchor Κ 78 | 71 61 70 71 74 81 | 188 24 Δ 2 2 | int83 | Ερνέστο 6
b2b Κ 78 | 68 75 75 77 78 80 | 183 28 Δ 2 2 | str86 hdr80 | Χοσέ 8
playmkr Κ 79 | 71 76 81 77 72 70 | 181 29 Δ 3 3 | pen87 pow84 sta86 | Τομάς 14
playmkr Κ 77 | 76 73 76 78 69 73 | 184 24 Α 2 2 | pow87 | Ενρίκε 18
b2b Κ 76 | 65 66 73 77 73 71 | 180 24 Δ 2 2 |  | Ιγνάθιο 11
playmkr Κ 73 | 70 68 73 75 63 60 | 178 23 Α 2 2 |  | Ρομπέρτο 9
wingfw Δ 81 | 84 75 75 84 44 64 | 172 25 Α 3 3 | dri89 acc90 ctl87 | Σαλβαδόρ 20
poacher Κ 84 | 70 87 81 85 46 73 | 181 29 Α 2 2 | pen95 fin90 mov91 acc74 spd72 | Χαβιέρ 15
wingfw Α 79 | 85 75 74 81 36 71 | 177 25 Δ 3 3 |  | Βίκτορ 10
wingfw Α 80 | 81 83 76 78 36 68 | 180 30 Δ 3 3 | pow91 | Μανουέλ 3
target Κ 76 | 75 74 64 69 31 74 | 185 22 Δ 2 2 | hdr81 | Ντομίνγκο 13'''),
 (['Ασπρόμαυροι Τούρια', '#f6f6f6', '#1c1c1c', 2, '#f08a1d', ['#1c1c1c', '#f08a1d']], 'Turia White-Blacks', [2, 0, 4], '''
gk Κ 78 | 75 75 73 77 35 77 | 189 33 Δ 2 2 |  | Χουλιάν 1
gkfeet Κ 72 | 72 70 68 72 39 71 | 193 23 Δ 2 2 |  | Ντομίνγκο 12
fbdef Δ 77 | 77 57 69 77 73 74 | 173 29 Δ 2 2 | agg91 | Κάρλος 2
fbatt Δ 77 | 75 52 70 73 77 73 | 182 23 Δ 2 2 |  | Ραούλ 13
cbpass Κ 77 | 61 45 61 67 76 80 | 193 24 Δ 2 2 | hdr83 int81 hps74 | Γκιγιέρμο 18
stopper Κ 76 | 59 39 55 59 78 75 | 192 30 Δ 2 2 | str86 hdr84 jmp84 agg74 | Εστέμπαν 6
stopper Κ 76 | 63 40 47 60 76 82 | 192 26 Α 2 2 | sta82 lps68 | Ρουμπέν 9
fbatt Α 79 | 75 62 75 75 75 72 | 173 31 Α 2 2 | crs85 sta84 | Σέρχιο 19
fbatt Α 71 | 75 51 67 67 68 64 | 182 23 Α 2 2 |  | Μάριο 5
anchor Κ 78 | 43 63 71 68 77 72 | 184 32 Δ 2 2 | spd50 int86 rd85 | Αντριάν 11
b2b Κ 79 | 74 74 76 76 75 74 | 187 23 Δ 3 3 | pow85 dri82 | Φερνάντο 4
playmkr Κ 76 | 65 70 77 75 73 76 | 184 28 Δ 3 3 | pen88 hps82 | Σαντιάγο 20
b2b Κ 75 | 76 74 75 75 69 86 | 183 27 Δ 2 2 | str86 pow84 | Ρικάρντο 8
anchor Κ 73 | 74 56 63 69 70 81 | 184 29 Δ 2 2 | str84 | Φρανθίσκο 7
winger Α 78 | 80 72 74 75 53 58 | 176 33 Α 2 2 | crs85 sta88 | Νικολάς 14
playmkr Κ 77 | 73 70 75 80 49 54 | 171 23 Α 2 2 | dri85 | Ισμαέλ 17
poacher Κ 78 | 72 78 70 73 49 75 | 178 27 Δ 2 2 | agg88 hdr80 sta85 | Μαρτίν 3
target Κ 76 | 79 77 61 72 35 75 | 191 29 Α 2 2 |  | Ενρίκε 16
wingfw Α 76 | 83 76 70 76 44 67 | 178 29 Δ 3 4 | pow84 cur82 sta66 | Χόρχε 15
wingfw Δ 77 | 83 75 71 77 36 63 | 175 24 Α 2 2 | acc86 sta87 agg74 bal86 | Ραφαέλ 10'''),
 (['Κόκκινοι Βόρειου Λονδίνου', '#dc1f2e', '#ffffff', 2, '#ffffff'], 'North London Reds', [2, 2, 4], '''
gkfeet Κ 88 | 88 86 89 87 58 86 | 184 31 Δ 3 3 | kick94 | Έλιοτ 1
gk Κ 78 | 76 76 82 79 47 75 | 186 32 Δ 2 2 |  | Γκρέιαμ 12
fbdef Δ 84 | 77 47 77 78 83 78 | 178 25 Δ 3 3 | tck89 | Μάθιου 18
fbdef Δ 81 | 67 48 75 76 81 76 | 185 29 Δ 2 2 | crs82 | Άλφι 16
stopper Κ 89 | 64 45 64 65 91 83 | 189 29 Α 2 2 | hdr95 jmp93 str93 tck92 | Τόμπι 7
cbpass Κ 88 | 77 40 67 74 90 81 | 192 25 Δ 3 3 | rd95 int92 lps87 spd84 | Στίβεν 19
cbpass Κ 84 | 71 54 73 75 87 80 | 184 29 Δ 2 2 | spd82 | Σάιμον 11
fbdef Α 84 | 83 49 70 71 83 81 | 183 24 Α 2 2 | agg90 spd87 | Σαμ 9
fbatt Α 82 | 71 68 77 77 81 77 | 188 24 Α 2 2 | hdr82 | Τζο 14
anchor Κ 88 | 71 75 85 82 85 85 | 188 27 Δ 2 2 | sta95 fk90 crs91 int91 spd80 | Τζακ 20
b2b Κ 86 | 60 76 85 83 79 81 | 182 29 Δ 3 3 | lps91 agg90 sta91 | Όλιβερ 3
playmkr Κ 84 | 64 70 83 81 80 74 | 180 27 Δ 3 3 | lps90 rd84 int86 tck80 str72 | Άρθουρ 8
playmkr Κ 86 | 64 78 89 88 66 63 | 179 28 Α 2 2 | lps94 ctl93 cur88 sta89 | Τζορτζ 5
playmkr Κ 84 | 73 79 83 88 58 68 | 178 28 Δ 3 3 | dri91 pow88 fk88 | Τζέιμς 4
b2b Κ 82 | 52 78 79 78 82 78 | 188 30 Α 2 2 | hdr90 mov88 spd58 | Μαρκ 2
wingfw Δ 87 | 78 82 84 88 60 73 | 178 25 Α 2 2 | crs92 pen90 cur91 acc90 rd62 | Κρεγκ 13
target Κ 86 | 80 88 71 78 44 86 | 186 28 Δ 2 2 | fin91 str94 pow93 spd87 | Όσκαρ 15
wingfw Α 82 | 81 81 79 83 37 71 | 179 24 Δ 2 3 | pow85 | Τσάρλι 10
target Κ 83 | 69 80 77 81 48 71 | 194 27 Α 2 2 | hdr90 mov89 jmp87 | Τζέρεμι 17
wingfw Δ 81 | 88 74 73 83 45 68 | 183 24 Α 2 2 | acc91 | Ντάνιελ 6'''),
 (['Γαλάζιοι Μάντσεστερ', '#7cc0ec', '#ffffff', 1, '#ffffff'], 'Manchester Sky Blues', [0, 1, 6], '''
gk Κ 89 | 91 82 72 89 47 87 | 197 27 Δ 2 2 | kick74 | Νέιθαν 1
gkfeet Κ 80 | 81 78 80 84 55 74 | 189 34 Δ 3 3 |  | Ράιαν 12
fbatt Δ 83 | 87 71 81 79 78 74 | 184 28 Δ 2 2 | spd90 | Γκρέιαμ 17
stopper Κ 87 | 57 45 70 68 87 83 | 186 29 Δ 3 3 | rd93 tck92 agg90 | Τζορτζ 11
cbpass Κ 85 | 70 47 70 73 85 83 | 183 26 Δ 2 2 |  | Σον 4
cbpass Κ 85 | 79 70 76 78 85 83 | 184 24 Α 3 3 | hdr87 str88 | Άρθουρ 20
stopper Κ 82 | 87 40 65 68 82 81 | 186 22 Δ 2 2 | spd93 acc84 | Πίτερ 6
fbatt Α 81 | 85 52 75 83 77 69 | 179 25 Α 2 2 | dri87 | Σάιμον 5
fbatt Α 84 | 84 69 78 78 80 81 | 194 21 Α 2 2 | hdr85 mov82 | Έντουαρντ 3
anchor Κ 86 | 67 72 83 83 80 77 | 178 24 Δ 3 3 | tck90 sta93 lps88 | Τόμπι 10
b2b Κ 86 | 69 79 86 84 73 77 | 179 25 Δ 3 3 | hps93 lps92 pow87 mov85 | Κάλουμ 18
playmkr Κ 86 | 74 79 86 91 40 66 | 178 23 Α 4 4 | dri95 ctl92 crs90 lps88 | Μπράιαν 2
playmkr Κ 84 | 78 83 82 87 58 53 | 172 26 Α 2 3 | ctl91 pow89 mov87 | Κόνορ 15
playmkr Κ 81 | 56 73 80 82 74 69 | 177 32 Δ 3 3 | dri88 lps87 | Τσάρλι 14
anchor Κ 78 | 63 60 77 78 77 71 | 185 19 Δ 2 2 |  | Κέβιν 7
poacher Κ 91 | 86 92 71 80 46 89 | 195 26 Α 2 2 | fin96 pow95 mov95 str94 spd90 hdr88 acc82 agg87 | Άντονι 19
wingfw Δ 85 | 83 86 80 83 47 79 | 186 26 Δ 4 4 | pow91 str85 | Τόμας 9
wingfw Α 84 | 92 76 77 87 39 73 | 174 24 Δ 3 3 | acc96 dri94 bal92 spd91 | Λουκ 16
wingfw Α 82 | 79 76 77 86 55 69 | 180 26 Δ 3 3 | dri90 | Φίλιπ 13
wingfw Δ 73 | 85 67 67 76 40 59 | 177 22 Α 2 2 |  | Τζέιμς 8'''),
 (['Κόκκινοι Μέρσεϊ', '#d41030', '#d41030', 1, '#1aa08c'], 'Merseyside Reds', [3, 2, 7], '''
gkfeet Κ 87 | 85 88 81 86 50 85 | 193 34 Δ 3 3 | out93 | Άντριου 1
gk Κ 83 | 81 80 74 84 47 81 | 199 26 Δ 2 2 |  | Σαμ 12
fbatt Δ 81 | 95 63 74 81 71 61 | 171 26 Δ 2 2 | spd95 acc95 | Τζέιμς 16
fbdef Δ 78 | 70 41 70 70 81 73 | 188 29 Δ 2 2 |  | Γκρέιαμ 7
stopper Κ 88 | 70 59 73 71 90 86 | 196 35 Δ 3 3 | hdr94 str93 hps90 rd93 jmp90 | Τζορτζ 5
stopper Κ 80 | 79 54 65 59 79 82 | 191 27 Δ 2 2 | str89 hdr86 spd82 | Μάθιου 17
cbpass Κ 80 | 68 39 65 66 79 77 | 189 21 Δ 2 2 |  | Τζακ 20
fbatt Α 81 | 83 60 74 78 77 80 | 179 23 Α 2 2 | sta91 agg86 | Γκάρεθ 4
fbdef Α 76 | 79 56 73 72 75 71 | 178 30 Α 2 2 | crs84 | Λουκ 19
anchor Κ 85 | 78 75 81 82 81 81 | 190 24 Δ 3 3 | dri88 int89 | Μαξ 13
b2b Κ 86 | 83 84 85 85 73 77 | 187 26 Δ 3 3 | pow94 fk94 sta95 hps91 | Κάλουμ 15
playmkr Κ 84 | 61 81 82 82 76 75 | 176 28 Δ 3 3 | lps90 pen88 tck78 rd76 | Άρθουρ 9
playmkr Κ 86 | 77 78 85 88 53 62 | 176 23 Δ 3 4 | ctl94 lps91 dri91 | Φίλιπ 18
anchor Κ 77 | 56 68 72 75 79 70 | 179 33 Δ 2 2 | agg86 | Ρόμπερτ 10
playmkr Κ 71 | 68 56 67 72 59 58 | 180 19 Δ 2 2 |  | Τζέικ 2
poacher Κ 86 | 80 87 72 83 40 73 | 192 27 Δ 3 4 | fin92 mov91 dri86 spd86 hdr75 agg54 sta72 | Έλιοτ 11
poacher Κ 85 | 86 84 72 85 33 74 | 191 24 Δ 3 3 | hdr82 spd90 sta82 | Χένρι 14
wingfw Α 82 | 77 84 80 80 46 74 | 193 27 Δ 2 3 | pow89 cur88 hdr78 | Άντονι 6
wingfw Α 84 | 89 79 78 86 37 65 | 181 24 Δ 3 3 | acc92 dri89 | Άλφι 8
wingfw Δ 79 | 93 74 69 79 49 65 | 178 23 Δ 3 3 | spd95 | Ντάρεν 3'''),
 (['Μπλε Δυτικού Λονδίνου', '#1a4fbf', '#1a4fbf', 1, '#ffffff'], 'West London Blues', [3, 1, 6], '''
gk Κ 85 | 82 82 81 86 49 84 | 195 34 Δ 2 2 | hand88 | Μαρκ 1
gkfeet Κ 78 | 80 77 80 77 32 74 | 199 21 Δ 2 2 |  | Τζορτζ 12
fbatt Δ 84 | 77 71 82 79 84 83 | 181 27 Δ 2 2 | crs90 fk88 pow87 str84 | Μαξ 13
fbdef Δ 79 | 82 56 75 80 75 72 | 180 23 Δ 2 2 | crs83 | Μπράιαν 4
stopper Κ 82 | 86 45 61 66 83 82 | 189 26 Δ 2 2 | spd90 | Όλιβερ 18
cbpass Κ 82 | 67 42 71 72 80 77 | 186 23 Α 2 2 | lps87 hps87 | Έντουαρντ 19
stopper Κ 79 | 77 41 62 70 80 76 | 187 26 Δ 2 2 |  | Στίβεν 10
fbdef Α 78 | 86 41 70 74 77 75 | 183 20 Α 3 3 |  | Τζέικ 14
fbatt Α 78 | 85 71 75 76 74 77 | 175 28 Α 2 2 | sta89 | Τόμας 5
anchor Κ 87 | 69 67 77 82 83 83 | 179 25 Δ 2 2 | tck94 int93 sta93 agg90 | Κρεγκ 7
anchor Κ 80 | 66 51 75 79 76 71 | 182 22 Δ 2 2 |  | Τζο 16
playmkr Κ 86 | 74 82 85 86 49 64 | 189 24 Α 2 2 | pen95 fin89 ctl92 cur91 | Τζέρεμι 2
b2b Κ 84 | 76 81 82 85 66 78 | 186 24 Δ 3 3 | str89 pow90 dri88 | Μπεν 8
playmkr Κ 78 | 76 51 80 79 74 62 | 171 22 Α 2 2 |  | Σαμ 6
anchor Κ 77 | 54 71 80 75 75 72 | 183 36 Δ 3 3 | hps86 | Φρέντι 11
poacher Κ 83 | 77 83 73 83 37 75 | 185 25 Δ 3 3 | pen88 ctl88 hdr82 | Άρθουρ 17
wingfw Δ 81 | 92 76 77 83 41 69 | 171 26 Α 2 2 | spd92 crs86 | Στιούαρτ 3
wingfw Δ 81 | 89 77 74 85 33 58 | 176 19 Α 2 2 | dri91 acc92 | Όσκαρ 9
wingfw Α 76 | 91 73 67 83 28 54 | 174 22 Δ 3 3 | spd93 | Τόμπι 15
target Κ 79 | 53 83 74 76 45 76 | 184 36 Δ 2 3 | hdr86 spd66 acc62 | Σον 20'''),
 (['Κόκκινοι Μάντσεστερ', '#d81e2c', '#ffffff', 2, '#ffd23f'], 'Manchester Reds', [1, 2, 7], '''
gk Κ 82 | 80 84 77 82 46 83 | 192 24 Δ 2 2 | hand88 | Κρεγκ 1
gk Κ 75 | 75 73 70 76 47 75 | 189 36 Δ 2 2 |  | Άνταμ 12
fbatt Δ 79 | 78 63 73 75 73 77 | 183 27 Δ 3 3 | sta88 | Έλιοτ 6
fbdef Δ 80 | 73 64 75 79 78 71 | 183 29 Δ 3 3 |  | Τσάρλι 11
stopper Κ 82 | 35 58 69 66 83 82 | 194 33 Δ 2 2 | spd50 acc50 hdr94 str92 | Γκρέιαμ 20
cbpass Κ 82 | 67 59 77 75 83 76 | 175 28 Α 2 2 | agg94 lps88 hps86 hdr72 | Τόμπι 13
stopper Κ 82 | 60 59 66 67 81 82 | 188 27 Δ 3 3 | str90 | Κέβιν 7
stopper Κ 79 | 70 42 59 64 79 72 | 189 21 Δ 2 2 | int85 | Κάλουμ 8
fbdef Α 79 | 65 57 79 75 79 80 | 181 31 Α 2 2 | crs85 | Στίβεν 9
b2b Κ 82 | 67 69 77 83 78 75 | 179 21 Δ 3 3 | ctl88 dri87 | Χιου 3
playmkr Κ 89 | 66 86 92 86 67 74 | 179 32 Δ 3 4 | hps96 lps93 crs93 sta95 pow91 pen94 fk90 tck72 rd68 | Πίτερ 17
anchor Κ 80 | 69 71 76 79 81 78 | 180 22 Δ 2 2 | hdr76 pow80 agg84 | Στιούαρτ 16
playmkr Κ 84 | 53 79 86 80 75 71 | 177 29 Δ 3 4 | hps91 lps90 pow89 spd58 | Νέιθαν 4
anchor Κ 79 | 73 64 73 75 80 82 | 180 22 Α 2 2 | str87 | Ράιαν 18
winger Α 78 | 86 74 71 76 72 74 | 185 22 Α 2 2 | rd70 tck72 | Έντουαρντ 2
wingfw Δ 84 | 89 84 79 86 48 75 | 172 27 Α 3 3 | sta90 pow89 spd90 | Τζο 15
wingfw Α 84 | 78 85 78 83 43 73 | 184 27 Δ 3 3 | dri89 pow91 | Φρέντι 19
wingfw Α 82 | 91 84 77 82 32 68 | 186 29 Δ 3 3 | fk89 pow92 spd92 | Όσκαρ 10
target Κ 81 | 86 81 66 79 45 77 | 194 23 Δ 3 3 | pow91 jmp90 spd87 | Ρόμπερτ 14
wingfw Δ 80 | 84 75 73 83 55 52 | 172 24 Α 3 3 | dri88 | Μαξ 5'''),
 (['Λευκοί Βόρειου Λονδίνου', '#f6f6f6', '#1b2a5c', 1, '#1b2a5c', ['#1b2a5c', '#1b2a5c']], 'North London Whites', [3, 0, 6], '''
gkfeet Κ 78 | 76 75 75 76 45 76 | 189 23 Δ 3 3 |  | Άνταμ 1
gk Κ 75 | 76 75 75 77 47 75 | 190 37 Δ 2 2 |  | Κόνορ 12
fbatt Δ 82 | 75 71 82 79 77 74 | 177 27 Δ 2 3 | crs90 pow88 fk84 | Άρθουρ 8
stopper Κ 82 | 89 59 65 72 79 81 | 192 25 Α 2 2 | spd94 acc85 | Μαξ 17
cbpass Κ 81 | 53 46 75 68 81 80 | 189 26 Δ 2 2 | lps86 hps86 | Χένρι 16
cbpass Κ 79 | 56 42 72 70 82 79 | 186 29 Α 2 2 | hps86 | Μάθιου 4
stopper Κ 76 | 66 46 61 61 76 77 | 197 29 Δ 2 2 | hdr84 | Μπράιαν 10
fbatt Α 78 | 88 62 73 77 74 74 | 186 24 Α 2 2 | str81 | Ρόμπερτ 9
fbdef Α 78 | 71 62 76 76 75 73 | 179 32 Α 2 2 | crs87 sta83 | Χιου 14
anchor Κ 84 | 78 73 82 79 79 84 | 180 26 Δ 3 3 | sta93 agg89 pow86 | Όλιβερ 5
playmkr Κ 81 | 63 81 86 84 56 51 | 176 30 Δ 3 3 | fk90 crs88 hps88 cur89 | Τζο 11
playmkr Κ 80 | 73 75 78 82 60 64 | 178 23 Δ 3 3 | dri88 pow85 | Στίβεν 2
b2b Κ 79 | 67 73 79 79 73 73 | 179 22 Δ 3 3 | sta89 | Τσάρλι 20
b2b Κ 77 | 68 72 75 76 78 78 | 182 26 Δ 2 2 | sta94 agg89 | Στιούαρτ 7
anchor Κ 77 | 67 59 72 75 75 71 | 186 20 Δ 2 2 |  | Φρέντι 13
anchor Κ 78 | 58 67 76 76 78 70 | 187 29 Δ 3 3 |  | Μπεν 6
target Κ 79 | 68 77 66 74 40 73 | 187 29 Δ 2 2 | str84 mov84 fin84 | Έλιοτ 18
wingfw Δ 81 | 88 75 73 84 58 74 | 177 26 Α 2 2 | dri90 str79 bal87 | Τζακ 19
wingfw Α 77 | 86 79 69 79 29 63 | 184 21 Δ 3 3 | pow86 | Όσκαρ 15
wingfw Α 80 | 86 82 75 81 34 68 | 182 27 Δ 3 3 | pow89 fk87 | Κέβιν 3'''),
 (['Ασπρόμαυροι Τάιν', '#1c1c1c', '#1c1c1c', 3, '#ffffff'], 'Tyneside Black-Whites', [4, 0, 5], '''
gk Κ 77 | 73 75 73 76 26 73 | 199 24 Δ 2 2 |  | Άρθουρ 1
gk Κ 76 | 77 75 61 79 41 74 | 191 34 Δ 2 2 | kick60 out82 | Άλφι 12
fbatt Δ 79 | 81 50 70 78 75 71 | 183 24 Δ 2 3 | spd85 | Στιούαρτ 7
fbatt Δ 75 | 81 60 69 79 67 75 | 180 24 Δ 2 2 |  | Ράιαν 2
stopper Κ 80 | 67 44 67 69 80 79 | 193 25 Δ 2 2 | hdr85 | Κόνορ 11
stopper Κ 78 | 54 37 61 62 79 79 | 194 26 Α 2 2 | str85 | Λουκ 5
cbpass Κ 78 | 46 67 75 71 81 74 | 185 35 Δ 3 3 | hps86 pow86 lps82 spd52 | Όλιβερ 16
stopper Κ 76 | 39 39 64 60 78 83 | 200 34 Α 2 2 | hdr89 spd48 acc48 str88 | Χιου 10
fbatt Α 81 | 76 62 78 79 78 67 | 178 22 Α 2 2 | lps86 crs86 dri84 | Σαμ 14
b2b Κ 78 | 65 71 75 76 81 89 | 186 30 Δ 3 3 | str93 agg90 hdr82 | Κέβιν 20
anchor Κ 77 | 66 64 74 74 73 68 | 188 20 Δ 2 2 |  | Μαξ 9
anchor Κ 79 | 62 69 76 75 75 74 | 188 24 Δ 2 2 |  | Χάρι 4
b2b Κ 76 | 73 69 73 76 69 66 | 185 27 Δ 2 2 | spd84 sta87 | Γκρέιαμ 18
playmkr Κ 76 | 76 73 73 80 67 68 | 180 25 Δ 2 2 | dri83 | Χένρι 19
winger Δ 77 | 73 76 75 76 58 63 | 180 31 Δ 2 2 | crs86 pow82 | Τζέικ 8
wingfw Α 80 | 81 80 74 79 42 65 | 174 29 Δ 2 3 | fin86 pow86 | Σον 13
poacher Κ 77 | 77 80 69 76 28 69 | 176 30 Δ 3 3 | fin83 | Ντάρεν 6
target Κ 75 | 86 72 59 73 23 70 | 192 23 Δ 2 2 | spd87 str82 | Τόμπι 17
wingfw Δ 77 | 91 68 73 79 37 64 | 178 24 Δ 3 3 | spd94 acc90 | Μπράιαν 15
poacher Κ 76 | 84 75 69 76 32 67 | 183 21 Δ 3 3 |  | Ντάνιελ 3'''),
 (['Βυσσινί Μίντλαντς', '#6d1a3a', '#ffffff', 1, '#8cc8ee'], 'Midlands Clarets', [1, 1, 5], '''
gkfeet Κ 78 | 74 72 74 74 53 72 | 190 24 Δ 2 2 | kick86 | Τόμπι 1
gk Κ 75 | 76 71 69 74 41 77 | 195 35 Δ 2 2 |  | Ρόμπερτ 12
fbatt Δ 79 | 67 66 74 74 76 74 | 186 29 Δ 2 2 | pow84 sta88 | Τζέρεμι 5
fbdef Δ 76 | 77 48 65 72 73 71 | 184 29 Δ 2 2 | tck89 | Φρέντι 14
stopper Κ 76 | 48 50 70 65 76 70 | 188 32 Δ 3 3 | spd54 rd82 | Μαρκ 9
cbpass Κ 80 | 63 40 72 68 82 72 | 190 29 Α 2 2 | lps88 hps88 | Σάιμον 15
stopper Κ 75 | 59 43 65 63 74 74 | 189 24 Δ 2 2 |  | Ντάνιελ 13
stopper Κ 75 | 54 43 65 60 75 74 | 196 33 Α 2 2 | str88 hdr84 | Λουκ 11
fbatt Α 77 | 85 64 74 78 70 62 | 167 24 Α 2 2 | spd88 dri82 | Άρθουρ 10
anchor Κ 82 | 62 55 75 76 80 75 | 185 27 Δ 3 3 | int89 rd88 lps84 | Ράιαν 2
b2b Κ 81 | 67 78 79 81 77 82 | 177 32 Α 2 2 | str88 sta88 pow86 | Τζέικ 19
anchor Κ 79 | 70 67 72 73 78 80 | 194 25 Δ 2 2 | hdr87 str86 | Χάρι 3
playmkr Κ 78 | 63 77 78 81 65 58 | 171 29 Δ 3 3 | dri85 agg82 | Όσκαρ 17
b2b Κ 79 | 70 73 71 80 67 69 | 181 21 Δ 2 3 | dri85 | Πίτερ 18
anchor Κ 76 | 51 63 73 73 74 74 | 177 25 Δ 2 2 | tck84 agg89 sta86 | Μπράιαν 20
poacher Κ 81 | 79 80 66 80 39 76 | 187 25 Δ 3 3 | spd85 mov87 | Γκρέιαμ 16
target Κ 75 | 69 73 62 70 34 70 | 195 29 Δ 2 2 | hdr82 | Σον 4
wingfw Δ 76 | 80 75 64 76 31 61 | 177 20 Α 2 2 | fin82 | Γουίλιαμ 7
wingfw Α 75 | 83 75 71 77 34 50 | 181 22 Δ 3 3 | spd86 acc87 | Ντάρεν 6
wingfw Δ 70 | 79 64 63 75 31 58 | 179 18 Δ 3 3 |  | Χιου 8'''),
]

def base(arch, zone, side, L, six, h, r):
    P, S, C, D, V, F = six
    if zone == 'ΤΦ':
        a = {k: 45 + r.randint(0, 15) for k in BODY + BALL + DEF}
        a.update(dive=P, hand=S, kick=C, gref=D, gpos=F, out=L - (6 if arch == 'gk' else -3), spd=max(50, V), jmp=L - 6, str=L - 10, bal=L - 14, lps=C - 12, hps=C - 6)
        return a
    att, cb, mid, fb = arch in ATTACKERS, side == 'Κ' and zone == 'ΑΜ', zone == 'ΜΕ', side != 'Κ' and zone == 'ΑΜ'
    tall = h - 181
    a = {'spd': P, 'acc': P - .35 * tall, 'str': F + .3 * tall, 'bal': 74 - .7 * tall + .25 * (D - 75), 'jmp': 72 + .4 * (F - 72) + (6 if cb else 0),
         'sta': {'fbatt': 84, 'fbdef': 81, 'b2b': 86, 'anchor': 80}.get(arch, 73) + .4 * (L - 80),
         'ctl': D + 1, 'dri': D - (5 if cb else 0) + (2 if arch in ('winger', 'wingfw') else 0),
         'lps': C + (2 if mid else 0), 'hps': C + (1 if cb or mid else -3), 'crs': C + (3 if side != 'Κ' else -11 if cb else -4),
         'hdr': V - 1 + .3 * tall if cb else {'target': L + 3, 'poacher': L - 7}.get(arch, 62 + .7 * tall),
         'fin': 52 + .3 * (S - 40) if cb else S, 'pow': 62 + .5 * (S - 50) if cb else S + (1 if att else 4), 'cur': (S + C) / 2 + (2 if att else -2),
         'mov': L + 2 if zone == 'ΕΠ' else L - 1 if arch in ('winger', 'playmkr') else L - 6 if arch == 'b2b' else L - 12 if arch in ('anchor', 'fbatt') else 54,
         'rd': V + (8 if att and V < 60 else 0), 'int': V + (6 if att and V < 60 else -1), 'tck': V + (6 if att and V < 60 else 1), 'agg': (F + V) / 2 + (2 if not att else 6)}
    return {**{k: 40 for k in GK}, **a}

def man(row, r):
    A, six, B, tw, C = [x.strip() for x in row.split('|')]
    arch, side, L = A.split(); L = int(L); six = [int(x) for x in six.split()]
    h, age, foot, wfu, wfa = B.split(); h = int(h); name, no = C.split()
    zone = ARCH[arch][0]; tw = {k: int(v) for k, v in re.findall(r'([a-z]+)(\d+)', tw)}
    own = GK if zone == 'ΤΦ' else BODY + BALL + DEF
    a = base(arch, zone, side, L, six, h, r)
    m = {'role': role(zone, side), 'a': a}
    lo = lambda k: (30 if k in GK else 50) if zone != 'ΤΦ' else 50 if k in GK else 45
    lo2 = lambda k: 44 if k in DEF and arch in ATTACKERS else lo(k)
    if zone != 'ΤΦ': a.update(fk=(a['cur'] + a['fin']) / 2 - 5, pen=(a['fin'] + a['pow']) / 2 - 3)   # set pieces follow technique, unless his row says more
    for k in ATTR: a[k] += r.randint(-3, 3)
    a.update(tw)
    fix = set(tw)
    for _ in range(60):   # the trade attributes move together until the overall is his; what his row names stays; nobody is flat
        for k in ATTR: a[k] = max(lo2(k), min(CAP if k in own else 45 if k in GK else CAP, a[k]))
        for k in sorted(own, key=lambda k: -a[k])[:2]: a[k] = max(a[k], min(CAP, L + 5))
        d = L - ov(m)
        if abs(d) < .3: break
        for k in OVW[m['role']]:
            if k not in fix: a[k] += d
    m['a'] = {k: round(a[k]) for k in ATTR}
    w = round((h - 100) * (.88 if zone != 'ΤΦ' else .92) + (six[5] - 74) * .25 + r.randint(-1, 1))
    pos = zone if zone == 'ΤΦ' else side + zone
    m.update(zone=zone, ov=round(ov(m)), out=[pos, None, h, w, foot, 0, STYLE[arch], int(age), int(wfu), int(wfa), name, int(no)])
    assert sum(m['a'][k] >= m['ov'] + 4 for k in own) >= 2, (row, m['ov'], sorted(m['a'].values())[-3:])
    assert all(lo2(k) <= m['a'][k] <= CAP for k in own), row
    assert abs(m['ov'] - L) <= 1, (row, m['ov'])
    return m

def twins(sq):
    """two outfield mates less than 5.5 points apart on the ten attributes where they differ most (testLeagues asks for 5)"""
    of = [m['a'] for m in sq if m['zone'] != 'ΤΦ']
    return any(sum(sorted((abs(a[k] - b[k]) for k in ATTR if k not in GK), reverse=True)[:10]) < 55 for i, a in enumerate(of) for b in of[i + 1:])

if __name__ == '__main__':
    teams, squads, tac, en, names = [], [], {}, {}, {}
    import more_leagues
    more, home, en_more = more_leagues.build(LEAGUES, NAMES); want = {}
    for ti, (kit, name_en, tactic, rows, *S) in enumerate(LEAGUES + more):
        if S: want[kit[0]] = S[0]
        for again in range(50):   # a new team is dealt again until no man is a copy of a mate (the hand-made ones are as written)
            r = random.Random(3000 + ti + 1000 * again)
            sq = [man(x, r) for x in rows.strip().split('\n')]
            if not S or not twins(sq) and not any(m['role'] == 'ΚΑΜ' and m['a']['fin'] + m['a']['pow'] > 142 for m in sq): break   # nor is a centre-back a hidden striker (testPages)
        else: raise SystemExit(kit[0] + ': no good deal')
        sq.sort(key=lambda m: ORDER[m['zone']])
        assert len(sq) == 20 and len({m['out'][10] for m in sq}) == 20 and len({m['out'][11] for m in sq}) == 20, kit[0]
        assert [m['out'][11] for m in sq[:2]] == [1, 12], kit[0]
        for m in sorted(sq, key=lambda m: -m['ov'])[:4]: m['out'][5] = 1
        for m in sq: m['out'][1] = ' '.join(str(m['a'][k]) for k in ATTR)
        teams.append(kit); squads.append([m['out'] for m in sq]); tac[kit[0]] = tactic; en[kit[0]] = name_en
        top = sorted((m['ov'] for m in sq), reverse=True)
        print(f"{8 + ti:2} {kit[0]:28} best 11 {sum(top[:11]) / 11:.1f}  best {top[0]}  last {top[-1]}  best attribute {max(max(m['a'].values()) for m in sq)}")
    en.update({**en_more, **{g: e for pool in NAMES for g, e in pool.items()}})
    assert len({t[0] for t in teams}) == len(teams), 'two teams with one name'
    J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, '..', 'leagues.js'), 'w', encoding='utf-8') as f:
        f.write('// made by tools/leagues.py, do not edit by hand: the Spanish (teams 8-15) and the English league (16-23), six more (24-71) and the national teams (72-87), in the format of TEAMS, SQUADS and TAC_DEF in index.html;\n'
                '// a squad row ends with the name and the number, a team row may end with its second kit and, a national team, its flag; home: the home grounds from team 24; strength: the best eleven of the new teams, for the test\n')
        f.write('window.LEAGUES2={teams:[\n' + ',\n'.join(J(t) for t in teams) + '],\ntac:' + J(tac) + ',\nhome:' + J(home) + ',\nstrength:' + J(want) + ',\nen:' + J(en) + ',\nsquads:[\n' + ',\n'.join('[' + ',\n '.join(J(m) for m in s) + ']' for s in squads) + ']};\n')
