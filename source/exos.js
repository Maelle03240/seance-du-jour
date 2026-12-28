// Exercices, muscles et poses. Sol a y=200, le personnage regarde vers la droite.
// Pose : h=bassin, t=inclinaison du buste (0 debout, 90 a plat ventre, -90 sur le dos, 180 tete en bas),
// a/f=main et pied proches, a2/f2=main et pied eloignes, toe=angle du pied.
// v:'f' = vue de face : a et f sont [ecart au centre, y], en miroir.
const M = { pec:'Pectoraux', dos:'Dos', trap:'Haut du dos', epa:'Épaules', bic:'Biceps', tri:'Triceps', avb:'Avant-bras', abs:'Abdos', obl:'Taille (obliques)', lom:'Bas du dos', fes:'Fessiers', qua:'Cuisses avant', isc:'Cuisses arrière', mol:'Mollets' };
const SLOT = { squat:'Cuisses et fessiers', uni:'Une jambe à la fois', hinge:'Fessiers et arrière des cuisses', glut:'Fessiers ciblés', calf:'Mollets', tri:'Arrière des bras', bic:'Avant des bras', warm:'Échauffement', stretch:'Étirement', pushH:'Pousser devant', pushV:'Pousser au-dessus', pullV:'Tirer du haut', pullH:'Tirer vers soi', core:'Gainage', cardio:'Cardio', pull:'Objectif tractions', ls:'Objectif L-sit', hs:'Objectif handstand' };
const GEAR = { tapis:'Tapis de yoga', poids:'Poids 2 × 3 kg', elast:'Élastiques 10, 20, 30', anneaux:'Anneaux', barre:'Barre de porte', ballon:'Grand ballon' };

// w: 's' salle, 'h' maison, 'sh' les deux. need: materiel a la maison. r: repetitions, s: secondes.
const E = {
squat:{n:'Squat',sl:'squat',w:'h',r:[12,15],p:['qua','fes'],q:['isc','abs'],c:['Pieds largeur d’épaules, talons collés au sol.','Descends comme pour t’asseoir, genoux dans l’axe des pieds.','Descends en 3 secondes, remonte plus vite.'],
 k:[{h:[150,112],t:0,a:[200,72],f:[150,193]},{h:[118,158],t:38,a:[209,104],f:[150,193]}]},
bandsquat:{n:'Squat avec élastique',sl:'squat',w:'h',need:['elast'],r:[10,15],p:['qua','fes'],q:['isc'],c:['Élastique sous les pieds, tenu aux épaules.','Garde le buste haut pendant la montée.','Commence avec le 10, puis passe au 20.'],pr:{band:[150,197]},
 k:[{h:[150,112],t:0,a:[163,62],f:[150,193]},{h:[118,158],t:32,a:[163,120],f:[150,193]}]},
goblet:{st:1,n:'Squat avec haltère',sl:'squat',w:'s',kg:1,r:[8,12],p:['qua','fes'],q:['abs','isc'],c:['Tiens un haltère à la verticale contre la poitrine.','Coudes vers le bas, dos long.','Descends tant que les talons restent au sol.'],pr:{kb:1},
 k:[{h:[150,112],t:0,a:[170,74],f:[150,193]},{h:[118,158],t:30,a:[168,130],f:[150,193]}]},
press:{n:'Presse à cuisses',sl:'squat',w:'s',kg:1,r:[8,12],p:['qua','fes'],q:['isc'],c:['Bas du dos collé au dossier tout le long.','Descends jusqu’à environ 90° aux genoux.','Remonte sans verrouiller les genoux.'],pr:{seat:1,plate:1},
 k:[{h:[110,165],t:-50,a:[112,176],f:[177,123],toe:-120},{h:[110,165],t:-50,a:[112,176],f:[150,140],toe:-120}]},
legext:{iso:1,n:'Leg extension',sl:'squat',w:'s',kg:1,r:[10,15],p:['qua'],q:[],c:['Genoux alignés avec l’axe de la machine.','Tends les jambes, marque 1 seconde en haut.','Redescends lentement.'],pr:{seat:1,roll:1},
 k:[{h:[120,140],t:-10,a:[126,138],f:[155,181]},{h:[120,140],t:-10,a:[126,138],f:[199,131],toe:-60}]},
lunge:{n:'Fente arrière',sl:'uni',w:'sh',side:1,st:1,r:[8,12],p:['qua','fes'],q:['isc','mol'],c:['Fais un grand pas en arrière, buste droit.','Le genou arrière descend près du sol.','Pousse dans le talon avant pour revenir.'],
 k:[{h:[150,112],t:0,a:[152,111],f:[150,193],f2:[150,193]},{h:[146,150],t:5,a:[153,148],f:[172,193],f2:[98,190],toe2:70}]},
wallsit:{iso:1,n:'Chaise contre le mur',sl:'squat',w:'sh',s:35,p:['qua'],q:['fes'],c:['Dos à plat contre le mur.','Genoux à 90°, au-dessus des chevilles.','Respire, ne bloque pas ton souffle.'],pr:{wall:100},
 k:[{h:[114,150],t:0,a:[150,136],f:[155,193]},{h:[114,152],t:0,a:[150,138],f:[155,193]}]},

rdl:{st:1,n:'Soulevé de terre roumain',sl:'hinge',w:'s',kg:1,r:[8,12],p:['isc','fes'],q:['lom','avb'],c:['Recule les fesses, genoux à peine pliés.','Les haltères glissent le long des jambes.','Dos plat : arrête-toi avant qu’il s’arrondisse.'],pr:{db:1},
 k:[{h:[150,112],t:0,a:[156,111],f:[150,193]},{h:[128,118],t:72,a:[178,156],f:[150,193]}]},
rdlband:{st:1,n:'Charnière avec élastique',sl:'hinge',w:'h',need:['elast'],r:[12,15],p:['isc','fes'],q:['lom'],c:['Élastique sous les pieds, tenu aux épaules.','Recule les fesses comme pour fermer une porte.','Remonte en serrant les fessiers.'],pr:{band:[150,197]},
 k:[{h:[150,112],t:0,a:[163,62],f:[150,193]},{h:[126,118],t:68,a:[190,112],f:[150,193]}]},
thrust:{n:'Hip thrust',sl:'hinge',w:'s',kg:1,r:[8,12],p:['fes'],q:['isc','abs'],c:['Haut du dos calé sur le banc.','Monte jusqu’à aligner épaules, hanches et genoux.','Menton rentré, serre les fessiers en haut.'],pr:{bench:[52,152,44],hipw:1},
 k:[{h:[140,178],t:-56,a:[130,160],f:[190,193],n:20},{h:[150,146],t:-90,a:[142,132],f:[190,193],n:20}]},
legcurl:{iso:1,st:1,n:'Leg curl assis',sl:'hinge',w:'s',kg:1,r:[10,15],p:['isc'],q:['mol'],c:['Genoux alignés avec l’axe de la machine.','Ramène les talons sous toi.','Freine le retour pendant 3 secondes.'],pr:{seat:1,roll:1},
 k:[{h:[120,140],t:-10,a:[126,138],f:[199,137],toe:-60},{h:[120,140],t:-10,a:[126,138],f:[148,178]}]},
bridge:{iso:1,n:'Pont fessier',sl:'hinge',w:'sh',r:[15,20],p:['fes'],q:['isc','abs'],c:['Talons proches des fesses.','Monte en serrant les fessiers, sans cambrer.','Tiens 2 secondes en haut.','Trop facile ? Une seule jambe à la fois.'],pr:{mat:1},
 k:[{h:[150,188],t:-90,a:[147,194],f:[185,193]},{h:[143,161],t:-118,a:[147,194],f:[185,193]}]},

bench:{n:'Développé couché haltères',sl:'pushH',w:'s',kg:1,r:[8,12],p:['pec'],q:['tri','epa'],c:['Pieds au sol, omoplates serrées sur le banc.','Descends les haltères au niveau de la poitrine.','Coudes à 45° du corps, pas à l’équerre.'],pr:{bench:[82,152,96],db:1},
 k:[{h:[165,140],t:-90,a:[108,84],f:[200,193]},{h:[165,140],t:-90,a:[118,116],f:[200,193]}]},
chest:{n:'Chest press machine',sl:'pushH',w:'s',kg:1,r:[8,12],p:['pec'],q:['tri','epa'],c:['Poignées à hauteur de poitrine.','Pousse sans décoller les épaules du dossier.','Reviens lentement.'],pr:{seat:1,col:62,grip:1},
 k:[{h:[120,145],t:-5,a:[138,100],f:[160,193]},{h:[120,145],t:-5,a:[171,93],f:[160,193]}]},
pecdeck:{lin:1,iso:1,n:'Pec deck',sl:'pushH',v:'f',w:'s',kg:1,r:[10,15],p:['pec'],q:['epa'],c:['Coudes légèrement pliés, à hauteur d’épaules.','Rapproche les bras comme pour enlacer un arbre.','Ne laisse pas la charge te tirer en arrière.'],
 k:[{h:[150,145],a:[72,92],f:[20,193],sit:1},{h:[150,145],a:[12,94],f:[20,193],sit:1}]},
pushup:{n:'Pompes',sl:'pushH',w:'sh',lv:2,r:[6,12],p:['pec','tri'],q:['epa','abs'],c:['Corps droit de la tête aux talons.','Mains sous les épaules, coudes vers l’arrière.','Descends en contrôlant.'],
 k:[{h:[142,160],t:69.5,a:[200,194],f:[66,188],toe:90},{h:[147,182],t:86,a:[200,194],f:[66,188],toe:90}]},
kneepush:{n:'Pompes sur les genoux',sl:'pushH',w:'sh',r:[8,12],p:['pec','tri'],q:['epa','abs'],c:['Ligne droite des genoux à la tête.','Garde les abdos serrés, bassin fixe.','Quand tu en fais 12 propres, essaie sur les pieds.'],pr:{mat:1},
 k:[{h:[145,169],t:59.3,a:[200,194],f:[75,168],toe:200},{h:[151,185],t:82.6,a:[200,194],f:[75,168],toe:200}]},
incpush:{n:'Pompes mains surélevées',sl:'pushH',w:'sh',r:[8,12],p:['pec','tri'],q:['epa','abs'],c:['Mains sur un banc ou un meuble qui ne bouge pas.','Plus l’appui est haut, plus c’est facile.','Corps gainé, poitrine vers l’appui.'],pr:{bench:[192,168,62]},
 k:[{h:[147,143],t:56,a:[203,163],f:[80,188],toe:80},{h:[157,164],t:73,a:[203,163],f:[80,188],toe:80}]},
bandpress:{n:'Développé avec élastique',sl:'pushH',w:'h',need:['elast'],r:[12,15],p:['pec'],q:['tri','epa'],c:['Élastique dans le dos, sous les aisselles.','Pousse droit devant à hauteur de poitrine.','Reviens en 3 secondes.'],pr:{band:[138,72]},
 k:[{h:[150,112],t:0,a:[168,72],f:[162,193],f2:[138,193]},{h:[150,112],t:0,a:[206,64],f:[162,193],f2:[138,193]}]},

shpress:{n:'Développé épaules haltères',sl:'pushV',v:'f',w:'s',kg:1,r:[8,12],p:['epa'],q:['tri','trap'],c:['Haltères à hauteur d’oreilles au départ.','Pousse vers le haut sans cambrer.','Utile pour le handstand : finis bras tendus.'],pr:{db:1},
 k:[{h:[150,112],a:[42,40],f:[14,193]},{h:[150,112],a:[26,-2],f:[14,193]}]},
shmach:{n:'Développé épaules machine',sl:'pushV',v:'f',w:'s',kg:1,r:[8,12],p:['epa'],q:['tri'],c:['Règle le siège : poignées à hauteur d’épaules.','Dos contre le dossier.','Pousse sans hausser les épaules au départ.'],pr:{barF:1},
 k:[{h:[150,145],a:[42,74],f:[20,193],sit:1},{h:[150,145],a:[30,32],f:[20,193],sit:1}]},
latraise:{iso:1,n:'Élévations latérales',sl:'pushV',v:'f',w:'sh',need:['poids'],kg:1,r:[12,20],p:['epa'],q:['trap'],c:['Bras presque tendus, monte-les sur les côtés jusqu’aux épaules, comme des ailes.','Sans élan, épaules basses.','Descends en 3 secondes.'],pr:{db:1},
 k:[{h:[150,112],a:[31,108],f:[12,193]},{h:[150,112],a:[76,50],f:[12,193]}]},
bandsh:{n:'Développé épaules élastique',sl:'pushV',v:'f',w:'h',need:['elast'],r:[10,15],p:['epa'],q:['tri'],c:['Élastique sous les pieds, mains aux épaules.','Pousse vers le plafond, côtes rentrées.','Commence avec le 10.'],pr:{bandF:1},
 k:[{h:[150,112],a:[38,46],f:[14,193]},{h:[150,112],a:[26,-2],f:[14,193]}]},

pulldown:{n:'Tirage vertical',sl:'pullV',v:'f',w:'s',kg:1,r:[8,12],p:['dos'],q:['bic','trap'],c:['Mains un peu plus larges que les épaules.','Tire les coudes vers le bas, barre vers la poitrine.','C’est l’exo de salle le plus proche de la traction.'],pr:{barF:1,cabF:1},
 k:[{h:[150,150],a:[52,44],f:[20,195],sit:1},{h:[150,150],a:[52,84],f:[20,195],sit:1}]},
assist:{n:'Tractions à la machine assistée',sl:'pullV',v:'f',w:'s',kg:1,r:[6,10],p:['dos'],q:['bic','abs'],c:['Genoux sur la plateforme.','Le poids réglé t’aide : baisse-le avec le temps.','Monte le menton au-dessus de la barre.'],pr:{barTop:1,pad:1},
 k:[{h:[150,102],a:[44,-8],f:[9,150],kneel:1},{h:[150,66],a:[44,-8],f:[9,114],kneel:1}]},
straight:{iso:1,n:'Tirage bras tendus poulie',sl:'pullV',w:'s',kg:1,r:[10,15],p:['dos'],q:['tri','abs'],c:['Buste un peu penché, bras presque tendus.','Amène la barre vers les cuisses.','Sens le dos travailler, pas les bras.'],pr:{cable:[236,-24],grip:1},
 k:[{h:[140,114],t:15,a:[208,36],f:[145,193]},{h:[140,114],t:12,a:[166,112],f:[145,193]}]},
bandpd:{n:'Tirage vertical élastique',sl:'pullV',v:'f',w:'h',need:['elast','barre'],r:[10,15],p:['dos'],q:['bic','trap'],c:['Élastique passé sur la barre, à genoux dessous.','Tire les coudes vers les côtes.','Remonte lentement, bras tendus en haut.'],pr:{barTop:1,bandTop:1},
 k:[{h:[150,150],a:[36,38],f:[9,196],kneel:1},{h:[150,150],a:[44,86],f:[9,196],kneel:1}]},

cabrow:{n:'Rowing assis poulie',sl:'pullH',w:'s',kg:1,r:[8,12],p:['dos','trap'],q:['bic'],c:['Dos droit, poitrine ouverte.','Tire la poignée vers le nombril.','Serre les omoplates 1 seconde.'],pr:{cable:[262,128],bench:[86,178,60],grip:1},
 k:[{h:[120,165],t:15,a:[191,118],f:[192,165],toe:-90},{h:[120,165],t:-8,a:[137,128],f:[192,165],toe:-90}]},
dbrow:{n:'Rowing haltères buste penché',sl:'pullH',w:'s',kg:1,r:[8,12],p:['dos','trap'],q:['bic','lom'],c:['Buste penché, dos plat, genoux souples.','Tire les coudes vers les hanches.','Si le bas du dos fatigue, prends un appui.'],pr:{db:1},
 k:[{h:[128,122],t:65,a:[178,153],f:[150,193]},{h:[128,122],t:65,a:[160,120],f:[150,193]}]},
machrow:{n:'Rowing machine appui poitrine',sl:'pullH',w:'s',kg:1,r:[8,12],p:['dos','trap'],q:['bic'],c:['Poitrine contre l’appui.','Tire les coudes loin derrière.','Garde les épaules basses.'],pr:{chestpad:1,stool:1,grip:1},
 k:[{h:[120,145],t:8,a:[184,102],f:[160,193]},{h:[120,145],t:8,a:[150,110],f:[160,193]}]},
bandrow:{n:'Rowing élastique assis',sl:'pullH',w:'h',need:['elast'],r:[12,15],p:['dos','trap'],q:['bic'],c:['Élastique autour des pieds, dos droit.','Tire les mains vers le nombril.','Serre les omoplates 2 secondes.'],pr:{band:[192,180],mat:1},
 k:[{h:[110,186],t:10,a:[174,146],f:[188,188],toe:-90},{h:[110,186],t:-5,a:[128,150],f:[188,188],toe:-90}]},
ringrow:{n:'Rowing aux anneaux',sl:'pullH',w:'h',need:['anneaux'],rh:'hanche',r:[6,12],p:['dos','trap'],q:['bic','abs'],c:['Paumes face à face, coudes le long du corps : tire les anneaux vers tes côtes.','Corps droit comme une planche.','Plus tu es à l’horizontale, plus c’est dur. Accroche à un point solide.'],vb:'42 40 210 175',pr:{rings:110},
 k:[{h:[142.1,169.5],t:-77,a:[96,100],f:[222,188],toe:-70},{h:[153.2,143.4],t:-57,a:[124,107],f:[222,188],toe:-60}]},
pullapart:{lin:1,iso:1,n:'Écarté élastique',sl:'pullH',v:'f',w:'h',need:['elast'],r:[15,20],p:['trap','epa'],q:[],c:['Élastique léger devant toi, bras tendus.','Écarte jusqu’à toucher la poitrine.','Parfait contre les épaules enroulées du bureau.'],pr:{bandHH:1},
 k:[{h:[150,112],a:[16,60],f:[12,193]},{h:[150,112],a:[76,58],f:[12,193]}]},

plank:{n:'Planche',sl:'core',w:'sh',s:30,p:['abs'],q:['epa','fes'],c:['Coudes sous les épaules.','Rentre les côtes, serre les fessiers.','Arrête quand le bas du dos se creuse.'],pr:{mat:1},
 k:[{h:[142,174],t:80,a:[226,194],f:[62,188],toe:90},{h:[142,172],t:80.5,a:[226,194],f:[62,188],toe:90}]},
deadbug:{n:'Dead bug',sl:'core',w:'sh',side:1,r:[8,10],p:['abs'],q:['epa'],c:['Bas du dos plaqué au sol en permanence.','Allonge une jambe et le bras opposé.','Expire en t’allongeant.'],pr:{mat:1},
 k:[{h:[150,188],t:-90,a:[92,131],a2:[92,131],f:[191,147],f2:[191,147],toe:-90,toe2:-90},{h:[150,188],t:-90,a:[92,131],a2:[40,168],f:[229,178],f2:[191,147],toe:-90,toe2:-90}]},
hollow:{n:'Hollow hold',sl:'core',w:'sh',s:20,p:['abs'],q:['qua'],c:['Bas du dos collé au sol.','Décolle épaules et jambes, bras vers l’avant.','Plie les genoux si le dos se décolle.','Base du L-sit et du handstand.'],pr:{mat:1},
 k:[{h:[150,188],t:-86,a:[146,178],f:[191,150],toe:-60},{h:[150,188],t:-74,a:[150,160],f:[229,168],toe:-60}]},
kneeraise:{n:'Relevés de genoux suspendu',sl:'core',w:'sh',need:['barre'],r:[6,12],p:['abs'],q:['avb','dos'],c:['Épaules actives, loin des oreilles.','Monte les genoux sans te balancer.','Redescends lentement.'],pr:{barS:[150,-8]},
 k:[{h:[150,107],t:0,a:[150,-8],f:[148,188],toe:40},{h:[156,106],t:-8,a:[150,-8],f:[190,122],toe:40}]},

ballcurl:{iso:1,n:'Leg curl sur ballon',sl:'hinge',w:'h',need:['ballon'],r:[8,12],p:['isc','fes'],q:['mol','abs'],c:['Talons sur le ballon, hanches décollées.','Ramène le ballon vers toi sans baisser le bassin.','Repars lentement, bras au sol pour l’équilibre.'],pr:{mat:1,ballF:1},
 k:[{h:[145,165],t:-113.5,a:[147,194],f:[224,143],toe:-60},{h:[143,161],t:-118,a:[147,194],f:[182,143],toe:-40}]},
ballcrunch:{n:'Crunch sur ballon',sl:'core',w:'h',need:['ballon'],r:[12,15],p:['abs'],q:[],c:['Bas du dos calé sur le ballon, pieds écartés.','Enroule le haut du dos, sans tirer sur la nuque.','Redescends lentement en t’étirant.'],pr:{ball:[122,175]},
 k:[{h:[142,152],t:-86,a:[112,130],f:[188,193]},{h:[142,152],t:-54,a:[122,118],f:[188,193]}]},
ballplank:{n:'Planche sur ballon',sl:'core',w:'h',need:['ballon'],s:20,p:['abs'],q:['epa','fes'],c:['Avant-bras sur le ballon, corps droit.','Écarte les pieds pour plus de stabilité.','Plus dur : dessine de petits cercles.'],pr:{ball:[205,175]},
 k:[{h:[142,148],t:60.3,a:[222,143],f:[72,188],toe:80},{h:[143,146],t:61,a:[222,143],f:[72,188],toe:80}]},

// ---- st: muscle charge en position etiree ; iso: exercice cible, place apres les gros mouvements
bulg:{n:'Fente bulgare',sl:'uni',w:'sh',kg:1,side:1,st:1,r:[8,12],p:['fes','qua'],q:['isc'],c:['Pied arrière posé sur un banc ou une chaise calée au mur.','Descends droit, talon avant bien ancré.','Buste un peu penché : les fessiers travaillent plus.'],pr:{bench:[62,166,46],db:1},
 k:[{h:[148,118],t:8,a:[158,117],f:[165,193],f2:[98,160],toe2:170},{h:[143,149],t:16,a:[160,150],f:[165,193],f2:[98,160],toe2:170}]},
stepup:{n:'Montée sur banc',sl:'uni',w:'sh',kg:1,side:1,r:[8,12],p:['fes','qua'],q:['isc','mol'],c:['Support stable, à hauteur de genou maximum.','Pousse dans le talon du haut, sans élan de la jambe du bas.','Redescends en 3 secondes.'],pr:{blocks:[156,165,56],db:1},
 k:[{h:[140,113],t:8,a:[150,112],f:[178,158],f2:[132,193]},{h:[180,78],t:2,a:[184,77],f:[180,158],f2:[172,156]}]},
kick:{n:'Kickback à la poulie',sl:'glut',iso:1,w:'s',kg:1,side:1,r:[12,15],p:['fes'],q:['isc'],c:['Sangle à la cheville, mains sur la machine.','Pousse la jambe en arrière sans cambrer.','Marque 1 seconde en haut.'],pr:{cableF:[246,186]},
 k:[{h:[150,113],t:20,a:[222,84],f:[164,186],f2:[150,193]},{h:[150,113],t:26,a:[222,88],f:[98,170],f2:[150,193],toe:30}]},
abd:{n:'Machine abducteurs',sl:'glut',iso:1,v:'f',w:'s',kg:1,r:[12,20],p:['fes'],q:[],c:['Dos calé, pousse les genoux vers l’extérieur.','Tiens 1 seconde ouvert.','Reviens lentement, sans laisser claquer la charge.'],pr:{pads:1},
 k:[{h:[150,145],a:[30,140],f:[11,193],sit:1,kx:11},{h:[150,145],a:[30,140],f:[38,193],sit:1,kx:38}]},
abdband:{n:'Ouverture de genoux élastique',sl:'glut',iso:1,v:'f',w:'h',need:['elast'],r:[15,20],p:['fes'],q:[],c:['Au bord d’une chaise, élastique autour des genoux.','Ouvre les genoux, pieds au sol.','Reviens en 3 secondes.'],pr:{bandKnee:1},
 k:[{h:[150,145],a:[30,140],f:[13,193],sit:1,kx:12},{h:[150,145],a:[30,140],f:[24,193],sit:1,kx:38}]},
calf:{n:'Mollets debout',sl:'calf',iso:1,w:'sh',st:1,r:[12,20],p:['mol'],q:[],c:['Avant du pied sur une marche, main sur un appui.','Laisse le talon descendre sous la marche.','Monte haut, tiens 1 seconde.'],
 k:[{h:[150,112],t:0,a:[204,76],f:[150,193]},{h:[150,103],t:0,a:[204,70],f:[150,184],toe:50}]},
triover:{n:'Extension triceps au-dessus de la tête',sl:'tri',iso:1,w:'s',kg:1,st:1,r:[10,15],p:['tri'],q:[],c:['Un haltère à deux mains derrière la tête.','Coudes vers le haut, ils ne bougent pas.','Descends loin derrière, puis tends les bras.'],pr:{kb:1},
 k:[{h:[150,112],t:0,a:[130,24],f:[156,193],f2:[144,193]},{h:[150,112],t:0,a:[154,-2],f:[156,193],f2:[144,193]}]},
pushdown:{n:'Triceps à la poulie',sl:'tri',iso:1,w:'s',kg:1,r:[10,15],p:['tri'],q:[],c:['Coudes collés au corps.','Tends les bras vers le bas.','Remonte jusqu’à avoir les avant-bras à l’horizontale.'],pr:{cable:[196,-24],grip:1},
 k:[{h:[150,112],t:4,a:[180,70],f:[156,193],f2:[144,193]},{h:[150,112],t:4,a:[160,111],f:[156,193],f2:[144,193]}]},
triband:{n:'Extension triceps élastique',sl:'tri',iso:1,w:'h',need:['elast'],st:1,r:[12,15],p:['tri'],q:[],c:['Élastique sous le pied, passé derrière le dos.','Coudes vers le plafond.','Tends les bras, redescends en 3 secondes.'],pr:{band:[132,197]},
 k:[{h:[150,112],t:0,a:[130,24],f:[160,193],f2:[132,193]},{h:[150,112],t:0,a:[154,-2],f:[160,193],f2:[132,193]}]},
curlinc:{n:'Curl incliné haltères',sl:'bic',iso:1,w:'s',kg:1,st:1,r:[8,12],p:['bic'],q:['avb'],c:['Banc incliné, bras qui pendent derrière le corps.','Monte sans avancer les coudes.','Redescends jusqu’à bras tendus.'],pr:{seat:1,db:1},
 k:[{h:[130,150],t:-35,a:[97,159],f:[166,193]},{h:[130,150],t:-35,a:[121,116],f:[166,193]}]},
curlband:{n:'Curl élastique',sl:'bic',iso:1,w:'h',need:['elast'],r:[12,15],p:['bic'],q:['avb'],c:['Élastique sous les pieds.','Coudes fixes près des côtes.','Redescends lentement.'],pr:{band:[154,197]},
 k:[{h:[150,112],t:0,a:[157,111],f:[150,193]},{h:[150,112],t:0,a:[172,64],f:[150,193]}]},
facepull:{n:'Face pull à la poulie',sl:'pullH',iso:1,w:'s',kg:1,r:[12,15],p:['trap','epa'],q:[],c:['Poulie à hauteur du visage, corde.','Tire vers le front, coudes hauts.','Serre les omoplates.'],pr:{cable:[256,44],grip:1},
 k:[{h:[150,112],t:-3,a:[204,44],f:[162,193],f2:[138,193]},{h:[150,112],t:-6,a:[166,38],f:[162,193],f2:[138,193]}]},

legswing:{n:'Balancés de jambe',sl:'warm',w:'sh',s:40,d:1.8,p:['fes'],q:['isc','qua'],c:['Tiens-toi à un appui.','Jambe souple d’avant en arrière, change à la moitié.'],
 k:[{h:[150,112],t:2,a:[206,74],f:[105,178],f2:[150,193]},{h:[150,112],t:-4,a:[204,74],f:[205,170],f2:[150,193]}]},
armcirc:{n:'Cercles de bras',sl:'warm',w:'sh',s:30,d:2.4,loop:1,p:['epa'],q:['trap'],c:['Grands cercles lents, puis dans l’autre sens.','Garde les côtes rentrées.'],
 k:[{h:[150,112],t:0,a:[150,-3],f:[150,193]},{h:[150,112],t:0,a:[93,54],f:[150,193]},{h:[150,112],t:0,a:[150,111],f:[150,193]},{h:[150,112],t:0,a:[207,54],f:[150,193]}]},
hingebw:{n:'Charnière de hanche',sl:'warm',w:'sh',s:40,p:['isc','fes'],q:['lom'],c:['Mains sur les hanches, genoux souples.','Recule les fesses, dos long.'],
 k:[{h:[150,112],t:0,a:[160,104],f:[150,193]},{h:[128,118],t:68,a:[142,112],f:[150,193]}]},

sPsoas:{n:'Étirement avant de hanche',sl:'stretch',w:'sh',s:30,side:1,p:['qua'],q:['abs'],c:['Un genou au sol, serre la fesse de ce côté.','Avance le bassin sans cambrer.'],pr:{mat:1},
 k:[{h:[146,152],t:0,a:[168,146],f:[186,193],f2:[94,190],toe2:90},{h:[153,154],t:-3,a:[172,148],f:[186,193],f2:[94,190],toe2:90}]},
sHam:{n:'Étirement arrière des cuisses',sl:'stretch',w:'sh',s:30,p:['isc'],q:['lom','mol'],c:['Penche-toi depuis les hanches, dos long.','Plie un peu les genoux si ça tire derrière.'],pr:{mat:1},
 k:[{h:[120,186],t:30,a:[184,172],f:[201,190],toe:-80},{h:[120,186],t:48,a:[196,180],f:[201,190],toe:-80}]},
sFes:{n:'Étirement fessiers allongé',sl:'stretch',w:'sh',s:30,side:1,p:['fes'],q:[],c:['Cheville posée sur le genou opposé.','Ramène la cuisse vers toi, tête au sol.'],pr:{mat:1},
 k:[{h:[150,188],t:-90,a:[130,146],f:[172,150],f2:[186,146],toe:-60,toe2:-60},{h:[150,186],t:-90,a:[126,144],f:[160,144],f2:[176,138],toe:-60,toe2:-60}]},
sPec:{n:'Étirement poitrine au mur',sl:'stretch',w:'sh',s:30,side:1,p:['pec'],q:['epa','bic'],c:['Main sur le mur derrière toi, à hauteur d’épaule.','Tourne doucement le buste à l’opposé.'],pr:{wall:92},
 k:[{h:[148,112],t:0,a:[95,62],a2:[152,110],f:[158,193],f2:[138,193]},{h:[151,112],t:3,a:[97,62],a2:[156,110],f:[158,193],f2:[138,193]}]},
sDos:{n:'Posture de l’enfant',sl:'stretch',w:'sh',s:40,p:['dos'],q:['lom','epa'],c:['Fesses vers les talons, bras loin devant.','Respire dans le dos.'],pr:{mat:1},
 k:[{h:[120,168],t:76,a:[232,192],f:[108,190],toe:180,n:14},{h:[117,172],t:80,a:[230,192],f:[108,190],toe:180,n:14}]},
sTri:{n:'Étirement triceps',sl:'stretch',w:'sh',s:30,side:1,p:['tri'],q:['dos'],c:['Coude vers le plafond, main dans le dos.','Appuie doucement sur le coude.'],
 k:[{h:[150,112],t:0,a:[132,30],a2:[152,110],f:[156,193],f2:[144,193]},{h:[150,112],t:-2,a:[128,36],a2:[150,110],f:[156,193],f2:[144,193]}]},
sMol:{n:'Étirement mollets au mur',sl:'stretch',w:'sh',s:30,side:1,p:['mol'],q:[],c:['Jambe arrière tendue, talon au sol.','Avance le bassin vers le mur.'],pr:{wallR:212},
 k:[{h:[142,120],t:14,a:[208,72],f:[172,193],f2:[92,192]},{h:[148,122],t:16,a:[208,78],f:[172,193],f2:[92,192]}]},

// ---- Exercices de tes programmes maison
sumo:{n:'Squat sumo',sl:'squat',v:'f',w:'sh',kg:1,r:[10,15],p:['fes','qua'],q:['isc'],c:['Pieds très écartés, pointes vers l’extérieur.','Les genoux suivent la direction des pieds.','Tiens un poids entre les jambes quand 15 deviennent faciles.'],
 k:[{h:[150,118],a:[8,92],f:[44,193],bend:1},{h:[150,156],a:[8,128],f:[44,193],bend:1}]},
latlunge:{n:'Fente latérale',sl:'uni',v:'f',w:'sh',kg:1,side:1,st:1,r:[8,12],p:['fes','qua'],q:['isc'],c:['Grand pas sur le côté, l’autre jambe reste tendue.','Recule les fesses, talon au sol.','Pousse fort pour revenir au centre.'],
 k:[{h:[150,118],a:[8,92],f:[50,193],bend:1},{h:[176,146],a:[8,118],f:[28,193],f2:[76,193],bend:1}]},
sideleg:{n:'Levé de jambe latéral',sl:'glut',iso:1,v:'f',w:'sh',side:1,r:[15,25],p:['fes'],q:[],c:['Buste droit, monte la jambe sans te pencher.','Pointe du pied vers l’avant.','Ajoute un élastique autour des chevilles pour durcir.'],
 k:[{h:[150,112],a:[30,104],f:[16,192],f2:[9,193]},{h:[150,112],a:[30,104],f:[76,158],f2:[9,193]}]},
calf1:{n:'Mollet sur une jambe',sl:'calf',iso:1,w:'sh',side:1,st:1,r:[12,25],p:['mol'],q:[],c:['Main sur un mur pour l’équilibre.','Monte haut, tiens 1 seconde.','Sur une marche, laisse descendre le talon plus bas.'],
 k:[{h:[150,112],t:0,a:[204,76],f:[150,193],f2:[122,162],toe2:60},{h:[150,103],t:0,a:[204,70],f:[150,184],f2:[122,153],toe:50,toe2:60}]},
hydrant:{n:'Fire hydrant',sl:'glut',iso:1,v:'q',w:'sh',side:1,r:[15,25],p:['fes'],q:['obl'],vb:'62 88 176 126',c:['À quatre pattes, genou plié à 90°.','Ouvre la jambe sur le côté sans basculer le bassin.','Élastique au-dessus des genoux pour durcir.'],pr:{mat:1},
 k:[{h:[150,150],a:[0,0],f:[0,0],t:2},{h:[150,150],a:[0,0],f:[0,0],t:72}]},
kneellift:{n:'Levé de jambe à genoux',sl:'glut',iso:1,w:'sh',side:1,r:[15,25],p:['fes'],q:['isc','lom'],c:['Jambe tendue, monte-la avec la fesse.','Garde le dos plat : inutile de monter très haut.','Redescends sans poser le pied.'],pr:{mat:1},
 k:[{h:[130,150],t:78,a:[190,194],f:[52,174],f2:[92,190],toe:110,toe2:180},{h:[130,150],t:78,a:[190,194],f:[54,122],f2:[92,190],toe:150,toe2:180}]},
heelpress:{n:'Poussée de talon à genoux',sl:'glut',iso:1,w:'sh',side:1,r:[15,25],p:['fes'],q:['isc'],c:['Genou plié à 90°, plante de pied vers le plafond.','Pousse le talon vers le haut, abdos serrés.','Tiens 1 seconde en haut.'],pr:{mat:1},
 k:[{h:[130,150],t:78,a:[190,194],f:[94,184],f2:[92,190],toe:180,toe2:180},{h:[130,150],t:78,a:[190,194],f:[88,106],f2:[92,190],toe:180,toe2:180}]},

scissors:{n:'Ciseaux hauts',sl:'core',w:'sh',s:30,d:1.8,p:['abs'],q:['qua'],c:['Dos collé au sol, mains sous les fesses si besoin.','Alterne les jambes, contrôle la descente.'],pr:{mat:1},
 k:[{h:[150,188],t:-90,a:[146,194],f:[168,108],f2:[216,140],toe:-70,toe2:-50},{h:[150,188],t:-90,a:[146,194],f:[216,140],f2:[168,108],toe:-50,toe2:-70}]},
flutter:{n:'Battements de jambes',sl:'core',w:'sh',s:30,d:1,p:['abs'],q:['qua'],c:['Petits battements, jambes tendues.','Si le bas du dos se décolle, monte les jambes.'],pr:{mat:1},
 k:[{h:[150,188],t:-90,a:[146,194],f:[226,157],f2:[230,177],toe:-30,toe2:-20},{h:[150,188],t:-90,a:[146,194],f:[230,177],f2:[226,157],toe:-20,toe2:-30}]},
bicycle:{n:'Crunch vélo',sl:'core',w:'sh',s:30,d:2.4,p:['abs','obl'],q:[],c:['Coude vers le genou opposé, en tournant le buste.','Va lentement : une rotation complète par côté.','Ne tire pas sur la nuque.'],pr:{mat:1},
 k:[{h:[150,188],t:-62,a:[86,142],f:[178,150],f2:[227,166],toe:-40,toe2:-30},{h:[150,188],t:-62,a:[86,142],f:[227,166],f2:[178,150],toe:-30,toe2:-40}]},
heeltap:{n:'Touches de talons',sl:'core',w:'sh',s:30,d:1.8,p:['obl','abs'],q:[],c:['Épaules décollées, menton dégagé.','Touche un talon puis l’autre en t’inclinant.'],pr:{mat:1},
 k:[{h:[150,188],t:-70,a:[153,186],a2:[136,190],f:[184,193]},{h:[150,188],t:-67,a:[136,190],a2:[153,186],f:[184,193]}]},
situp:{n:'Relevé de buste avec rotation',sl:'core',w:'sh',s:30,p:['abs','obl'],q:['qua'],c:['Monte en déroulant le dos.','Tourne le buste en haut, un côté puis l’autre.','Freine la descente.'],pr:{mat:1},
 k:[{h:[150,188],t:-84,a:[140,158],f:[194,193]},{h:[150,188],t:-12,a:[194,126],f:[194,193]}]},
crunch:{n:'Crunch jambes levées',sl:'core',w:'sh',s:30,p:['abs'],q:[],c:['Genoux au-dessus des hanches.','Décolle les omoplates, souffle en montant.','Mains légères derrière la tête.'],pr:{mat:1},
 k:[{h:[150,188],t:-88,a:[76,172],f:[191,147],toe:-30},{h:[150,188],t:-64,a:[84,142],f:[191,147],toe:-30}]},
oblique:{n:'Crunch oblique',sl:'core',w:'sh',side:1,s:30,p:['obl','abs'],q:[],c:['Cheville posée sur le genou opposé.','Amène l’épaule vers ce genou.','Même durée de chaque côté.'],pr:{mat:1},
 k:[{h:[150,188],t:-88,a:[76,172],f:[190,193],f2:[186,150],toe2:-50},{h:[150,188],t:-62,a:[86,142],f:[190,193],f2:[186,150],toe2:-50}]},
sideplank:{n:'Planche latérale',sl:'core',w:'sh',side:1,s:30,p:['obl'],q:['abs','fes'],c:['Coude sous l’épaule, corps aligné.','Monte et descends un peu les hanches, ou tiens la position.','Genoux au sol pour alléger.'],pr:{mat:1},
 k:[{h:[141,180],t:74,a:[150,162],a2:[218,194],f:[62,190],toe:60},{h:[141,170],t:82,a:[150,154],a2:[218,194],f:[62,190],toe:60}]},
spknee:{n:'Planche latérale, genou poitrine',sl:'core',w:'sh',side:1,s:30,p:['obl'],q:['abs','fes'],c:['Depuis la planche latérale, ramène le genou du dessus.','Garde les hanches hautes.'],pr:{mat:1},
 k:[{h:[141,170],t:82,a:[186,140],a2:[218,194],f:[62,178],f2:[62,190],toe:40,toe2:60},{h:[141,170],t:82,a:[186,140],a2:[218,194],f:[150,176],f2:[62,190],toe:20,toe2:60}]},
spleg:{n:'Planche latérale, jambe levée',sl:'core',w:'sh',side:1,s:30,p:['obl','fes'],q:['abs'],c:['Corps aligné, monte la jambe du dessus.','Coupe dès que les hanches descendent.'],pr:{mat:1},
 k:[{h:[141,170],t:82,a:[186,140],a2:[218,194],f:[62,184],f2:[62,190],toe:40,toe2:60},{h:[141,170],t:82,a:[186,140],a2:[218,194],f:[62,146],f2:[62,190],toe:20,toe2:60}]},
legcircle:{n:'Cercles de jambe',sl:'core',w:'sh',side:1,s:30,d:2.4,loop:1,p:['abs'],q:['qua'],c:['En appui sur les coudes, poitrine ouverte.','Dessine des cercles lents, bas du dos stable.'],pr:{mat:1},
 k:[{h:[150,188],t:-45,a:[126,194],f:[208,130],f2:[186,193],toe:-50},{h:[150,188],t:-45,a:[126,194],f:[224,152],f2:[186,193],toe:-40},{h:[150,188],t:-45,a:[126,194],f:[226,172],f2:[186,193],toe:-30},{h:[150,188],t:-45,a:[126,194],f:[206,154],f2:[186,193],toe:-40}]},
revcrunch:{n:'Crunch inversé',sl:'core',w:'sh',s:30,p:['abs'],q:[],c:['Enroule le bassin pour décoller les fesses.','Allonge les jambes en redescendant.','Pas d’élan.'],pr:{mat:1},
 k:[{h:[150,188],t:-90,a:[146,194],f:[222,160],toe:-40},{h:[149,176],t:-102,a:[146,194],f:[168,97],toe:-70}]},
vsit:{n:'Relevé en V',sl:'core',lv:2,w:'sh',s:30,p:['abs'],q:['qua'],c:['Bras et jambes se rejoignent en haut.','Plie les genoux si c’est trop dur.','Redescends lentement.'],pr:{mat:1},
 k:[{h:[150,188],t:-88,a:[36,180],f:[231,184],toe:-60},{h:[150,188],t:-38,a:[166,124],f:[222,150],toe:-40}]},
toetap:{n:'Crunch tenu, pointes au sol',sl:'core',w:'sh',s:30,d:2,p:['abs'],q:[],c:['Garde les épaules décollées.','Descends un pied puis l’autre, genoux pliés.'],pr:{mat:1},
 k:[{h:[150,188],t:-66,a:[84,144],f:[191,147],f2:[190,190],toe:-30},{h:[150,188],t:-66,a:[84,144],f:[190,190],f2:[191,147],toe:20,toe2:-30}]},

// ---- Anneaux (rh : hauteur de reglage, pour ne pas les deplacer sans arret)
ringpull:{n:'Traction aux anneaux, pieds au sol',sl:'pullV',w:'h',need:['anneaux'],rh:'haut',r:[6,12],p:['dos','bic'],q:['avb','trap'],c:['Anneaux hauts, assieds-toi dessous, pieds au sol.','Tire les coudes vers les côtes, menton aux anneaux.','Aide-toi des jambes juste ce qu’il faut.'],pr:{rings:140},
 k:[{h:[140,166],t:-3,a:[139,51],f:[184,193]},{h:[146,119],t:-5,a:[153,55],f:[178,193]}]},
ringpush:{n:'Pompes aux anneaux',sl:'pushH',lv:3,w:'h',need:['anneaux'],rh:'bas',r:[4,10],p:['pec','tri'],q:['epa','abs'],c:['Anneaux près du sol, corps droit.','Garde les anneaux près de toi, coudes vers l’arrière.','Trop dur ? Monte les anneaux ou pose les genoux.'],pr:{rings:197},
 k:[{h:[142.6,142.9],t:56.6,a:[196,168],f:[74,188],toe:90},{h:[154.2,171.5],t:78.5,a:[200,166],f:[74,188],toe:90}]},
ringsup:{n:'Appui aux anneaux',sl:'ls',v:'f',w:'h',need:['anneaux'],rh:'hanche',s:10,goal:'3 × 20 s',p:['epa','tri'],q:['pec','abs'],c:['Anneaux à hauteur de hanches, monte bras tendus.','Colle les anneaux aux cuisses, épaules basses.','Garde un pied au sol pour alléger.'],pr:{ringF:1},
 k:[{h:[150,104],a:[30,102],f:[7,181]},{h:[150,101],a:[30,101],f:[7,178]}]},
ringdip:{n:'Dips aux anneaux, pieds au sol',sl:'tri',lv:2,w:'h',need:['anneaux'],rh:'hanche',r:[5,10],p:['tri','pec'],q:['epa'],c:['En appui bras tendus, pieds posés devant.','Descends en pliant les coudes vers l’arrière.','Arrête quand les épaules arrivent à hauteur des coudes.'],pr:{rings:152},
 k:[{h:[146,120],t:3,a:[153,118],f:[188,190]},{h:[142,146],t:8,a:[156,120],f:[188,190]}]},
ringcurl:{n:'Curl biceps aux anneaux',sl:'bic',iso:1,w:'h',need:['anneaux'],rh:'hanche',r:[8,12],p:['bic'],q:['avb','dos'],c:['Penché en arrière, bras tendus, paumes vers toi.','Plie les coudes : amène les mains vers le front.','Coudes hauts et fixes. Plus tu es debout, plus c’est facile.'],pr:{rings:128},el:-1,vb:'62 20 190 195',
 k:[{h:[152.5,144.6],t:-58,a:[126,62],f:[222,188],toe:-70},{h:[171.5,123.4],t:-38,a:[143,52],f:[222,188],toe:-40}]},
ringtri:{n:'Extension triceps aux anneaux',sl:'tri',iso:1,w:'h',need:['anneaux'],rh:'hanche',st:1,r:[8,12],p:['tri'],q:['epa','abs'],c:['Penché en avant, bras tendus sur les anneaux.','Plie seulement les coudes, le front va vers les mains.','Repousse en tendant les bras, corps droit.'],pr:{rings:214},el:-1,vb:'58 20 200 195',
 k:[{h:[126.7,120.5],t:35,a:[204,107],f:[80,188],toe:60},{h:[144.3,137.7],t:52,a:[216,104],f:[80,188],toe:70}]},
ringroll:{n:'Roulé d’abdos aux anneaux',sl:'core',lv:2,w:'h',need:['anneaux'],rh:'bas',r:[5,10],p:['abs'],q:['epa','dos'],c:['À genoux, mains dans les anneaux, bras tendus.','Avance les mains devant toi, fesses serrées.','Reviens avant que le bas du dos se creuse.'],pr:{rings:180,mat:1},vb:'44 50 220 165',
 k:[{h:[104,150],t:35,a:[162,152],f:[62,190],toe:180},{h:[128,160],t:72,a:[236,124],f:[62,190],toe:180}]},

// ---- Handstand
poignets:{n:'Échauffement des poignets',sl:'warm',w:'sh',s:40,p:['avb'],q:['epa'],c:['À quatre pattes, doigts écartés vers l’avant.','Avance et recule les épaules au-dessus des mains.','Fais aussi quelques passages doigts vers les genoux.'],pr:{mat:1},
 k:[{h:[116,152],t:78,a:[190,194],f:[82,190],toe:180},{h:[141,152],t:80,a:[190,194],f:[92,190],toe:180}]},
shtap:{n:'Planche, touches d’épaules',sl:'core',w:'sh',s:30,d:3,loop:1,p:['abs','epa'],q:['obl'],c:['En planche bras tendus, pieds écartés.','Touche une épaule puis l’autre.','Le bassin ne bouge pas : va lentement.'],
 k:[{h:[142,160],t:69.5,a:[200,194],a2:[204,194],f:[66,188],toe:90},{h:[142,160],t:69.5,a:[208,152],a2:[204,194],f:[66,188],toe:90},{h:[142,160],t:69.5,a:[200,194],a2:[204,194],f:[66,188],toe:90},{h:[142,160],t:69.5,a:[200,194],a2:[210,154],f:[66,188],toe:90}]},
crow:{n:'Corbeau',sl:'hs',w:'sh',s:10,goal:'3 × 15 s',p:['epa','avb'],q:['abs','tri'],c:['Accroupi, genoux posés sur l’arrière des bras.','Penche-toi en avant jusqu’à décoller les pieds.','Regarde devant tes mains, coussin sous le visage.'],
 k:[{h:[146,136],t:100,a:[190,194],f:[142,190],toe:20},{h:[150,118],t:113,a:[190,194],f:[142,156],toe:160}]},
pikebox:{n:'V inversé, pieds surélevés',sl:'hs',w:'sh',s:20,goal:'3 × 30 s',p:['epa'],q:['trap','abs'],c:['Pieds sur une chaise stable, mains au sol.','Monte les fesses au-dessus des épaules.','Pousse le sol, bras tendus.'],pr:{bench:[48,153,58]},
 k:[{h:[144,92],t:148,a:[181,194],f:[86,145],toe:50},{h:[146,87],t:150,a:[181,194],f:[86,145],toe:50}]},
kickup:{n:'Montées une jambe vers le mur',sl:'hs',w:'sh',side:1,min:2,r:[4,6],goal:'5 montées contrôlées',p:['epa'],q:['fes','abs'],c:['Mains à une main du mur, une jambe tendue en l’air.','Petite impulsion de l’autre jambe, bras verrouillés.','Contrôle la redescente. Dégage l’espace autour.'],pr:{wallR:236},
 k:[{h:[150,115],t:115.6,a:[206,194],f:[82,72],f2:[125,192],toe:-140,toe2:20},{h:[176,87],t:155,a:[206,194],f:[168,6],f2:[112,128],toe:-100,toe2:170}]},

ringpike:{n:'Montée en V, pieds dans les anneaux',sl:'hs',w:'h',need:['anneaux'],rh:'bas',r:[5,10],goal:'3 × 8 lentes',p:['abs','epa'],q:['trap'],c:['Anneaux à 30 ou 40 cm du sol. En planche, un pied dans chaque anneau.','Monte les fesses au-dessus des épaules, jambes tendues.','Redescends lentement, sans creuser le dos.'],pr:{ringL:95},
 k:[{h:[146.8,146.5],t:80.6,a:[206,194],f:[66,160],toe:90},{h:[171,88],t:150,a:[206,194],f:[125,154],toe:60}]},
ringhs:{n:'Handstand en L, pieds dans les anneaux',sl:'hs',w:'h',need:['anneaux'],rh:'hanche',min:2,s:15,goal:'3 × 20 s',p:['epa'],q:['trap','abs','tri'],c:['Anneaux à hauteur de hanches. Pars en planche, puis recule les mains.','Fesses au-dessus des épaules, bras verrouillés, pousse le sol.','Pour sortir : avance les mains jusqu’en planche, puis sors un pied à la fois.'],pr:{ringL:100},
 k:[{h:[177,87],t:155,a:[206,194],f:[98,102],toe:80},{h:[178,84],t:156,a:[206,194],f:[98,101],toe:80}]},

jacks:{n:'Jumping jacks',sl:'cardio',v:'f',w:'sh',s:40,d:1.1,p:['mol','epa'],q:['qua'],c:['Atterris en souplesse sur l’avant du pied.','Version silencieuse : un pas sur le côté à la fois.'],
 k:[{h:[150,112],a:[26,110],f:[9,193]},{h:[150,114],a:[34,1],f:[38,190]}]},
climbers:{n:'Mountain climbers',sl:'cardio',w:'sh',s:30,d:1.1,p:['abs','qua'],q:['epa'],c:['Épaules au-dessus des mains.','Ramène un genou après l’autre, bassin bas.','Va à un rythme que tu peux tenir.'],
 k:[{h:[142,160],t:69.5,a:[200,194],f:[66,188],f2:[150,185],toe:90,toe2:90},{h:[142,160],t:69.5,a:[200,194],f:[150,185],f2:[66,188],toe:90,toe2:90}]},
walk:{n:'Marche inclinée sur tapis',sl:'cardio',w:'s',s:180,d:1.5,p:['fes','mol'],q:['isc','qua'],c:['Pente de 5 à 10 %, allure soutenue.','Ne te tiens pas aux barres.','Tu dois pouvoir parler par phrases courtes.'],pr:{tread:1},
 k:[{h:[145,112],t:6,a:[130,106],a2:[178,98],f:[172,186],f2:[116,186],toe2:30},{h:[145,112],t:6,a:[178,98],a2:[130,106],f:[116,186],f2:[172,186],toe:30}]},
row:{n:'Rameur',sl:'cardio',w:'s',s:180,d:2.2,p:['dos','qua'],q:['isc','bic'],c:['Pousse d’abord avec les jambes, puis tire.','Au retour : bras, buste, puis genoux.','Dos long, poignets droits.'],pr:{cable:[268,140],rail:1,grip:1},
 k:[{h:[155,168],t:20,a:[231,128],f:[200,178],toe:-50},{h:[120,168],t:-18,a:[126,130],f:[200,178],toe:-50}]},
bike:{n:'Vélo',sl:'cardio',w:'s',s:180,d:1.5,loop:1,p:['qua'],q:['fes','mol'],c:['Selle à hauteur de hanche.','Jambe presque tendue en bas.','Monte la résistance quand ça devient facile.'],pr:{bike:1},
 k:[{h:[125,112],t:25,a:[196,92],f:[179,165],f2:[151,165]},{h:[125,112],t:25,a:[196,92],f:[165,179],f2:[165,151]},{h:[125,112],t:25,a:[196,92],f:[151,165],f2:[179,165]},{h:[125,112],t:25,a:[196,92],f:[165,151],f2:[165,179]}]},

hang:{n:'Suspension active',sl:'pull',v:'f',w:'sh',need:['barre'],s:20,goal:'3 × 30 s',p:['dos','avb'],q:['trap','epa'],c:['Bras tendus, éloigne les épaules des oreilles.','Ne plie pas les coudes.','Garde les côtes rentrées.'],pr:{barTop:1},
 k:[{h:[150,107],a:[28,-8],f:[8,188],hd:13},{h:[150,103],a:[28,-8],f:[8,184],hd:23}]},
scap:{n:'Traction australienne',sl:'pull',w:'s',r:[6,10],goal:'3 × 10',p:['dos','trap'],q:['bic','abs'],c:['Barre fixée à hauteur de taille, corps droit dessous.','Tire la poitrine vers la barre.','Plus tu es debout, plus c’est facile.'],pr:{barS:[136,69]},
 k:[{h:[155,147],t:-59.3,a:[134,68],f:[225,188],toe:-60},{h:[167,131],t:-45.8,a:[138,70],f:[225,188],toe:-50}]},
neg:{n:'Traction négative',sl:'pull',v:'f',w:'sh',need:['barre'],d:5,r:[3,5],goal:'3 × 5 descentes de 5 s',p:['dos','bic'],q:['avb','abs'],c:['Monte avec une chaise stable, menton au-dessus de la barre.','Descends en 5 secondes, sans lâcher d’un coup.','Remonte avec la chaise, pas avec les bras.'],pr:{barTop:1},
 k:[{h:[150,64],a:[44,-8],f:[8,145]},{h:[150,102],a:[44,-8],f:[8,183]}]},
bandpull:{n:'Traction avec élastique',sl:'pull',v:'f',w:'sh',need:['barre','elast'],r:[4,8],goal:'3 × 8 avec le plus léger',p:['dos','bic'],q:['avb','abs'],c:['Élastique sur la barre, pied ou genou dedans.','Commence avec le 30. À 3 × 8, passe au 20.','Garde un pied bien calé : l’élastique peut revenir fort.'],pr:{barTop:1,bandFoot:1},
 k:[{h:[150,102],a:[44,-8],f:[4,183]},{h:[150,64],a:[44,-8],f:[4,145]}]},
pullup:{n:'Traction',sl:'pull',v:'f',w:'sh',need:['barre'],r:[1,5],goal:'1 propre, puis 3 × 3',p:['dos','bic'],q:['avb','abs'],c:['Pars bras tendus, épaules actives.','Tire les coudes vers les côtes.','Menton au-dessus de la barre, sans élan.'],pr:{barTop:1},
 k:[{h:[150,102],a:[44,-8],f:[8,183]},{h:[150,64],a:[44,-8],f:[8,145]}]},

compress:{n:'Compression assise',sl:'ls',w:'sh',r:[8,12],goal:'3 × 12, jambes tendues',p:['abs','qua'],q:[],c:['Jambes tendues, mains au sol près des genoux.','Décolle les talons sans te pencher en arrière.','Petite hauteur, c’est normal.'],pr:{mat:1},
 k:[{h:[120,186],t:25,a:[160,190],f:[201,191],toe:-80},{h:[120,186],t:25,a:[160,190],f:[199,162],toe:-60}]},
support:{n:'Appui bras tendus',sl:'ls',w:'sh',s:15,goal:'3 × 20 s',p:['tri','epa'],q:['abs','dos'],c:['Mains sur deux blocs stables, bras verrouillés.','Pousse fort pour décoller les fesses.','Épaules basses, pieds légers au sol.'],pr:{blocks:[118,160,34]},
 k:[{h:[133,166],t:0,a:[135,156],f:[178,193]},{h:[133,157],t:0,a:[135,156],f:[178,193]}]},
tuck:{n:'L-sit groupé',sl:'ls',w:'sh',s:10,goal:'3 × 15 s',p:['abs','tri'],q:['qua','epa'],c:['Même appui, genoux ramenés vers la poitrine.','Décolle les deux pieds.','Coupe en petites tenues de 5 secondes si besoin.'],pr:{blocks:[120,155,34]},
 k:[{h:[130,154],t:5,a:[137,151],f:[165,193]},{h:[130,152],t:5,a:[137,151],f:[170,166]}]},
oneleg:{n:'L-sit une jambe',sl:'ls',w:'sh',side:1,s:8,goal:'3 × 10 s par jambe',p:['abs','qua'],q:['tri','epa'],c:['Depuis la position groupée, tends une jambe.','Garde les hanches à hauteur des mains.','Change de jambe à la série suivante.'],pr:{blocks:[120,155,34]},
 k:[{h:[130,152],t:5,a:[137,151],f:[170,166],f2:[170,166]},{h:[130,152],t:5,a:[137,151],f:[211,151],f2:[170,166],toe:-30}]},
lsit:{n:'L-sit',sl:'ls',w:'sh',s:5,goal:'10 s d’affilée',p:['abs','qua'],q:['tri','epa'],c:['Jambes tendues à l’horizontale.','Pousse dans les mains, épaules basses.','Vise plusieurs tenues courtes et propres.'],pr:{blocks:[120,155,34]},
 k:[{h:[130,152],t:5,a:[137,151],f:[170,166]},{h:[130,152],t:5,a:[137,151],f:[211,151],toe:-30}]},

pike:{n:'Tenue en V inversé',sl:'hs',w:'sh',s:20,goal:'3 × 30 s',p:['epa'],q:['trap','abs'],c:['Fesses vers le plafond, bras tendus.','Pousse le sol, épaules vers les oreilles.','Plie les genoux si l’arrière des jambes tire.'],
 k:[{h:[140,123],t:130,a:[224,194],f:[95,188],toe:60},{h:[141,120],t:130,a:[224,194],f:[95,188],toe:60}]},
pikepu:{n:'Pompes en V inversé',sl:'hs',w:'sh',r:[5,10],goal:'3 × 8',p:['epa','tri'],q:['trap'],c:['Fesses hautes, regarde tes pieds.','Descends la tête entre et devant les mains.','Pose un coussin sous la tête au début.'],
 k:[{h:[140,122],t:130,a:[224,194],f:[95,188],toe:60},{h:[156,134],t:128,a:[224,194],f:[95,188],toe:60}]},
wallwalk:{n:'Marche au mur',sl:'hs',w:'sh',d:4,r:[2,4],goal:'3 × 4, contrôlé',p:['epa'],q:['abs','tri'],c:['Pars en planche, pieds contre le mur.','Monte les pieds, rapproche les mains.','Ne monte que là où tu sais redescendre.'],pr:{wall:74},
 k:[{h:[154,118],t:110.3,a:[212,194],f:[80,90],toe:-150},{h:[97,82],t:170,a:[112,194],f:[84,3],toe:-110}]},
wallhs:{n:'Handstand face au mur',sl:'hs',w:'sh',s:15,goal:'3 × 30 s',p:['epa'],q:['trap','abs','tri'],c:['Ventre face au mur, mains à une main du mur.','Pousse le sol, corps long et gainé.','Redescends en marchant avant d’être à bout.'],pr:{wall:74},
 k:[{h:[97,84],t:170,a:[112,194],f:[84,5],toe:-110},{h:[97,82],t:171,a:[112,194],f:[84,2],toe:-110}]},
freehs:{n:'Handstand, décollage des pieds',sl:'hs',w:'sh',s:10,goal:'5 s sans le mur',p:['epa'],q:['trap','abs','avb'],c:['Face au mur, décolle un pied puis l’autre.','Équilibre-toi en appuyant dans les doigts.','Dégage l’espace, apprends à sortir sur le côté.'],pr:{wall:74},
 k:[{h:[97,82],t:170,a:[112,194],f:[84,2],f2:[84,2],toe:-110,toe2:-110},{h:[106,81],t:175,a:[112,194],f:[108,1],f2:[108,1],toe:-90,toe2:-90}]}
};
for (const id in E) E[id].id = id;
const LADDER = { pull:['hang','scap','ringrow','neg','bandpull','pullup'], ls:['compress','support','tuck','oneleg','lsit'], hs:['pike','pikepu','wallwalk','wallhs','freehs'] };
const GOALN = { pull:'Tractions', ls:'L-sit', hs:'Handstand' };

// ---------- Dessin ----------
const TO=58, UA=29, TH=41, rad=Math.PI/180;
const lp=(a,b,t)=>a+(b-a)*t, lpt=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t)];
function mix(a,b,t){
  const o={bend:a.bend,sit:a.sit,kneel:a.kneel,kx:lp(a.kx||18,b.kx||18,t)};
  for(const k of ['h','a','f']) o[k]=lpt(a[k],b[k],t);
  o.a2=lpt(a.a2||a.a,b.a2||b.a,t); o.f2=lpt(a.f2||a.f,b.f2||b.f,t);
  o.t=lp(a.t||0,b.t||0,t); o.n=lp(a.n||0,b.n||0,t); o.hd=lp(a.hd||21,b.hd||21,t);
  o.toe=lp(a.toe||0,b.toe||0,t); o.toe2=lp(a.toe2??a.toe??0,b.toe2??b.toe??0,t);
  return o;
}
// Articulation intermediaire : longueurs fixes, side = cote du pli
function ik(a,b,l,side){
  let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01; dx/=d;dy/=d;
  const D=Math.min(d,2*l-.2), h=Math.sqrt(Math.max(0,l*l-D*D/4)), e=[a[0]+dx*D,a[1]+dy*D];
  return {m:[a[0]+dx*D/2-dy*h*side, a[1]+dy*D/2+dx*h*side], e};
}
// Un membre libre tourne autour de ses articulations (bras tendus = arc de cercle).
// Un pied ou une main qui reste en place garde son appui.
const an=(u,v)=>Math.atan2(v[1]-u[1],v[0]-u[0]), turn=(a,b,x)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*x;};
function limb(oa,ea,ob,eb,o,e,x,l,side,foot){
  const sd=typeof side==='function'?side:(()=>side);
  if(Math.hypot(ea[0]-eb[0],ea[1]-eb[1])<14||foot&&ea[1]>185&&eb[1]>185)return ik(o,e,l,sd(o,e));
  const A=ik(oa,ea,l,sd(oa,ea)),B=ik(ob,eb,l,sd(ob,eb));
  const a=turn(an(oa,A.m),an(ob,B.m),x),b=turn(an(A.m,A.e),an(B.m,B.e),x),m=[o[0]+l*Math.cos(a),o[1]+l*Math.sin(a)],z=[m[0]+l*Math.cos(b),m[1]+l*Math.sin(b)];
  return z[1]>196?ik(o,[z[0],196],l,sd(o,z)):{m,e:z};
}
const F=n=>(+n).toFixed(1);
const ln=(a,b,w,c)=>`<path d="M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const ci=(p,r,c,x='')=>`<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${r}" fill="${c}" ${x}/>`;
const re=(x,y,w,h,c,r=4)=>`<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" rx="${r}" fill="${c}"/>`;
function el(a,b,pos,off,rx,ry,c){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,x=a[0]+dx*pos-dy/d*off,y=a[1]+dy*pos+dx/d*off;
  return `<ellipse rx="${rx}" ry="${ry}" fill="${c}" transform="translate(${F(x)} ${F(y)}) rotate(${F(Math.atan2(dy,dx)/rad)})"/>`;
}
const B='var(--body)',FA='var(--far)',P='var(--prop)',P2='var(--prop2)',BD='var(--band)';
function figure(ex,t){
  const k=ex.k, n=k.length; let p,ka=k[0],kb=k[1],x=t;
  if(ex.loop){const y=(t*n)%n,i=Math.floor(y);ka=k[i];kb=k[(i+1)%n];x=y-i;p=mix(ka,kb,x);} else p=mix(k[0],k[1],t);
  const pa=mix(ka,ka,0),pb=mix(kb,kb,0);
  const mu=m=>ex.p.includes(m)?'var(--m1)':ex.q.includes(m)?'var(--m2)':'';
  const pr=ex.pr||{}; let back='',s='',front='';
  back+=pr.mat?re(30,198,240,6,P,3):'';
  back+=`<path d="M8 203H292" stroke="var(--floor)" stroke-width="4" stroke-linecap="round"/>`;
  if(pr.wall) back+=re(pr.wall-22,-35,22,238,P,0);
  if(pr.wallR) back+=re(pr.wallR,-35,22,238,P,0);
  if(pr.ball) back+=ci(pr.ball,27,P2);
  if(pr.ballF) back+=ci([p.f[0],175],27,P2);
  if(pr.bench){const[x,y,w]=pr.bench;back+=re(x,y,w,10,P,4)+re(x+8,y+10,7,191-y,P2,1)+re(x+w-15,y+10,7,191-y,P2,1);}
  if(pr.blocks){const[x,y,w]=pr.blocks;back+=re(x,y,w,201-y,P,4);}
  if(ex.v==='q'){ // a quatre pattes, vu de derriere
    const a=p.t*rad,K=[160+Math.sin(a)*41,152+Math.cos(a)*41],Z=[K[0]-Math.sin(a)*4,K[1]-6];
    s+=ci([150,113],12,FA)+ln([128,132],[126,193],11,FA)+ln([172,132],[174,193],11,FA);
    s+=`<ellipse cx="150" cy="140" rx="27" ry="21" fill="${B}"/>`+ln([140,152],[140,192],19,B)+ci([140,192],9,FA);
    s+=ln([160,152],K,19,B)+ln(K,[K[0]-2,K[1]-3],15,B)+ci(Z,8,FA)+`<ellipse cx="139" cy="143" rx="11" ry="13" fill="var(--m2)"/><ellipse cx="162" cy="143" rx="12" ry="13" fill="var(--m1)"/>`;
    return back+s;
  }
  if(ex.v==='f'){
    const c=p.h[0],hy=p.h[1],sy=hy-TO; let far='';
    if(p.sit) back+=re(c-30,hy+8,60,12,P,5)+re(c-7,hy+20,14,181-hy,P2,1);
    if(pr.barTop) back+=ln([40,-8],[260,-8],6,P2)+re(34,-35,9,238,P,0)+re(257,-35,9,238,P,0);
    if(pr.cabF) back+=ln([c,-35],[c,p.a[1]],3,P2);
    if(pr.pad) back+=re(c-34,hy+50,68,9,P,4);
    if(pr.bandFoot) front+=ln([c-6,-6],[c-2,p.f[1]+8],4,BD)+ln([c+6,-6],[c+2,p.f[1]+8],4,BD);
    s+=ln([c,sy],[c,sy-p.hd+4],10,B)+ci([c,sy-p.hd-1],13,B);
    s+=`<path d="M${c-21} ${F(sy-3)}Q${c} ${F(sy-9)} ${c+21} ${F(sy-3)}L${c+14} ${F(sy+36)}L${c+16} ${F(hy+5)}Q${c} ${F(hy+12)} ${c-16} ${F(hy+5)}L${c-14} ${F(sy+36)}Z" fill="${B}" stroke="${B}" stroke-width="5" stroke-linejoin="round"/>`;
    const E2=(x,y,rx,ry,m)=>mu(m)?`<ellipse cx="${F(x)}" cy="${F(y)}" rx="${rx}" ry="${ry}" fill="${mu(m)}"/>`:'';
    s+=E2(c,sy+4,14,5,'trap')+E2(c-9,sy+13,9,7,'pec')+E2(c+9,sy+13,9,7,'pec')+E2(c-12,sy+24,6,15,'dos')+E2(c+12,sy+24,6,15,'dos')+E2(c,sy+39,6,14,'abs')+E2(c-12,sy+42,4,11,'obl')+E2(c+12,sy+42,4,11,'obl');
    for(const g of [-1,1]){
      const S=[c+g*20,sy],ar=g<0?p.a2:p.a,fo=g<0?p.f2:p.f,W=[c+g*ar[0],ar[1]],H=[c+g*9,hy+4],A=[c+g*fo[0],fo[1]];
      const out=(o,w)=>(ik(o,w,UA,1).m[0]-ik(o,w,UA,-1).m[0])*g>0?1:-1, at=q=>{const h=g<0?q.a2:q.a;return [q.h[0]+g*h[0],h[1]]}, sh=q=>[q.h[0]+g*20,q.h[1]-TO];
      const arm=ex.lin?ik(S,W,UA,out(S,W)):limb(sh(pa),at(pa),sh(pb),at(pb),S,W,x,UA,out);
      let K,Z; if(p.sit){K=[c+g*p.kx,hy+10];Z=A;} else if(p.kneel){K=[c+g*9,hy+41];Z=[c+g*9,hy+44];} else if(p.bend){const q1=ik(H,A,TH,1),q2=ik(H,A,TH,-1),q=(q1.m[0]-q2.m[0])*g>0?q1:q2;K=q.m;Z=q.e;} else {K=[(H[0]+A[0])/2+g*2,(H[1]+A[1])/2];Z=A;}
      s+=ln(H,K,17,B)+ln(K,Z,13,B)+(p.kneel?'':ln(Z,[Z[0]+g*5,Z[1]+3],9,B));
      if(mu('qua')&&!p.sit) s+=el(H,K,.55,0,15,5.5,mu('qua')); if(mu('mol')) s+=el(K,Z,.35,g*2,11,4.5,mu('mol')); if(mu('fes')&&!p.sit) s+=ci([c+g*13,hy+3],7,mu('fes'));
      if(pr.bandTop) front+=ln([c+g*4,-8],arm.e,4,BD);
      if(pr.ringF) back+=ln([arm.e[0]+g*2,-35],[arm.e[0]+g*2,arm.e[1]-14],3.5,P2)+`<circle cx="${F(arm.e[0]+g*2)}" cy="${F(arm.e[1]-4)}" r="10" fill="none" stroke="${P2}" stroke-width="4"/>`;
      if(pr.bandF) front+=ln([c+g*14,199],arm.e,4,BD);
      front+=ln(S,arm.m,12,B)+ln(arm.m,arm.e,10,B)+ci(arm.e,6,B);
      if(mu('epa')) front+=ci(S,8,mu('epa'));
      const up=mu('bic')||mu('tri'); if(up) front+=el(S,arm.m,.6,0,9,4.2,up);
      if(mu('avb')) front+=el(arm.m,arm.e,.4,0,10,3.6,mu('avb'));
      if(pr.db) front+=ln([arm.e[0]-9,arm.e[1]],[arm.e[0]+9,arm.e[1]],4,P2)+ln([arm.e[0]-10,arm.e[1]-4],[arm.e[0]-10,arm.e[1]+4],7,P2)+ln([arm.e[0]+10,arm.e[1]-4],[arm.e[0]+10,arm.e[1]+4],7,P2);
    }
    if(pr.pads) front+=re(c-p.kx-14,hy,7,26,P2,3)+re(c+p.kx+7,hy,7,26,P2,3);
    if(pr.bandKnee) front+=ln([c-p.kx-6,hy+12],[c+p.kx+6,hy+12],6,BD);
    if(pr.barF) front+=ln([c-p.a[0]-12,p.a[1]],[c+p.a[0]+12,p.a[1]],5,P2);
    if(pr.bandHH) front+=ln([c-p.a[0],p.a[1]],[c+p.a[0],p.a[1]],4,BD);
    return back+s+front;
  }
  const u=a=>[Math.sin(a*rad),-Math.cos(a*rad)], T=u(p.t), H=p.h, S=[H[0]+T[0]*TO,H[1]+T[1]*TO], N=u(p.t+p.n), hd=[S[0]+N[0]*22,S[1]+N[1]*22];
  const so=q=>[q.h[0]+Math.sin(q.t*rad)*TO,q.h[1]-Math.cos(q.t*rad)*TO], Sa=so(pa),Sb=so(pb);
  const arm=limb(Sa,pa.a,Sb,pb.a,S,p.a,x,UA,ex.el||1), arm2=limb(Sa,pa.a2,Sb,pb.a2,S,p.a2,x,UA,ex.el||1), leg=limb(pa.h,pa.f,pb.h,pb.f,H,p.f,x,TH,-1,1), leg2=limb(pa.h,pa.f2,pb.h,pb.f2,H,p.f2,x,TH,-1,1);
  const toe=(e,a)=>[e[0]+Math.cos(a*rad)*13,e[1]+Math.sin(a*rad)*13+(Math.abs(a)<20?3:0)];
  const nb=[-(-T[1]),0], bk=(q,o)=>[q[0]+T[1]*o,q[1]-T[0]*o]; // bk : vers l'arriere du buste
  if(pr.seat){back+=ln(bk(H,22),bk(S,20),11,P)+ln([H[0]-12,H[1]+17],[H[0]+26,H[1]+17],11,P)+re(H[0]-2,H[1]+22,9,Math.max(0,179-H[1]),P2,1);}
  if(pr.stool||pr.chestpad) back+=re(H[0]-20,H[1]+10,42,11,P,5)+re(H[0]-4,H[1]+21,9,180-H[1],P2,1)+ln([S[0]+20,S[1]+8],[S[0]+16,S[1]+38],10,P);
  if(pr.col) back+=re(pr.col,20,12,181,P2,2);
  if(pr.barS) front+=ci(pr.barS,7,P2);
  if(pr.rail) back+=ln([70,186],[262,186],7,P)+re(260,120,16,81,P,4)+re(H[0]-15,H[1]+9,30,8,P2,3);
  if(pr.tread) back+=re(80,194,140,10,P,4)+ln([222,196],[232,84],7,P)+ln([232,84],[214,90],7,P2);
  if(pr.bike) back+=ln([125,130],[165,165],7,P)+ln([165,165],[215,180],7,P)+ln([215,180],[200,94],7,P)+ci([215,178],22,P)+ci([165,165],9,P2)+ln([108,126],[140,126],9,P2)+ln([165,165],[120,200],7,P)+ln(p.f,p.f2,4,P2);
  if(pr.rings) for(const [m,o] of [[arm2,8],[arm,0]]){const c=[m.e[0]+o,m.e[1]-(o?5:0)];back+=ln([pr.rings+o,-35],[c[0],c[1]-9],3.5,P2)+`<circle cx="${F(c[0])}" cy="${F(c[1])}" r="9" fill="none" stroke="${P2}" stroke-width="4"/>`;}
  if(pr.ringL) for(const [m,o] of [[leg2,7],[leg,0]])back+=ln([pr.ringL+o,-35],[m.e[0]+o,m.e[1]-14],3.5,P2)+`<circle cx="${F(m.e[0]+o)}" cy="${F(m.e[1]-4)}" r="10" fill="none" stroke="${P2}" stroke-width="4"/>`;
  if(pr.cable) back+=re(pr.cable[0]-4,pr.cable[1]-6,12,207-pr.cable[1],P,3)+ln(pr.cable,arm.e,2.5,P2);
  if(pr.cableF) back+=re(pr.cableF[0]-4,30,12,171,P,3)+ln(pr.cableF,leg.e,2.5,P2);
  if(pr.plate){const a=p.toe*rad;front+=ln([leg.e[0]+10-Math.cos(a)*14,leg.e[1]-Math.sin(a)*14-4],[leg.e[0]+10+Math.cos(a)*26,leg.e[1]+Math.sin(a)*26-4],8,P2);}
  s+=ln(S,arm2.m,12,FA)+ln(arm2.m,arm2.e,10,FA)+ci(arm2.e,5.5,FA);
  s+=ln(H,leg2.m,17,FA)+ln(leg2.m,leg2.e,13,FA)+ln(leg2.e,toe(leg2.e,p.toe2),8,FA);
  s+=ln(S,hd,10,B)+ci(hd,13,B)+ci([hd[0]-N[1]*13,hd[1]+N[0]*13],3,B);
  s+=ln(H,S,25,B)+ln(H,[H[0]+T[0]*6,H[1]+T[1]*6],28,B);
  const m=(a,b,po,o,rx,ry,q)=>mu(q)?el(a,b,po,o,rx,ry,mu(q)):'';
  s+=m(H,S,.36,8,15,4.8,'abs')+m(H,S,.34,1,14,5,'obl')+m(H,S,.8,8,12,6,'pec')+m(H,S,.24,-9,11,4.5,'lom')+m(H,S,.62,-8,15,5.5,'dos')+m(H,S,.95,-6,9,5,'trap');
  s+=ln(H,leg.m,18,B)+ln(leg.m,leg.e,13,B)+ln(leg.e,toe(leg.e,p.toe),8,B);
  s+=m(H,leg.m,.55,-4.5,16,4.8,'qua')+m(H,leg.m,.58,4.5,15,4.8,'isc')+m(leg.m,leg.e,.35,3,12,4.3,'mol')+m(H,S,-.02,-7,11,8.5,'fes');
  if(pr.roll) front+=ci([leg.e[0]+2,leg.e[1]-9],7,P2);
  if(pr.band) front+=ln(pr.band,arm.e,4,BD);
  if(pr.hipw) front+=ci([H[0],H[1]-19],12,P2)+ci([H[0],H[1]-19],4,P);
  front+=ln(S,arm.m,12,B)+ln(arm.m,arm.e,10,B)+ci(arm.e,6,B);
  front+=(mu('epa')?ci(S,8,mu('epa')):'')+m(S,arm.m,.6,-2.5,9,3.8,'bic')+m(S,arm.m,.6,2.5,9,3.8,'tri')+m(arm.m,arm.e,.4,0,10,3.6,'avb');
  if(pr.db) front+=ci(arm.e,9,P2)+ci(arm.e,3,P);
  if(pr.kb) front+=re(arm.e[0]-6,arm.e[1]-14,12,28,P2,4);
  if(pr.grip) front+=ci(arm.e,5,P2);
  return back+s+front;
}

// Cadrage au plus pres du mouvement, identique pendant toute l'animation
function vbox(e){
  if(e.vb) return e.vb; const xs=[],ys=[212], pr=e.pr||{};
  for(const p of e.k){
    if(e.v==='f'){const w=Math.max(p.a[0]+24,(p.f[0]||0)+14,((p.f2||p.f)[0])+14);xs.push(p.h[0]-w,p.h[0]+w,90,210);ys.push(p.a[1]-16,p.h[1]-TO-42);}
    else {const a=(p.t||0)*rad,S=[p.h[0]+Math.sin(a)*TO,p.h[1]-Math.cos(a)*TO],hd=[S[0]+Math.sin(a)*24,S[1]-Math.cos(a)*24];
      for(const q of [p.h,p.a,p.f,p.a2||p.a,p.f2||p.f,S,hd]){xs.push(q[0]-20,q[0]+20);ys.push(q[1]-18);}}
  }
  if(pr.bench) xs.push(pr.bench[0],pr.bench[0]+pr.bench[2]); if(pr.wall) xs.push(pr.wall-22); if(pr.cable){xs.push(pr.cable[0]+10);ys.push(pr.cable[1]-8);}
  if(pr.wallR) xs.push(pr.wallR+16); if(pr.cableF) xs.push(256); if(pr.barTop) xs.push(32,268); if(pr.tread) ys.push(76); if(pr.ball) xs.push(pr.ball[0]+30); if(pr.ballF) xs.push(256); if(pr.rail) xs.push(278); if(pr.cabF) ys.push(-35);
  let x=Math.max(0,Math.min(...xs)),X=Math.min(300,Math.max(...xs)),y=Math.max(-35,Math.min(...ys)),h=215-y,w=X-x;
  if(h<w*.62){h=w*.62;y=215-h;} if(w<h*1.15){const m=(x+X)/2;w=h*1.15;x=m-w/2;}
  return e.vb=[x,y,w,h].map(F).join(' ');
}
