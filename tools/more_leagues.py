#!/usr/bin/env python3
# Six more leagues and sixteen national teams (the user, 2026-12-26), loaded by leagues.py. Short form: a team is its row for TEAMS,
# its English name, tactic, home ground, the strength of its best eleven and its outstanding men (archetype, side, overall); the rest of the
# twenty are filled in around the strength. Each man takes the build of a hand-made man of the same kind and close overall from
# leagues.py, moved to his own overall. Clubs follow a real one's colours, strength and kind of players; no real names anywhere.
# A national team is a country and its flag: no federation's badge, and its men are as invented as the rest.
import random, re

W = lambda s: dict(p.split('=') for p in s.split())
P = {
 'it': W('Μάρκο=Marco Λούκα=Luca Αντρέα=Andrea Ματέο=Matteo Φραντσέσκο=Francesco Αλεσάντρο=Alessandro Ντάβιντε=Davide Σιμόνε=Simone Στέφανο=Stefano Φεντερίκο=Federico Ρικάρντο=Riccardo Τζουζέπε=Giuseppe Αντόνιο=Antonio Τζιοβάνι=Giovanni Πάολο=Paolo Πιέτρο=Pietro Λορέντζο=Lorenzo Φάμπιο=Fabio Νίκολα=Nicola Εμανουέλε=Emanuele Βιντσέντζο=Vincenzo Ντομένικο=Domenico Εντοάρντο=Edoardo Τομάζο=Tommaso Τζάκομο=Giacomo Μίρκο=Mirko Κριστιάνο=Cristiano Ρενάτο=Renato'),
 'de': W('Λούκας=Lukas Φέλιξ=Felix Γιόνας=Jonas Πάουλ=Paul Τιμ=Tim Μορίτς=Moritz Γιαν=Jan Νίκλας=Niklas Φλόριαν=Florian Σεμπάστιαν=Sebastian Τομπίας=Tobias Στέφαν=Stefan Μάρτιν=Martin Αντρέας=Andreas Μίχαελ=Michael Γιούργκεν=Jürgen Ράλφ=Ralf Ούβε=Uwe Κλάους=Klaus Ματίας=Matthias Σβεν=Sven Όλιβερ=Oliver Ντένις=Dennis Φίλιπ=Philip Χένρικ=Henrik Λέον=Leon Έμιλ=Emil Βόλφγκανγκ=Wolfgang'),
 'fr': W('Πιέρ=Pierre Ζαν=Jean Λουί=Louis Ζιλ=Gilles Αντουάν=Antoine Νικολά=Nicolas Ζουλιέν=Julien Ματιέ=Mathieu Φρανσουά=François Ολιβιέ=Olivier Λοράν=Laurent Σεμπαστιάν=Sébastien Μπενουά=Benoît Γκιγιόμ=Guillaume Ετιέν=Étienne Ζερόμ=Jérôme Ρομπέρ=Robert Ζορζ=Georges Αλέν=Alain Τιερί=Thierry Σιμόν=Simon Λεό=Léo Αρτύρ=Arthur Κλεμάν=Clément Ρεμί=Rémi Ισμαήλ=Ismaël Μαρσέλ=Marcel Βινσέν=Vincent'),
 'nl': W('Γιαν=Jan Πιτ=Piet Κέις=Kees Βιμ=Wim Ντάαν=Daan Σεμ=Sem Λούκας=Lukas Μπραμ=Bram Τόμας=Thomas Ρούμπεν=Ruben Σταν=Stan Γιοστ=Joost Μάρτεν=Maarten Σάντερ=Sander Ρουντ=Ruud Χενκ=Henk Βίλεμ=Willem Τάις=Thijs Κουν=Koen Μπας=Bas Νιλς=Niels Γέρουν=Jeroen Πίτερ=Pieter Χανς=Hans Φλορίς=Floris Γκέρτ=Geert Λαρς=Lars Τομ=Tom'),
 'pt': W('Ζοάο=João Πέδρο=Pedro Μιγκέλ=Miguel Τιάγκο=Tiago Ντιόγκο=Diogo Ρούι=Rui Νούνο=Nuno Αντρέ=André Μπρούνο=Bruno Γκονσάλο=Gonçalo Ρικάρντο=Ricardo Πάουλο=Paulo Ζορζ=Jorge Λουίς=Luís Κάρλος=Carlos Αντόνιο=António Μάρκος=Marcos Ραφαέλ=Rafael Φίλιπε=Filipe Ντουάρτε=Duarte Βάσκο=Vasco Σίμαο=Simão Εντουάρντο=Eduardo Φάμπιο=Fábio Λεονάρντο=Leonardo Ματέους=Mateus Ρενάτο=Renato Βίτορ=Vítor'),
 'tr': W('Μεχμέτ=Mehmet Μουσταφά=Mustafa Αχμέτ=Ahmet Αλί=Ali Χουσεΐν=Hüseyin Χασάν=Hasan Ιμπραΐμ=İbrahim Οσμάν=Osman Γιουσούφ=Yusuf Μουράτ=Murat Ομέρ=Ömer Εμρέ=Emre Μπουράκ=Burak Τζεμ=Cem Κερέμ=Kerem Ντενίζ=Deniz Σελίμ=Selim Τολγκά=Tolga Ουμούτ=Umut Σερκάν=Serkan Ορχάν=Orhan Κεμάλ=Kemal Λεβέντ=Levent Τουράν=Turan Βολκάν=Volkan Ιλκέρ=İlker Ογούζ=Oğuz Μπαρίς=Barış'),
 'gr': W('Γιάννης=Yannis Γιώργος=Yorgos Νίκος=Nikos Δημήτρης=Dimitris Κώστας=Kostas Παναγιώτης=Panayotis Βασίλης=Vasilis Χρήστος=Christos Σπύρος=Spyros Θανάσης=Thanasis Μιχάλης=Michalis Στέλιος=Stelios Πέτρος=Petros Αντώνης=Antonis Μανώλης=Manolis Ηλίας=Ilias Λευτέρης=Lefteris Σταύρος=Stavros Άρης=Aris Φώτης=Fotis Μάρκος=Markos Λάμπρος=Lambros Ορέστης=Orestis Τάσος=Tasos'),
 'ma': W('Γιούσεφ=Youssef Χάσαν=Hassan Ομάρ=Omar Καρίμ=Karim Μεχντί=Mehdi Αμίν=Amine Ράσιντ=Rashid Σαΐντ=Said Μπιλάλ=Bilal Ανάς=Anas Χαλίντ=Khalid Ταρίκ=Tarik Ιντρίς=Idris Ναμπίλ=Nabil Ζακαρία=Zakaria Αντίλ=Adil Γιασίν=Yassin Μουνίρ=Mounir Φαρίντ=Farid Ρέντα=Reda Σαμίρ=Samir Τζαμάλ=Jamal Ουαλίντ=Walid Ισάμ=Issam'),
 'sn': W('Μαμαντού=Mamadou Μούσα=Moussa Ιμπραΐμα=Ibrahima Ουσμάν=Ousmane Αμαντού=Amadou Σέικου=Cheikhou Αμπντουλάι=Abdoulaye Μπάμπα=Baba Πάπε=Pape Λαμίν=Lamine Αλιού=Aliou Μπούμπα=Bouba Ντέμπα=Demba Ισά=Issa Σαλίφ=Salif Μαλίκ=Malick Ομάρου=Oumarou Φοντέ=Fodé Σεντού=Seydou Ταπά=Tapa Μοντού=Modou Μπιράμ=Biram Γιόρο=Yoro Ασάν=Assane'),
 'jp': W('Χιρόσι=Hiroshi Κέντα=Kenta Νάοκι=Naoki Σότα=Shota Ρίο=Ryo Γιούτα=Yuta Τάρο=Taro Τζίρο=Jiro Κεν=Ken Μακότο=Makoto Τακέσι=Takeshi Ακίρα=Akira Κόζι=Koji Σατόσι=Satoshi Ντάικι=Daiki Χαρούκι=Haruki Κάιτο=Kaito Χικάρου=Hikaru Μασάτο=Masato Νομπού=Nobu Σιν=Shin Τομόγια=Tomoya Γιόσι=Yoshi Τέτσου=Tetsu'),
}
# league: names, then teams | shirt shorts stripes stripe-colour [second shirt, shorts] | English | tactic | ground | strength | men
CLUBS = [
('it', '''
Μπλε-μαύροι Μιλάνου | #1f4fb0 #111111 2 #111111 | Milan Blue-Blacks | 1 1 5 | 3 | 85 | poacherΚ89 b2bΚ87 fbattΑ86 cbpassΚ86 playmkrΚ86 gkΚ86
Κοκκινόμαυροι Μιλάνου | #c4202c #ffffff 3 #111111 | Milan Red-Blacks | 1 2 7 | 3 | 82 | wingfwΑ87 gkΚ87 playmkrΚ84 b2bΚ84 fbattΔ82
Ασπρόμαυροι Τορίνου | #f4f4f4 #f4f4f4 3 #111111 #16264f #16264f | Turin White-Blacks | 2 0 5 | 3 | 82 | wingfwΑ85 stopperΚ86 anchorΚ83 targetΚ84
Γαλάζιοι Βεζούβιου | #3fa4e6 #ffffff 1 #ffffff | Vesuvius Sky Blues | 0 2 8 | 5 | 83 | b2bΚ86 targetΚ84 stopperΚ85 playmkrΚ84 fbattΔ84
Βυσσινί Ρώμης | #8e1f2f #ffffff 2 #f3b229 | Rome Clarets | 3 1 6 | 5 | 81 | wingfwΔ85 stopperΚ84 anchorΚ83 gkΚ85
Γαλανοί Ρώμης | #8fcdf2 #ffffff 1 #ffffff #1b2a4a #1b2a4a | Rome Light Blues | 1 2 7 | 5 | 79 | wingfwΑ82 cbpassΚ81 b2bΚ81
Μπλε Μπέργκαμο | #1e5fb8 #111111 3 #111111 | Bergamo Blues | 1 1 5 | 2 | 80 | wingfwΑ84 b2bΚ83 fbattΔ81
Μοβ Τοσκάνης | #6a2c91 #6a2c91 1 #ffffff | Tuscany Violets | 0 0 5 | 1 | 78 | poacherΚ83 gkΚ83 playmkrΚ79'''),
('de', '''
Κόκκινοι Μονάχου | #dc1f2e #dc1f2e 1 #ffffff | Munich Reds | 0 2 8 | 3 | 87 | targetΚ91 wingfwΔ90 b2bΚ86 playmkrΚ88 anchorΚ87 stopperΚ86 gkfeetΚ86
Κίτρινοι Ρουρ | #ffe21a #111111 2 #111111 | Ruhr Yellows | 1 1 7 | 3 | 82 | targetΚ85 gkΚ86 cbpassΚ85 wingfwΑ82 b2bΚ82
Κόκκινοι Ρήνου | #e32221 #111111 2 #111111 | Rhine Reds | 0 1 8 | 1 | 82 | fbattΑ85 poacherΚ84 playmkrΚ83 stopperΚ83
Λευκοί Σαξονίας | #f4f4f4 #d01f3c 1 #d01f3c #16244f #16244f | Saxony Whites | 1 2 7 | 1 | 81 | wingfwΑ83 fbattΑ83 cbpassΚ82 targetΚ80
Μαυροκόκκινοι Μάιν | #1c1c1c #1c1c1c 2 #d81e2c #f4f4f4 #1c1c1c | Main Black-Reds | 3 1 6 | 3 | 79 | wingfwΑ81 stopperΚ80 targetΚ80
Λευκοί Σβαβίας | #f4f4f4 #f4f4f4 1 #d81e2c #d81e2c #d81e2c | Swabia Whites | 0 0 5 | 5 | 80 | poacherΚ83 playmkrΚ82 fbattΑ81
Κόκκινοι Μέλανα Δρυμού | #c8102e #111111 1 #111111 | Black Forest Reds | 2 0 5 | 7 | 78 | wingfwΑ80 stopperΚ79 anchorΚ79
Πράσινοι Βέζερ | #14a05a #ffffff 2 #ffffff | Weser Greens | 1 0 7 | 6 | 77 | playmkrΚ79 b2bΚ78 wingfwΔ78'''),
('fr', '''
Μπλε Παρισιού | #14306b #14306b 1 #d81e2c | Paris Blues | 0 2 8 | 3 | 88 | wingfwΔ91 wingfwΑ89 playmkrΚ90 b2bΚ88 fbattΔ89 fbattΑ87 cbpassΚ87 gkfeetΚ85
Λευκοί Προβηγκίας | #f6f6f6 #f6f6f6 1 #35a7df #1d3b66 #1d3b66 | Provence Whites | 1 2 7 | 1 | 81 | wingfwΔ85 poacherΚ81 stopperΚ82 anchorΚ82
Κόκκινοι Ριβιέρας | #e0222d #f4f4f4 1 #f4f4f4 | Riviera Reds | 3 2 6 | 1 | 80 | wingfwΔ82 b2bΚ82 fbattΔ81 poacherΚ80
Λευκοί Ροδανού | #f4f4f4 #f4f4f4 1 #1f3f9a #a01c32 #a01c32 | Rhône Whites | 0 1 8 | 6 | 79 | playmkrΚ83 anchorΚ80 wingfwΑ80
Κόκκινοι Φλάνδρας | #d2202f #1b2a5c 1 #1b2a5c | Flanders Reds | 1 0 5 | 0 | 79 | b2bΚ81 stopperΚ81 wingfwΔ79
Κιτρινοκόκκινοι Αρτουά | #ffd21a #111111 3 #d81e2c | Artois Red-Yellows | 2 0 5 | 5 | 78 | stopperΚ81 anchorΚ80 fbattΔ79
Κόκκινοι Βρετάνης | #d8232f #111111 2 #111111 | Brittany Reds | 1 1 7 | 7 | 78 | wingfwΔ80 poacherΚ79 cbpassΚ78
Κοκκινόμαυροι Κυανής Ακτής | #cf1f2b #111111 3 #111111 | Azure Coast Red-Blacks | 3 0 6 | 6 | 77 | targetΚ79 fbattΔ78 wingfwΑ78'''),
('nl', '''
Λευκοί Άμστερνταμ | #f6f6f6 #f6f6f6 1 #d2122e #1b3a7a #1b3a7a | Amsterdam Whites | 0 2 8 | 3 | 79 | wingfwΑ81 cbpassΚ81 playmkrΚ81 targetΚ79
Κόκκινοι Βραβάντης | #e01e26 #f4f4f4 3 #f4f4f4 | Brabant Reds | 1 2 7 | 1 | 81 | wingfwΔ84 b2bΚ83 playmkrΚ82 targetΚ80
Κοκκινόλευκοι Ρότερνταμ | #dc1f2e #111111 1 #f6f6f6 | Rotterdam Red-Whites | 1 1 5 | 5 | 80 | poacherΚ82 anchorΚ80 stopperΚ81 fbattΔ81
Κόκκινοι Ένσχεντε | #d4132c #d4132c 1 #ffffff | Enschede Reds | 3 0 6 | 0 | 75 | playmkrΚ77 poacherΚ77 gkΚ76
Κόκκινοι Άλκμααρ | #dd2230 #f4f4f4 2 #1c1c1c | Alkmaar Reds | 0 1 8 | 7 | 75 | targetΚ78 b2bΚ77 fbattΔ76
Κοκκινόλευκοι Ουτρέχτης | #cc1f2f #f4f4f4 2 #f4f4f4 | Utrecht Red-Whites | 2 0 5 | 0 | 74 | stopperΚ76 fbattΑ76 wingfwΔ74
Μπλε Φρισλανδίας | #2358b5 #f4f4f4 3 #f4f4f4 | Friesland Blues | 1 0 7 | 4 | 71 | wingfwΔ74 b2bΚ72
Πράσινοι Χρόνινγκεν | #1aa15a #f4f4f4 2 #f4f4f4 | Groningen Greens | 3 0 6 | 7 | 71 | poacherΚ73 cbpassΚ73'''),
('pt', '''
Κόκκινοι Λισαβόνας | #e01b22 #f4f4f4 1 #f4f4f4 | Lisbon Reds | 1 2 7 | 3 | 82 | targetΚ84 stopperΚ84 b2bΚ82 gkfeetΚ84 wingfwΔ82
Πράσινοι Λισαβόνας | #128a4e #111111 3 #f4f4f4 | Lisbon Greens | 0 2 8 | 6 | 83 | poacherΚ84 anchorΚ84 wingfwΔ85 cbpassΚ83 playmkrΚ84
Μπλε Ντόουρο | #1f5fc4 #1f5fc4 3 #ffffff | Douro Blues | 1 1 5 | 1 | 82 | gkΚ86 targetΚ83 b2bΚ83 wingfwΑ82
Κόκκινοι Μίνιο | #d11f2d #f4f4f4 1 #f4f4f4 | Minho Reds | 1 0 7 | 5 | 78 | wingfwΑ80 playmkrΚ80 fbattΔ78
Λευκοί Γκιμαράες | #f4f4f4 #f4f4f4 1 #1c1c1c #1c1c1c #1c1c1c | Guimarães Whites | 2 0 5 | 0 | 74 | b2bΚ76 stopperΚ76
Κίτρινοι Ατλαντικού | #ffdc2a #1f4fa0 1 #1f4fa0 | Atlantic Yellows | 3 0 6 | 4 | 71 | wingfwΔ74 playmkrΚ73
Πρασινόλευκοι Άβε | #1c9b57 #f4f4f4 3 #f4f4f4 | Ave Green-Whites | 0 0 5 | 7 | 70 | poacherΚ73 fbattΑ71
Κόκκινοι Αζορών | #da2430 #da2430 2 #f4f4f4 | Azores Reds | 2 1 5 | 2 | 71 | gkΚ75 stopperΚ73'''),
('tr', '''
Κιτρινοκόκκινοι Βοσπόρου | #f8a81c #c8102e 1 #c8102e | Bosphorus Red-Yellows | 1 2 7 | 3 | 83 | targetΚ88 wingfwΑ83 gkΚ85 anchorΚ83 stopperΚ83
Κίτρινοι Βοσπόρου | #ffe32a #ffffff 3 #1b2a6b | Bosphorus Yellows | 0 1 8 | 6 | 81 | playmkrΚ83 poacherΚ82 stopperΚ83 gkΚ84 wingfwΔ81
Ασπρόμαυροι Βοσπόρου | #f6f6f6 #1c1c1c 3 #1c1c1c #1c1c1c #1c1c1c | Bosphorus White-Blacks | 1 1 5 | 1 | 79 | targetΚ82 anchorΚ80 playmkrΚ80
Βυσσινί Μαύρης Θάλασσας | #7d1f3f #7d1f3f 2 #58b4e5 | Black Sea Clarets | 3 1 6 | 1 | 77 | targetΚ80 gkΚ79 wingfwΔ77
Πορτοκαλί Βοσπόρου | #f47b20 #1f2f66 1 #1f2f66 | Bosphorus Oranges | 0 0 5 | 4 | 75 | poacherΚ78 cbpassΚ75
Κόκκινοι Ριζούντας | #1f9a58 #1f4fa0 2 #1f4fa0 | - | 2 0 5 | 6 | 71 | b2bΚ73 fbattΑ73
Κιτρινοκόκκινοι Καππαδοκίας | #f7c81e #c8202c 2 #c8202c | Cappadocia Red-Yellows | 3 0 6 | 5 | 70 | wingfwΔ73 stopperΚ72
Πράσινοι Ικονίου | #158f4b #f4f4f4 1 #f4f4f4 | Konya Greens | 2 1 5 | 4 | 71 | stopperΚ73 anchorΚ73'''.replace('Κόκκινοι Ριζούντας', 'Πράσινοι Ριζούντας').replace('| - |', '| Rize Greens |')),
]
# country | flag, names (0, 1: the Spanish and the English list of leagues.py) | shirts | tactic | ground | strength | men
NATIONS = ['''
Ελλάδα | gr gr | #f6f6f6 #f6f6f6 1 #0d5eaf #0d5eaf #0d5eaf | 2 0 5 | 4 | 79 | poacherΚ82 fbattΑ82 stopperΚ81 gkΚ81 wingfwΔ79
Ισπανία | es 0 | #c60b1e #1b2a5c 1 #ffc400 | 0 2 8 | 3 | 88 | wingfwΔ91 anchorΚ90 playmkrΚ89 wingfwΑ87 cbpassΚ86 fbattΑ86 gkfeetΚ87
Αγγλία | en 1 | #f6f6f6 #1b2a5c 1 #1b2a5c #c8202c #ffffff | 1 2 7 | 1 | 87 | targetΚ91 b2bΚ89 playmkrΚ87 wingfwΔ88 b2bΚ87 gkfeetΚ85 cbpassΚ85
Ιταλία | it it | #1f6fc4 #f6f6f6 1 #ffffff | 2 0 5 | 5 | 84 | gkΚ90 cbpassΚ87 b2bΚ86 fbattΑ85 targetΚ83
Γερμανία | de de | #f6f6f6 #111111 1 #111111 #1f5a46 #1f5a46 | 1 2 7 | 3 | 85 | playmkrΚ89 playmkrΚ88 fbattΔ86 stopperΚ85 poacherΚ84
Γαλλία | fr fr | #1c3a86 #ffffff 1 #ffffff | 3 1 6 | 1 | 89 | poacherΚ92 wingfwΔ91 cbpassΚ87 anchorΚ87 wingfwΑ88 fbattΑ86 gkΚ87
Ολλανδία | nl nl | #f36c21 #f6f6f6 1 #ffffff #1b2a5c #1b2a5c | 0 1 8 | 6 | 85 | stopperΚ89 b2bΚ87 anchorΚ86 fbattΔ85 wingfwΑ84
Πορτογαλία | pt pt | #a5142a #146a3a 1 #146a3a | 1 1 5 | 1 | 86 | fbattΑ88 b2bΚ89 playmkrΚ88 cbpassΚ87 wingfwΑ86 targetΚ84''', '''
Βραζιλία | br pt | #ffdf1a #1f4fb0 1 #1a8a44 #1f4fb0 #ffffff | 1 2 7 | 3 | 87 | wingfwΑ90 wingfwΔ88 gkΚ88 stopperΚ88 anchorΚ85 poacherΚ85
Αργεντινή | ar 0 | #86c5ee #111111 3 #ffffff #1f2a5a #1f2a5a | 0 2 8 | 5 | 87 | poacherΚ88 playmkrΚ88 b2bΚ88 gkΚ88 stopperΚ87 wingfwΔ88
Ουρουγουάη | uy 0 | #5fb4e5 #111111 1 #ffffff #f6f6f6 #111111 | 2 0 5 | 0 | 82 | b2bΚ88 stopperΚ84 targetΚ83 anchorΚ83
Κολομβία | co 0 | #fcd116 #1f3a8a 1 #ce1126 #1f2a5a #1f2a5a | 1 1 7 | 2 | 82 | wingfwΑ87 fbattΔ83 playmkrΚ82 stopperΚ82
ΗΠΑ | us 1 | #f6f6f6 #1b2a5c 1 #b22234 #1b2a5c #1b2a5c | 3 1 6 | 1 | 79 | wingfwΑ83 b2bΚ81 fbattΑ81 poacherΚ79
Μαρόκο | ma ma | #c1272d #146a3a 1 #146a3a | 3 2 6 | 5 | 83 | fbattΔ89 gkfeetΚ84 playmkrΚ83 targetΚ82 anchorΚ82
Σενεγάλη | sn sn | #f6f6f6 #f6f6f6 1 #00853f #14824a #14824a | 1 0 5 | 4 | 81 | poacherΚ83 stopperΚ83 b2bΚ82 gkΚ83 wingfwΑ83
Ιαπωνία | jp jp | #1b2f7a #f6f6f6 1 #ffffff | 0 1 8 | 6 | 80 | wingfwΑ83 wingfwΔ83 anchorΚ81 fbattΔ80 playmkrΚ81''']
SLOTS = ['gkΚ', 'gkfeetΚ', 'fbattΔ', 'fbdefΔ', 'stopperΚ', 'cbpassΚ', 'stopperΚ', 'cbpassΚ', 'fbattΑ', 'fbdefΑ', 'anchorΚ', 'b2bΚ', 'playmkrΚ', 'b2bΚ', 'anchorΚ', 'wingfwΔ', 'wingfwΑ', 'poacherΚ', 'targetΚ', 'wingfwΔ']
ZONE = lambda a: 'G' if a[:2] == 'gk' else 'D' if a in ('fbatt', 'fbdef', 'stopper', 'cbpass') else 'M' if a in ('anchor', 'b2b', 'playmkr', 'winger') else 'F'

def rows(S, men, names, donors, r):
    """twenty rows in the form of leagues.py: his stars, then the slots nobody fills"""
    star = [re.match(r'([a-z0-9]+?)([ΚΔΑ])(\d+)$', m).groups() for m in men.split()]
    slots, out = [(x[:-1], x[-1]) for x in SLOTS], []
    for a, side, v in star:
        same = [i for i, x in enumerate(slots) if ZONE(x[0]) == ZONE(a)]
        i = min(same, key=lambda i: (slots[i] != (a, side), slots[i][1] != side, i))
        slots.pop(i); out.append((a, side, int(v)))
    need = {'G': 1, 'D': 4, 'M': 4, 'F': 2}   # the eleven (4-4-2); the stars hold some of its places
    for a, side, _ in star: need[ZONE(a)] -= 1
    left = 11 - len(star); mean = (S * 11 - sum(v for _, _, v in out)) / max(1, left)
    for a, side in slots:
        z = ZONE(a); first = need[z] > 0; need[z] -= 1
        out.append((a, side, round(min(S + 1, mean) + r.uniform(-1.2, 1.2)) if first else S - r.randint(4, 9)))
    used, res = set(), []
    nos = iter(r.sample([n for n in range(2, 21) if n != 12], 18)); nm = iter(r.sample(sorted(names), 20))
    gk = sorted([x for x in out if ZONE(x[0]) == 'G'], key=lambda x: -x[2])
    for a, side, L in gk + [x for x in out if ZONE(x[0]) != 'G']:
        near = sorted((d for d in donors[a] if d['id'] not in used), key=lambda d: abs(d['L'] - L) + (3 if d['side'] != side else 0))[:6]
        d = r.choice(near); used.add(d['id']); k = L - d['L']
        six = [max(30, min(95, v + k + r.randint(-2, 2))) for v in d['six']]
        tw = ' '.join(f'{n}{max(52, min(95, int(v) + k + r.randint(-1, 1)))}' for n, v in d['tw'] if n != 'pow' or a not in ('stopper', 'cbpass'))   # one hand-made defender hits it very hard; his copies would all be hidden strikers
        foot = 'Α' if side == 'Α' and r.random() < .75 or side == 'Κ' and r.random() < .2 else 'Δ'
        no = (1 if not res else 12) if ZONE(a) == 'G' else next(nos)
        res.append(f"{a} {side} {L} | {' '.join(map(str, six))} | {d['h'] + r.randint(-2, 2)} {r.randint(19, 34)} {foot} {d['wf']} | {tw} | {next(nm)} {no}")
    return '\n'.join(res)

def build(hand, pools):
    """hand: the LEAGUES of leagues.py. Gives (rows of the same form, home grounds, English words)"""
    donors = {}
    for ti, (_, _, _, txt) in enumerate(hand):
        for n, row in enumerate(txt.strip().split('\n')):
            A, six, B, tw, _ = [x.strip() for x in row.split('|')]; a, side, L = A.split(); h, _, _, u, w = B.split()
            donors.setdefault(a, []).append({'id': (ti, n), 'side': side, 'L': int(L), 'six': [int(x) for x in six.split()], 'h': int(h), 'wf': u + ' ' + w, 'tw': re.findall(r'([a-z]+)(\d+)', tw)})
    P[0], P[1] = pools; out, home, en = [], [], {}
    def team(name, kit, name_en, tac, ground, S, men, pool, flag):
        k = kit.split(); row = [name, k[0], k[1], int(k[2]), k[3], k[4:6] or None, flag]
        while row[-1] is None: row.pop()
        r = random.Random(7000 + len(out)); out.append((row, name_en, [int(x) for x in tac.split()], rows(int(S), men, P[pool], donors, r), int(S))); home.append(int(ground))
        for g, e in P[pool].items(): en.setdefault(g, e)
    for pool, txt in CLUBS:
        for l in txt.strip().split('\n'):
            n, kit, e, tac, g, S, men = [x.strip() for x in l.split('|')]; team(n, kit, e, tac, g, S, men, pool, None)
    EN = {'Ελλάδα': 'Greece', 'Ισπανία': 'Spain', 'Αγγλία': 'England', 'Ιταλία': 'Italy', 'Γερμανία': 'Germany', 'Γαλλία': 'France', 'Ολλανδία': 'Netherlands', 'Πορτογαλία': 'Portugal',
          'Βραζιλία': 'Brazil', 'Αργεντινή': 'Argentina', 'Ουρουγουάη': 'Uruguay', 'Κολομβία': 'Colombia', 'ΗΠΑ': 'USA', 'Μαρόκο': 'Morocco', 'Σενεγάλη': 'Senegal', 'Ιαπωνία': 'Japan'}
    for txt in NATIONS:
        for l in txt.strip().split('\n'):
            n, fp, kit, tac, g, S, men = [x.strip() for x in l.split('|')]; f, p = fp.split(); team(n, kit, EN[n], tac, g, S, men, int(p) if p.isdigit() else p, f)
    return out, home, en
