/* DE MOVEMENT book · Smart Groups · motor del Generador SG
   Unión literal de los archivos js/motor/ del Generador SG (biblioteca, demandas, zonas, reglas y motor), que es
   la lógica del encargado de diseño de Smart Groups. No toca la pantalla ni guarda nada: recibe datos y devuelve la sesión.
   Solo se han quitado los import/export y se ha sumado el bloque «AÑADIDO PARA DE MOVEMENT book». NO CAMBIAR LAS REGLAS SIN SU VISTO BUENO: hay una prueba que las compara
   con su herramienta original (ver CLAUDE.md, grupos-motor.js). */
(function () {
"use strict";

/* ===== util.js ===== */
function uniq(arr){ return Array.from(new Set(arr)); }

/* ===== biblioteca.js ===== */
const POTENCIA = {
  "Triple flexión": ["Dmbl FRONT SQUAT","STEP-UP dmbl","BACKLUNGE TO CAJÓN dmbl"],
  "Bisagra de cadera": ["SLDL TO CAJÓN+ROT disco","POWER DL viking","CLEAN dmbl","SL HIP-THRUST"],
  "Empuje_H": ["Dmbl FLOOR PRESS","Barbell FLOOR PRESS","PUSH-UP"],
  "Empuje_V": ["LANDMINE SPLIT JERK"],
  "Tracción_H": ["Barbell ROW","SEAL ROW dmbl","(Asimetric) PULL H polea"],
  "Tracción_V": ["(Caballero) PULL V ROT"]
};

const FUERZA = {
  "Triple flexión": {
    GLOBAL: ["Barbell SQUAT","FRONT STACK dmbl","BULGARIAN SQUAT"],
    COORDINATIVO: ["LTL SQUAT dmbl","BACKLUNGE dmbl SA","BACKLUNGE fvit MOCHILA","CROSSED LUNGE dmbl SA","BACKLUNGE+PALLOF PRESS polea","BULGARIAN SQ dmbl SA"],
    "ASISTIDO/ANALÍTICO": ["GOBLET SQUAT dmbl","SPANISH GOBLET SQUAT dmbl","RACK SLIDE SQUAT dmbl","BACKLUNGE dmbl+EXT CUAD fvit","STEP-UP dmbl","EXT CUÁDRICEPS slamball","LANDMINE HACK SQUAT"]
  },
  "Bisagra de cadera": {
    GLOBAL: ["Barbell DL","Barbell HIP-THRUST"],
    COORDINATIVO: ["SLDL dmbl BILAT","SLDL dmbl SA","SLDL viking","AIRPLANES medball","ASIMETRIC DL dmbl SA","ASIMETRIC DL fvit MOCHILA","GLUTEBRIDGE+PALLOF PRESS polea","HIP-THRUST+PALLOF PRESS polea"],
    "ASISTIDO/ANALÍTICO": ["Gb CLAMS","Dmbl RDL","Viking RDL","SL HIP-THRUST","BÁSCULA PÉLVICA dmbl","SUMO DL dmbl","CURL FEMORAL"]
  },
  "Empuje_H": {
    GLOBAL: ["PRESS BANCA barbell","PRESS BANCA dmbl"],
    COORDINATIVO: ["ADD PEC ANTI-ROT polea","(Birdog) EXT TRICEPS SA dmbl","DEADBUG PUSH H viking","(Kneeling) PUSH H SA polea","(Standing) PUSH H SA polea","PUSH H SA polea (ROT EXT RESISTED)","PUSH H SA polea (ROT INT RESISTED)","PRESS ASIMÉTRICO pica","(Deadbug) ADD PECT SA"],
    "ASISTIDO/ANALÍTICO": ["EXT TRICEPS polea","EXT TRICEPS SA polea","ADD PECT polea"]
  },
  "Empuje_V": {
    GLOBAL: ["PUSH OH dmbl","(Caballero) PUSH OH viking","(Caballero) PUSH OH SA landmine"],
    COORDINATIVO: ["PUSH V dmbl+ISO ADD polea","(Caballero) PUSH OH SA dmbl","(Split SQ) PUSH OH SA dmbl","PUSH V SL dmbl"],
    "ASISTIDO/ANALÍTICO": ["ELEVACIÓN LTL","ELEVACIÓN FRONTAL disco","PUSH OH dmbl","(Caballero) PUSH OH viking","(Caballero) PUSH OH SA landmine"]
  },
  "Tracción_H": {
    GLOBAL: ["REMO H barbell","REMO H SA dmbl"],
    COORDINATIVO: ["(Standing) PULL H SA polea","(Caballero) PULL H SA polea","PULL H SL polea","BIRDOG ROW dmbl"],
    "ASISTIDO/ANALÍTICO": ["TRX T","FACEPULL polea","(Sit) PULL SA polea","(Sit) PULL BILAT polea","SEAL ROW dmbl","REMO H SA dmbl","CURL BÍCEPS TRX","CURL BÍCEPS polea","CURL BICEPS mancuerna"]
  },
  "Tracción_V": {
    GLOBAL: ["DOMINADAS"],
    COORDINATIVO: ["BIRDOG ROW polea","PULL V SL polea","(Split SQ) PULL V polea"],
    "ASISTIDO/ANALÍTICO": ["PULL V BILAT polea","PULL V SA polea","PULLOVER polea"]
  }
};

const METABOLICO = {
  "Bisagra": ["Dmbl DL","DMBL DL+STATIC FARMER","MONSTER WALK","SNATCH disco","ESCOLARIS","Dmbl CLEAN"],
  "Triple flexión": ["AIR SQUAT","BACKLUNGE","FRONT SQUAT","ZANCADAS","THRUSTER","WALLBALL","STEP-UP","LTL STEP-UP","GOBLET SQUAT","PUSH CAJÓN","KNEEL TO STAND"],
  "Empujes": ["BURPEES","Dmbl FLOOR PRESS","PUSH PRESS","PUSH-UP","PASES H medball","PASES V medball","PUSH CAJÓN"],
  "Tracciones": ["TRX ROW","CURL BICEPS trx","CURL BICEPS dmbl","BOTES medball","PULL V BATTLE ROPE","AUSTRALIAN PULL UP"],
  "Metabs": ["SKIERG","ROWERG","ASSAULT","DESP.LTL","DESP.FRONTAL","CARRERA","HALF-BURPEE","MOUNTAIN CLIMBERS","BEAST WALK","FARMER WALK"]
};

const DECELERACIONES = ["DECEL SIMETRIC","DECEL ASIMETRIC","DECEL SIMETRIC GIRO","DECEL ASIMETRIC ANTI-ROT",
  "DECEL ASIMETRIC TO DECEL SIMETRIC","DECEL ASIMETRIC DOBLE CONTACTO","DECEL +FRONT STEP","DECEL+LTL STEP","DECEL SL"];

const TABATA = {
  "MMSS": ["HALF BURPEE","BURPEE","REMO FVIT BILAT","PUSH PRESS","CLEAN AND PRESS dmbl","RENEGADE ROW dmbl","MEDBALL CHEST PASS"],
  "MMII": ["AIR SQUAT","BACKLUNGE","Dmbl FRONT SQUAT","SNATCH disco","KNEEL TO STAND","WALLBALL","SQUAT+PASE medball","MONSTER WALK 1-1","JUMPING LUNGE","GOBLET SQUAT"],
  "OTROS": ["DECEL ASIMETRIC","DECEL SIMETRIC","RUSSIAN TWIST MEDBALL","PLANK SHOULDER TAP","GUSANOS","BEAST CRAWL"]
};

// Biblioteca de activación por demanda: se va llenando con las ideas que se aprueban.
const ACTIVACION = {
  "GLU_MAX": [],
  "GLU_MED": [],
  "ADUCT": [],
  "CUAD": [],
  "ISQ": [],
  "DORSIF": [],
  "SURAL": [],
  "ERECT": [],
  "A_EXT": [],
  "A_ROT": [],
  "A_LAT": [],
  "ROT": [],
  "TORAC": [],
  "SERR": [],
  "ESC_POST": [],
  "MANG": [],
  "DORSAL": [],
  "PECT": [],
  "DELT": [],
};

/* ===== demandas.js ===== */
// ---------- Demandas (ETIQUETAS_DEMANDAS.xlsx) ----------
const DEMANDAS = [
  {code:"GLU_MAX", name:"Glúteo mayor"},
  {code:"GLU_MED", name:"Glúteo medio y rotadores"},
  {code:"ADUCT", name:"Aductores"},
  {code:"CUAD", name:"Cuádriceps"},
  {code:"ISQ", name:"Isquiosurales"},
  {code:"DORSIF", name:"Tobillo · dorsiflexión"},
  {code:"SURAL", name:"Tríceps sural y pie"},
  {code:"ATERR", name:"Aterrizaje / deceleración"},
  {code:"ERECT", name:"Extensores de tronco"},
  {code:"A_EXT", name:"Core anti-extensión"},
  {code:"A_ROT", name:"Core anti-rotación"},
  {code:"A_LAT", name:"Core anti-flexión lateral"},
  {code:"ROT", name:"Rotación de tronco"},
  {code:"TORAC", name:"Columna torácica"},
  {code:"SERR", name:"Serrato anterior"},
  {code:"ESC_POST", name:"Escápula posterior"},
  {code:"MANG", name:"Manguito rotador"},
  {code:"DORSAL", name:"Dorsal ancho"},
  {code:"PECT", name:"Pectoral"},
  {code:"DELT", name:"Deltoides"},
  {code:"BRAZO", name:"Brazo y agarre"},
];
const DEMANDA_NOMBRE = {}; DEMANDAS.forEach(d=>{ DEMANDA_NOMBRE[d.code] = d.name; });
const DEMANDA_DESC = {"GLU_MAX": "Extensión de cadera", "GLU_MED": "Estabilidad lateral de cadera, control del valgo y de la rotación", "ADUCT": "Aductores de cadera", "CUAD": "Extensión de rodilla", "ISQ": "Bisagra, excéntrico de isquios, flexión de rodilla", "DORSIF": "Movilidad y control de tobillo en flexión dorsal (profundidad de sentadilla, rodilla por delante)", "SURAL": "Flexión plantar, rigidez de tobillo, estabilidad del pie", "ATERR": "Absorción excéntrica y rigidez reactiva al frenar o aterrizar", "ERECT": "Mantener la columna neutra bajo carga (anti-flexión)", "A_EXT": "Pared anterior: no arquear (deadbug, plancha)", "A_ROT": "Resistir la rotación (pallof, cargas a una mano)", "A_LAT": "No inclinarse hacia el lado cargado (suitcase, cargas unilaterales)", "ROT": "Generar y transferir fuerza rotacional (lanzamientos, giros)", "TORAC": "Extensión y rotación torácica (overhead, rotaciones)", "SERR": "Protracción y rotación superior escapular", "ESC_POST": "Trapecio medio/inferior, romboides, deltoides posterior: retracción y depresión", "MANG": "Rotación externa y centraje de la cabeza humeral", "DORSAL": "Tracciones, pullover, fijar la barra en bisagras", "PECT": "Empuje horizontal, aducción horizontal", "DELT": "Empuje vertical, elevaciones", "BRAZO": "Bíceps, tríceps, antebrazo y agarre"};
const NO_ACTIVABLES = new Set(["BRAZO","ATERR"]); // brazo no se activa; el aterrizaje lo cubre la pliometría del calendario
const CORE_DEMANDAS = ["A_EXT","A_ROT","A_LAT"];
// nombre -> [principales, secundarias]
const TAGS = {
  "Dmbl FRONT SQUAT": [["CUAD", "GLU_MAX"], ["A_EXT", "DORSIF", "ERECT"]],
  "STEP-UP dmbl": [["CUAD", "GLU_MAX", "GLU_MED"], ["SURAL", "DORSIF"]],
  "BACKLUNGE TO CAJÓN dmbl": [["CUAD", "GLU_MAX", "GLU_MED"], ["SURAL", "ADUCT"]],
  "GOBLET SQUAT": [["CUAD", "GLU_MAX"], ["A_EXT", "DORSIF", "ADUCT"]],
  "SLDL TO CAJÓN+ROT disco": [["GLU_MAX", "ISQ", "ROT"], ["GLU_MED", "ERECT"]],
  "POWER DL viking": [["GLU_MAX", "ISQ", "ERECT"], ["DORSAL", "BRAZO"]],
  "CLEAN dmbl": [["GLU_MAX", "ISQ"], ["ESC_POST", "SURAL", "ERECT"]],
  "SL HIP-THRUST": [["GLU_MAX", "GLU_MED"], ["ISQ", "A_ROT"]],
  "Dmbl FLOOR PRESS": [["PECT", "BRAZO"], ["MANG", "ESC_POST"]],
  "Barbell FLOOR PRESS": [["PECT", "BRAZO"], ["MANG", "ESC_POST"]],
  "PUSH-UP": [["PECT", "SERR"], ["A_EXT", "BRAZO"]],
  "LANDMINE SPLIT JERK": [["DELT", "SERR", "CUAD"], ["A_ROT", "GLU_MED"]],
  "Barbell ROW": [["DORSAL", "ESC_POST"], ["ERECT", "ISQ", "BRAZO"]],
  "SEAL ROW dmbl": [["ESC_POST", "DORSAL"], ["BRAZO"]],
  "(Asimetric) PULL H polea": [["DORSAL", "ESC_POST", "A_ROT"], ["GLU_MED", "BRAZO"]],
  "(Caballero) PULL V ROT": [["DORSAL", "ROT"], ["ESC_POST", "GLU_MED", "TORAC"]],
  "(Caballero) BOTE ROTACIONAL": [["ROT", "TORAC"], ["GLU_MED", "A_ROT"]],
  "DECEL SIMETRIC": [["ATERR", "CUAD"], ["GLU_MAX", "SURAL"]],
  "DECEL ASIMETRIC": [["ATERR", "CUAD", "GLU_MED"], ["GLU_MAX", "SURAL"]],
  "DECEL SIMETRIC GIRO": [["ATERR", "CUAD"], ["A_ROT", "GLU_MED", "SURAL"]],
  "DECEL ASIMETRIC ANTI-ROT": [["ATERR", "A_ROT", "GLU_MED"], ["CUAD", "SURAL"]],
  "DECEL ASIMETRIC TO DECEL SIMETRIC": [["ATERR", "CUAD", "GLU_MED"], ["GLU_MAX", "SURAL"]],
  "DECEL ASIMETRIC DOBLE CONTACTO": [["ATERR", "SURAL", "GLU_MED"], ["CUAD", "GLU_MAX"]],
  "DECEL +FRONT STEP": [["ATERR", "CUAD"], ["GLU_MAX", "SURAL", "GLU_MED"]],
  "DECEL+LTL STEP": [["ATERR", "GLU_MED", "ADUCT"], ["CUAD", "SURAL"]],
  "DECEL SL": [["ATERR", "GLU_MED", "CUAD"], ["SURAL", "DORSIF"]],
  "Barbell SQUAT": [["CUAD", "GLU_MAX", "ERECT"], ["ADUCT", "DORSIF"]],
  "FRONT STACK dmbl": [["CUAD", "GLU_MAX"], ["A_EXT", "ERECT", "DORSIF"]],
  "BULGARIAN SQUAT": [["CUAD", "GLU_MAX", "GLU_MED"], ["ADUCT", "DORSIF"]],
  "LTL SQUAT dmbl": [["ADUCT", "GLU_MED", "CUAD"], ["GLU_MAX", "DORSIF"]],
  "BACKLUNGE dmbl SA": [["CUAD", "GLU_MAX", "A_LAT"], ["GLU_MED", "ADUCT"]],
  "BACKLUNGE fvit MOCHILA": [["CUAD", "GLU_MAX", "GLU_MED"], ["ADUCT", "SURAL"]],
  "CROSSED LUNGE dmbl SA": [["GLU_MED", "CUAD", "GLU_MAX"], ["A_LAT", "ADUCT"]],
  "BACKLUNGE+PALLOF PRESS polea": [["A_ROT", "CUAD", "GLU_MAX"], ["GLU_MED", "ADUCT"]],
  "BULGARIAN SQ dmbl SA": [["CUAD", "GLU_MAX", "GLU_MED"], ["A_LAT", "ADUCT"]],
  "GOBLET SQUAT dmbl": [["CUAD", "GLU_MAX"], ["A_EXT", "DORSIF", "ADUCT"]],
  "SPANISH GOBLET SQUAT dmbl": [["CUAD"], ["A_EXT", "GLU_MAX"]],
  "RACK SLIDE SQUAT dmbl": [["CUAD"], ["GLU_MAX", "DORSIF"]],
  "BACKLUNGE dmbl+EXT CUAD fvit": [["CUAD", "GLU_MAX"], ["GLU_MED"]],
  "EXT CUÁDRICEPS slamball": [["CUAD"], []],
  "LANDMINE HACK SQUAT": [["CUAD", "GLU_MAX"], ["DORSIF", "ADUCT"]],
  "BULGARIAN SQUAT RACK ASSISTED": [["CUAD", "GLU_MAX"], ["GLU_MED", "DORSIF"]],
  "Barbell DL": [["GLU_MAX", "ISQ", "ERECT"], ["DORSAL", "BRAZO"]],
  "Barbell HIP-THRUST": [["GLU_MAX"], ["ISQ", "A_EXT"]],
  "SLDL dmbl BILAT": [["ISQ", "GLU_MAX", "GLU_MED"], ["A_ROT", "SURAL"]],
  "SLDL dmbl SA": [["GLU_MED", "ISQ", "A_ROT"], ["GLU_MAX", "SURAL"]],
  "SLDL viking": [["ISQ", "GLU_MAX", "GLU_MED"], ["ERECT", "SURAL"]],
  "AIRPLANES medball": [["GLU_MED", "A_ROT"], ["GLU_MAX", "ISQ", "SURAL"]],
  "ASIMETRIC DL dmbl SA": [["GLU_MAX", "ISQ", "GLU_MED"], ["A_ROT", "A_LAT"]],
  "ASIMETRIC DL fvit MOCHILA": [["GLU_MAX", "ISQ", "GLU_MED"], ["ERECT"]],
  "GLUTEBRIDGE+PALLOF PRESS polea": [["GLU_MAX", "A_ROT"], ["ISQ", "GLU_MED"]],
  "HIP-THRUST+PALLOF PRESS polea": [["GLU_MAX", "A_ROT"], ["GLU_MED", "ISQ"]],
  "Gb CLAMS": [["GLU_MED"], []],
  "Dmbl RDL": [["ISQ", "GLU_MAX", "ERECT"], ["DORSAL", "BRAZO"]],
  "Viking RDL": [["ISQ", "GLU_MAX", "ERECT"], ["DORSAL", "BRAZO"]],
  "BÁSCULA PÉLVICA dmbl": [["GLU_MAX"], ["A_EXT", "ISQ"]],
  "SUMO DL dmbl": [["GLU_MAX", "ADUCT"], ["CUAD", "ERECT", "ISQ"]],
  "CURL FEMORAL": [["ISQ"], ["SURAL"]],
  "PRESS BANCA barbell": [["PECT", "BRAZO"], ["ESC_POST", "MANG"]],
  "PRESS BANCA dmbl": [["PECT", "BRAZO"], ["MANG", "ESC_POST"]],
  "ADD PEC ANTI-ROT polea": [["PECT", "A_ROT"], ["SERR", "MANG"]],
  "(Birdog) EXT TRICEPS SA dmbl": [["BRAZO", "A_ROT"], ["A_EXT", "SERR", "GLU_MAX"]],
  "DEADBUG PUSH H viking": [["A_EXT", "PECT"], ["BRAZO", "SERR"]],
  "(Kneeling) PUSH H SA polea": [["PECT", "A_ROT"], ["SERR", "BRAZO", "GLU_MAX"]],
  "(Standing) PUSH H SA polea": [["PECT", "A_ROT"], ["SERR", "BRAZO", "GLU_MED"]],
  "PUSH H SA polea (ROT EXT RESISTED)": [["PECT", "A_ROT"], ["SERR", "MANG"]],
  "PUSH H SA polea (ROT INT RESISTED)": [["PECT", "A_ROT"], ["SERR", "MANG"]],
  "PRESS ASIMÉTRICO pica": [["PECT", "A_ROT"], ["SERR", "MANG"]],
  "(Deadbug) ADD PECT SA": [["PECT", "A_EXT"], ["A_ROT", "SERR"]],
  "EXT TRICEPS polea": [["BRAZO"], []],
  "EXT TRICEPS SA polea": [["BRAZO"], []],
  "ADD PECT polea": [["PECT"], ["SERR"]],
  "PUSH OH dmbl": [["DELT", "SERR", "BRAZO"], ["A_EXT", "TORAC"]],
  "(Caballero) PUSH OH viking": [["DELT", "SERR"], ["TORAC", "A_EXT", "GLU_MED"]],
  "(Caballero) PUSH OH SA landmine": [["DELT", "SERR", "A_ROT"], ["PECT", "GLU_MED"]],
  "PUSH V dmbl+ISO ADD polea": [["DELT", "SERR"], ["A_ROT", "BRAZO"]],
  "(Caballero) PUSH OH SA dmbl": [["DELT", "SERR", "A_LAT"], ["GLU_MED", "TORAC"]],
  "(Split SQ) PUSH OH SA dmbl": [["DELT", "SERR", "A_LAT"], ["GLU_MED", "TORAC"]],
  "PUSH V SL dmbl": [["DELT", "SERR", "GLU_MED"], ["TORAC", "A_EXT"]],
  "ELEVACIÓN LTL": [["DELT"], ["MANG", "SERR"]],
  "ELEVACIÓN FRONTAL disco": [["DELT"], ["SERR", "A_EXT"]],
  "REMO H barbell": [["DORSAL", "ESC_POST"], ["ERECT", "ISQ", "BRAZO"]],
  "REMO H SA dmbl": [["DORSAL", "ESC_POST"], ["A_ROT", "BRAZO"]],
  "PULL H SA polea": [["DORSAL", "ESC_POST", "A_ROT"], ["BRAZO"]],
  "(Standing) PULL H SA polea": [["DORSAL", "ESC_POST", "A_ROT"], ["GLU_MED", "BRAZO"]],
  "(Caballero) PULL H SA polea": [["DORSAL", "ESC_POST", "A_ROT"], ["GLU_MED", "BRAZO"]],
  "PULL H SL polea": [["DORSAL", "ESC_POST", "GLU_MED"], ["A_ROT", "SURAL"]],
  "BIRDOG ROW dmbl": [["DORSAL", "A_ROT", "ESC_POST"], ["A_EXT", "GLU_MAX"]],
  "TRX T": [["ESC_POST"], ["MANG", "A_EXT"]],
  "FACEPULL polea": [["ESC_POST", "MANG"], []],
  "(Sit) PULL SA polea": [["DORSAL", "ESC_POST"], ["BRAZO", "A_ROT"]],
  "(Sit) PULL BILAT polea": [["DORSAL", "ESC_POST"], ["BRAZO"]],
  "CURL BÍCEPS TRX": [["BRAZO"], ["A_EXT"]],
  "CURL BÍCEPS polea": [["BRAZO"], []],
  "CURL BICEPS mancuerna": [["BRAZO"], []],
  "DOMINADAS": [["DORSAL", "ESC_POST", "BRAZO"], ["A_EXT"]],
  "PULL SA polea": [["DORSAL", "ESC_POST"], ["A_ROT", "BRAZO"]],
  "BIRDOG ROW polea": [["DORSAL", "A_ROT"], ["A_EXT", "ESC_POST", "GLU_MAX"]],
  "PULL V SL polea": [["DORSAL", "GLU_MED"], ["ESC_POST", "A_EXT", "SURAL"]],
  "(Split SQ) PULL V polea": [["DORSAL", "ESC_POST"], ["GLU_MED", "CUAD", "A_EXT"]],
  "PULL V BILAT polea": [["DORSAL", "ESC_POST"], ["BRAZO"]],
  "PULL V SA polea": [["DORSAL", "ESC_POST"], ["A_LAT", "BRAZO"]],
  "PULLOVER polea": [["DORSAL"], ["A_EXT", "BRAZO"]],
  "Dmbl DL": [["GLU_MAX", "ISQ"], ["ERECT", "BRAZO", "DORSAL"]],
  "DMBL DL+STATIC FARMER": [["GLU_MAX", "BRAZO"], ["ISQ", "ERECT", "ESC_POST"]],
  "MONSTER WALK": [["GLU_MED"], ["GLU_MAX", "CUAD"]],
  "SNATCH disco": [["GLU_MAX", "ISQ"], ["DELT", "SERR", "ESC_POST"]],
  "ESCOLARIS": [[], []],
  "Dmbl CLEAN": [["GLU_MAX", "ISQ"], ["ESC_POST", "SURAL", "ERECT"]],
  "AIR SQUAT": [["CUAD", "GLU_MAX"], ["DORSIF"]],
  "BACKLUNGE": [["CUAD", "GLU_MAX"], ["GLU_MED"]],
  "FRONT SQUAT": [["CUAD", "GLU_MAX"], ["A_EXT", "DORSIF", "ERECT"]],
  "ZANCADAS": [["CUAD", "GLU_MAX"], ["GLU_MED", "ADUCT"]],
  "THRUSTER": [["CUAD", "GLU_MAX", "DELT"], ["SERR", "A_EXT"]],
  "WALLBALL": [["CUAD", "GLU_MAX", "DELT"], ["SERR", "A_EXT"]],
  "STEP-UP": [["CUAD", "GLU_MAX"], ["GLU_MED", "SURAL"]],
  "LTL STEP-UP": [["GLU_MED", "CUAD"], ["GLU_MAX", "ADUCT"]],
  "PUSH CAJÓN": [["CUAD", "GLU_MAX"], ["SURAL", "SERR", "A_EXT"]],
  "KNEEL TO STAND": [["GLU_MAX", "CUAD"], ["GLU_MED", "A_EXT"]],
  "BURPEES": [["PECT", "CUAD"], ["GLU_MAX", "A_EXT", "ATERR"]],
  "PUSH PRESS": [["DELT", "CUAD"], ["SERR", "BRAZO", "GLU_MAX"]],
  "PASES H medball": [["PECT", "SERR"], ["BRAZO"]],
  "PASES V medball": [["DELT", "SERR"], ["A_EXT", "BRAZO"]],
  "TRX ROW": [["DORSAL", "ESC_POST"], ["A_EXT", "BRAZO"]],
  "CURL BICEPS trx": [["BRAZO"], ["A_EXT"]],
  "CURL BICEPS dmbl": [["BRAZO"], []],
  "BOTES medball": [["DORSAL", "A_EXT"], ["GLU_MAX", "BRAZO"]],
  "PULL V BATTLE ROPE": [["DORSAL", "DELT"], ["A_EXT", "BRAZO", "CUAD"]],
  "AUSTRALIAN PULL UP": [["DORSAL", "ESC_POST"], ["A_EXT", "GLU_MAX", "BRAZO"]],
  "SKIERG": [["DORSAL", "BRAZO"], ["A_EXT", "GLU_MAX"]],
  "ROWERG": [["CUAD", "GLU_MAX", "DORSAL"], ["ESC_POST", "ERECT"]],
  "ASSAULT": [["CUAD", "GLU_MAX"], ["DORSAL", "PECT"]],
  "DESP.LTL": [["GLU_MED", "ADUCT"], ["SURAL", "CUAD", "ATERR"]],
  "DESP.FRONTAL": [["SURAL", "GLU_MAX", "ISQ"], ["CUAD", "ATERR"]],
  "CARRERA": [["SURAL", "GLU_MAX", "ISQ"], ["CUAD", "DORSIF"]],
  "HALF-BURPEE": [["A_EXT", "CUAD"], ["GLU_MAX", "SERR"]],
  "MOUNTAIN CLIMBERS": [["A_EXT", "SERR"], ["CUAD"]],
  "BEAST WALK": [["A_EXT", "SERR"], ["CUAD", "DELT", "A_ROT"]],
  "FARMER WALK": [["BRAZO", "ESC_POST"], ["ERECT", "GLU_MED", "SURAL"]],
  "HALF BURPEE": [["A_EXT", "CUAD"], ["GLU_MAX", "SERR"]],
  "BURPEE": [["PECT", "CUAD"], ["GLU_MAX", "A_EXT", "ATERR"]],
  "REMO FVIT BILAT": [["DORSAL", "ESC_POST"], ["BRAZO"]],
  "CLEAN AND PRESS dmbl": [["GLU_MAX", "DELT"], ["ISQ", "SERR", "CUAD"]],
  "RENEGADE ROW dmbl": [["A_ROT", "DORSAL"], ["SERR", "A_EXT", "ESC_POST"]],
  "MEDBALL CHEST PASS": [["PECT", "SERR"], ["BRAZO"]],
  "SQUAT+PASE medball": [["CUAD", "GLU_MAX"], ["PECT", "SERR"]],
  "MONSTER WALK 1-1": [["GLU_MED"], ["GLU_MAX", "CUAD"]],
  "JUMPING LUNGE": [["CUAD", "GLU_MAX", "ATERR"], ["GLU_MED", "SURAL"]],
  "RUSSIAN TWIST MEDBALL": [["ROT"], ["TORAC", "A_EXT"]],
  "PLANK SHOULDER TAP": [["A_ROT", "A_EXT"], ["SERR"]],
  "GUSANOS": [["A_EXT", "SERR"], ["ISQ", "DELT"]],
  "BEAST CRAWL": [["A_EXT", "SERR"], ["CUAD", "DELT", "A_ROT"]],
};

/* ===== zonas.js ===== */

// Movilidad: 5 zonas que se movilizan al principio de la sesión. Se calculan a partir de las demandas
// de la parte principal (DEMANDA_A_SUB dice cuánto pide cada demanda a cada zona).
const ZONAS = [
  {code:"TOBILLO", name:"Tobillo", desc:"Dorsiflexión y control del pie (sentadillas, zancadas, saltos)"},
  {code:"CADERA", name:"Cadera", desc:"Flexión, extensión y rotación de cadera y aductores (bisagras, sentadillas, zancadas, 90/90, CARs de cadera)"},
  {code:"COLUMNA", name:"Columna", desc:"Segmentación de columna, control lumbopélvico y columna torácica (extensión y rotación)"},
  {code:"RESPIRACION", name:"Respiración", desc:"Patrón respiratorio: expansión costal, espiración larga y posición de las costillas"},
  {code:"HOMBRO", name:"Hombro", desc:"Flexión por encima de la cabeza, rotación y control escapular"},
];
const ZONA_NOMBRE = {}, ZONA_DESC = {};
ZONAS.forEach(z=>{ ZONA_NOMBRE[z.code] = z.name; ZONA_DESC[z.code] = z.desc; });
// Matiz de cadera: no se muestra ni hay que clasificarlo a mano. Sirve para que, cuando sale CADERA,
// se elija el tipo de movilidad de cadera que pide la sesión (p. ej. extensión si hay zancadas).
const SUB_CADERA = {CAD_FLEX:"flexión y cadena posterior", CAD_EXT:"extensión (flexores de cadera y cuádriceps en longitud)", CAD_ROT:"rotación y aductores"};
const SUB_CODIGO = {FLEX:"CAD_FLEX", EXT:"CAD_EXT", ROT:"CAD_ROT"};
// Códigos antiguos de movilidad → zonas nuevas (para ejercicios y sesiones guardados antes del cambio).
const ZONA_ANTIGUA = {CAD_FLEX:"CADERA", CAD_EXT:"CADERA", CAD_ROT:"CADERA", TORACICA:"COLUMNA"};
function normZonas(codes){
  const zonas = [], subs = [];
  (codes || []).forEach(c=>{
    c = String(c);
    if(ZONA_NOMBRE[c]) zonas.push(c);
    if(ZONA_ANTIGUA[c]) zonas.push(ZONA_ANTIGUA[c]);
    if(SUB_CADERA[c]) subs.push(c);
  });
  return uniq(zonas).concat(uniq(subs));
}
const DEMANDA_A_SUB = {
  DORSIF: {TOBILLO:1},
  SURAL: {TOBILLO:0.6},
  ATERR: {TOBILLO:0.5, CAD_FLEX:0.3},
  CUAD: {CAD_EXT:0.6, TOBILLO:0.4},
  GLU_MAX: {CAD_FLEX:0.5, CAD_EXT:0.5},
  ISQ: {CAD_FLEX:1},
  ERECT: {CAD_FLEX:0.5, COLUMNA:0.5},
  GLU_MED: {CAD_ROT:1},
  ADUCT: {CAD_ROT:1},
  A_EXT: {COLUMNA:0.3, RESPIRACION:0.4},
  A_ROT: {COLUMNA:0.3, TORACICA:0.3},
  A_LAT: {COLUMNA:0.2, RESPIRACION:0.3},
  ROT: {TORACICA:1, CAD_ROT:0.4},
  TORAC: {TORACICA:1},
  SERR: {HOMBRO:0.6, TORACICA:0.2},
  ESC_POST: {HOMBRO:0.4, TORACICA:0.4},
  MANG: {HOMBRO:1},
  DORSAL: {HOMBRO:0.6, TORACICA:0.3},
  PECT: {HOMBRO:0.5, TORACICA:0.3},
  DELT: {HOMBRO:1, TORACICA:0.4},
};
// Lo mismo sumado por zona (cadera = sus tres matices; torácica = columna).
const DEMANDA_A_ZONA = {};
Object.keys(DEMANDA_A_SUB).forEach(d=>{
  const m = {};
  Object.keys(DEMANDA_A_SUB[d]).forEach(k=>{ const z = ZONA_ANTIGUA[k] || k; m[z] = (m[z] || 0) + DEMANDA_A_SUB[d][k]; });
  DEMANDA_A_ZONA[d] = m;
});
// Biblioteca de movilidad por zona: se va llenando con las ideas que se aprueban.
const MOVILIDAD = {}; ZONAS.forEach(z=>{ MOVILIDAD[z.code] = []; });

/* ===== reglas.js ===== */

const EXENTOS = new Set(["Barbell SQUAT","Barbell DL","PRESS BANCA barbell","DOMINADAS"]);
const VENTANA_SESIONES = 10; // respaldo: solo para ejercicios cuyo historial no tenga semana/mes/año guardados
const VENTANA_SEMANAS = 2;   // un ejercicio usado hace 0, 1 o 2 semanas (del sistema semana 1-5 del mes) se marca repetido

const WEEKDAYS = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

// Índice absoluto y comparable de "semana N del mes M del año Y", tratando cada mes como 5 huecos de semana.
function absWeek(month, year, week){
  return (year*12 + (month-1))*5 + week;
}

// Biblioteca base indexada por clave "Patrón|Columna" (o claves fijas para Potencia/Deceleración/Metabólico),
// para poder fusionarla con los ejercicios que el usuario añade a mano (CUSTOM).
const LIBRARY = {};
LIBRARY["Deceleracion"] = DECELERACIONES;
Object.keys(POTENCIA).forEach(k=>{ LIBRARY["Potencia|"+k] = POTENCIA[k]; });
Object.keys(FUERZA).forEach(patron=>{
  Object.keys(FUERZA[patron]).forEach(col=>{ LIBRARY[patron+"|"+col] = FUERZA[patron][col]; });
});
Object.keys(METABOLICO).forEach(k=>{ LIBRARY["Metabolico|"+k] = METABOLICO[k]; });
Object.keys(TABATA).forEach(k=>{ LIBRARY["Tabata|"+k] = TABATA[k]; });
Object.keys(ACTIVACION).forEach(k=>{ LIBRARY["Activacion|"+k] = ACTIVACION[k]; });
Object.keys(MOVILIDAD).forEach(k=>{ LIBRARY["Movilidad|"+k] = MOVILIDAD[k]; });

// Peso de cada hueco de la parte principal al sumar demandas, y de cada etiqueta.
const PESO_SLOT = {"Potencia":2, "Deceleracion":1, "GLOBAL":3, "COORDINATIVO":1.5, "ASISTIDO/ANALÍTICO":1.5, "Metabolico":0.75};
const PESO_TAG = {P:2, S:1};
const UMBRAL_DEMANDA = 3; // por debajo de esto una demanda no se considera "exigida" en la sesión
// Media de cada demanda en la biblioteca de la parte principal: sirve para puntuar lo que la sesión
// exige POR ENCIMA de lo habitual (si no, glúteo mayor ganaría casi siempre).
const MEDIA_DEMANDA = (function(){
  const nombres = Array.from(new Set(Object.keys(LIBRARY)
    .filter(k=>!k.startsWith("Tabata|") && !k.startsWith("Activacion|") && !k.startsWith("Movilidad|"))
    .reduce((acc,k)=>acc.concat(LIBRARY[k]), [])));
  const m = {}; DEMANDAS.forEach(d=>{ m[d.code] = 0; });
  let n = 0;
  nombres.forEach(nm=>{
    const t = TAGS[nm]; if(!t) return; n++;
    t[0].forEach(c=>{ m[c] += PESO_TAG.P; });
    t[1].forEach(c=>{ m[c] += PESO_TAG.S; });
  });
  Object.keys(m).forEach(c=>{ m[c] = n ? m[c]/n : 0; });
  return m;
})();

const TIPOS = {
  A1: {pesado:"Triple flexión", potencia:"Tracción", coordinativo:"Bisagra de cadera", tercero:"Empuje"},
  A2: {pesado:"Bisagra de cadera", potencia:"Empuje", coordinativo:"Triple flexión", tercero:"Tracción"},
  B1: {pesado:"Empuje", potencia:"Bisagra de cadera", coordinativo:"Tracción", tercero:"Triple flexión"},
  B2: {pesado:"Tracción", potencia:"Triple flexión", coordinativo:"Empuje", tercero:"Bisagra de cadera"}
};

// Activación combinada: se juntan las demandas de dos en dos. Una de tren inferior con una de tren
// superior o core se pueden hacer a la vez; tobillo y pie se suman a casi cualquier ejercicio (FLEX PLANTAR).
const TREN_INFERIOR = new Set(["GLU_MAX","GLU_MED","ADUCT","CUAD","ISQ","DORSIF","SURAL"]);
const COMODIN = new Set(["DORSIF","SURAL"]);
function compatibles(a, b){
  if(COMODIN.has(a) || COMODIN.has(b)) return true;
  return TREN_INFERIOR.has(a) !== TREN_INFERIOR.has(b);
}

/* ===== motor.js ===== */
// Motor de generación de sesiones, portado de generador_sg_referencia.html.
// No toca la pantalla ni guarda nada: recibe datos y devuelve la sesión.
// El cuerpo de las funciones es el del original; solo se ha quitado lo que pintaba en pantalla.

const MAX_HISTORIAL = 60; // sesiones recientes que mira el motor (igual que la app original)

// Día, semana del mes (1-5), mes y año de una fecha.
function partesDeFecha(d){
  return {
    weekday: WEEKDAYS[(d.getDay() + 6) % 7],
    week: Math.min(5, Math.ceil(d.getDate() / 7)),
    month: d.getMonth() + 1,
    year: d.getFullYear()
  };
}

// random: función que devuelve un número entre 0 y 1 (los tests la cambian para repetir el mismo azar).
function crearMotor({random = Math.random, hoy = new Date()} = {}){
  // ---------- Estado ----------
  let tipo = null;
  let orient = {Empuje:"H", Tracción:"H"};
  let metCounts = {"Bisagra":0,"Triple flexión":0,"Empujes":0,"Tracciones":0,"Metabs":0};
  let tabCounts = {"MMSS":0,"MMII":0,"OTROS":0};
  let actCount = 3;
  let movCount = 3;
  let slots = [];
  let usageMap = {};
  let weekGapByKey = {};
  let weekGapByName = {};
  let history = [];
  let CUSTOM = {};
  const ACT_DESC = {};
  const inicio = partesDeFecha(hoy);
  let sessionWeekday = inicio.weekday, sessionWeek = inicio.week, sessionMonth = inicio.month, sessionYear = inicio.year;

  function isTerceroPatron(base){
    return !!tipo && TIPOS[tipo].tercero === base;
  }
  // Orientación efectiva a usar: "random" solo es válido cuando el patrón es el 3er ejercicio.
  function effectiveOrient(base){
    if(orient[base] === "random" && !isTerceroPatron(base)) return "H";
    return orient[base];
  }
  function displayPatron(base, contexto){
    if(base === "Empuje" || base === "Tracción"){
      const o = contexto === "tercero" ? orient[base] : effectiveOrient(base);
      if(o === "random") return base + " (aleatorio H/V)";
      return base + " " + (o === "H" ? "horizontal" : "vertical");
    }
    return base;
  }

  // Cambiar la cantidad de TABATA o de metabólico con una sesión ya generada: se añaden o quitan
  // solo esos huecos, sin tocar el resto de la sesión.
  const ORDEN_COL = ["Tabata", "Potencia", "Deceleracion", "GLOBAL", "COORDINATIVO", "ASISTIDO/ANALÍTICO", "Metabolico"];
  function rangoSlot(s){
    const c = ORDEN_COL.indexOf(s.columnKey);
    const cats = s.columnKey === "Tabata" ? Object.keys(tabCounts) : s.columnKey === "Metabolico" ? Object.keys(metCounts) : [];
    return c * 100 + Math.max(0, cats.indexOf(s.patronBase));
  }
  function ajustarHuecos(columnKey, bloque, cat, n){
    if(!slots.length) return;
    const actuales = slots.filter(s=>s.columnKey === columnKey && s.patronBase === cat);
    if(actuales.length > n){
      const quitar = new Set(actuales.slice(n));
      slots = slots.filter(s=>!quitar.has(s));
    } else {
      for(let i = actuales.length; i < n; i++){
        const {pool, keys} = poolFor(cat, columnKey);
        const r = pick(pool, usedNamesExcept(-1), undefined, columnKey);
        slots.push({bloque, patron: displayPatron(cat, ""), patronBase: cat, columnKey, keys, columna: cat, name: r.name, tier: r.tier, pool});
      }
    }
    const secs = slots.filter(s=>SEC[s.columnKey]);
    const resto = slots.filter(s=>!SEC[s.columnKey]).map((s, i)=>({s, i}))
      .sort((a, b)=>(rangoSlot(a.s) - rangoSlot(b.s)) || (a.i - b.i)).map(x=>x.s);
    slots = secs.concat(resto);
    if(PESO_SLOT[columnKey] !== undefined) refreshSecciones();
  }

  // ---------- Historial / no-repetición ----------
  function sessionsAgoMap(){
    // Respaldo: solo relevante para sesiones antiguas sin semana/mes/año guardados.
    // history ya viene ordenado desc por createdAt (más reciente primero)
    const map = {};
    history.slice(0, VENTANA_SESIONES + 5).forEach((doc, idx)=>{
      const ejercicios = (doc.exercises || []);
      ejercicios.forEach(ex=>{
        if(map[ex.name] === undefined) map[ex.name] = idx + 1; // 1 = sesión más reciente
      });
    });
    return map;
  }

  // Identidad de "grupo de repetición": un mismo ejercicio en dos grupos distintos (p.ej.
  // "DECEL ASIMETRIC" en Deceleraciones del Bloque 1 vs. en TABATA/OTROS) no comparte contador.
  function trackKey(columnKey, name){ return (columnKey || "") + "::" + name; }

  // Para cada ejercicio, nº de semanas (sistema semana 1-5 del mes) desde su uso más reciente
  // respecto a la sesión que se está montando ahora. Solo usa entradas del historial que tengan
  // semana/mes/año guardados; las entradas antiguas sin esos datos quedan fuera (las cubre usageMap).
  // byKey: por grupo+ejercicio (sesiones guardadas ya con columnKey). byName: respaldo por solo
  // nombre, para sesiones guardadas con semana/mes/año pero sin columnKey (justo antes de este cambio).
  function computeWeekGapMaps(){
    const byKey = {};
    const byName = {};
    const targetAbs = absWeek(sessionMonth, sessionYear, sessionWeek);
    history.forEach(doc=>{
      if(!doc.week || !doc.month || !doc.year) return;
      const entryAbs = absWeek(doc.month, doc.year, doc.week);
      const gap = targetAbs - entryAbs;
      if(gap < 0) return; // sesión "futura" respecto a la que se está montando: no cuenta como uso previo
      (doc.exercises || []).forEach(ex=>{
        if(ex.columnKey){
          const k = trackKey(ex.columnKey, ex.name);
          if(byKey[k] === undefined || gap < byKey[k]) byKey[k] = gap;
        } else {
          if(byName[ex.name] === undefined || gap < byName[ex.name]) byName[ex.name] = gap;
        }
      });
    });
    return {byKey, byName};
  }

  // Único punto de verdad sobre si un ejercicio está "libre" (prioritario) o "repetido" DENTRO
  // de su grupo (columnKey: Deceleracion, Tabata, Potencia, GLOBAL, COORDINATIVO, ASISTIDO/ANALÍTICO,
  // Metabolico) — el mismo nombre en otro grupo no cuenta como uso:
  // 1) exentos (básicos con barra) siempre libres
  // 2) si hay dato de semana para ese ejercicio+grupo: libre si han pasado más de VENTANA_SEMANAS semanas
  // 3) si no, respaldo por semana pero sin grupo guardado (sesiones de transición, comparten por nombre)
  // 4) si no, respaldo por nº de sesión (historial antiguo sin semana/mes/año)
  // 5) sin ningún historial: libre
  function isLibre(name, columnKey){
    if(EXENTOS.has(name)) return true;
    const k = trackKey(columnKey, name);
    if(weekGapByKey[k] !== undefined) return weekGapByKey[k] > VENTANA_SEMANAS;
    if(weekGapByName[name] !== undefined) return weekGapByName[name] > VENTANA_SEMANAS;
    if(usageMap[name] !== undefined) return usageMap[name] > VENTANA_SESIONES;
    return true;
  }

  // Claves de biblioteca que alimentan un slot dado (2 claves solo en el caso "aleatorio" H+V).
  function resolveKeys(patronBase, columnKey){
    if(columnKey === "Deceleracion") return ["Deceleracion"];
    if(columnKey === "Metabolico") return ["Metabolico|"+patronBase];
    if(columnKey === "Tabata") return ["Tabata|"+patronBase];
    if(columnKey === "Activacion") return ["Activacion|"+patronBase];
    if(columnKey === "Movilidad") return ["Movilidad|"+patronBase];
    const isOrientable = patronBase === "Empuje" || patronBase === "Tracción";
    if(columnKey === "Potencia"){
      const key = isOrientable ? "Potencia|"+patronBase+"_"+effectiveOrient(patronBase) : "Potencia|"+patronBase;
      return [key];
    }
    if(!isOrientable) return [patronBase+"|"+columnKey];
    const o = columnKey === "ASISTIDO/ANALÍTICO" ? orient[patronBase] : effectiveOrient(patronBase);
    if(o === "random") return [patronBase+"_H|"+columnKey, patronBase+"_V|"+columnKey]; // [H, V]
    return [patronBase+"_"+o+"|"+columnKey];
  }

  // Pool de candidatos para un slot dado: biblioteca base + lo añadido a mano, para esas claves.
  function poolFor(patronBase, columnKey){
    if(SEC_LIB[columnKey]) return {pool: poolSeccion(columnKey, patronBase.split("+")), keys:[columnKey+"|"+patronBase]};
    const keys = resolveKeys(patronBase, columnKey);
    let arr = [];
    keys.forEach(k=>{ arr = arr.concat(LIBRARY[k]||[], CUSTOM[k]||[]); });
    return {pool: uniq(arr), keys};
  }

  function tierFor(name, columnKey){
    return isLibre(name, columnKey) ? "libre" : "repetido";
  }

  function pick(pool, usedThisSession, excludeSelf, columnKey){
    let disponibles = pool.filter(n => !usedThisSession.has(n) && n !== excludeSelf);
    if(!disponibles.length) disponibles = pool.filter(n => !usedThisSession.has(n));
    const base = disponibles.length ? disponibles : pool;
    const tierA = base.filter(n => isLibre(n, columnKey));
    const tierB = base.filter(n => !tierA.includes(n));
    const from = tierA.length ? tierA : (tierB.length ? tierB : base);
    const chosen = from[Math.floor(random() * from.length)];
    const tier = tierA.includes(chosen) ? "libre" : "repetido";
    return {name: chosen, tier};
  }

  function usedNamesExcept(idx){
    const s = new Set();
    slots.forEach((sl,i)=>{ if(i!==idx) s.add(sl.name); });
    return s;
  }

  // ---------- Activación y movilidad: analizar lo que exige la parte principal ----------
  function esPrincipal(s){ return PESO_SLOT[s.columnKey] !== undefined; }

  function puntuarSesion(){
    const score = {}, expected = {}, fuentes = {};
    DEMANDAS.forEach(d=>{ score[d.code] = 0; expected[d.code] = 0; fuentes[d.code] = []; });
    slots.filter(s=>esPrincipal(s) && s.name).forEach(s=>{
      const w = PESO_SLOT[s.columnKey];
      DEMANDAS.forEach(d=>{ expected[d.code] += w * MEDIA_DEMANDA[d.code]; });
      const t = TAGS[s.name]; if(!t) return;
      t[0].forEach(c=>{ score[c] += w*PESO_TAG.P; fuentes[c].push({name:s.name, w:w*PESO_TAG.P}); });
      t[1].forEach(c=>{ score[c] += w*PESO_TAG.S; fuentes[c].push({name:s.name, w:w*PESO_TAG.S}); });
    });
    Object.keys(fuentes).forEach(c=>{ fuentes[c] = uniq(fuentes[c].sort((a,b)=>b.w-a.w).map(f=>f.name)); });
    return {score, expected, fuentes};
  }

  // Demandas (o zonas) usadas en las últimas sesiones guardadas: se penalizan para ir rotando.
  const SESIONES_ROTACION = 4;
  function usadasRecientes(columnKey){
    const set = new Set();
    history.slice(0, SESIONES_ROTACION).forEach(doc=>(doc.exercises||[]).forEach(ex=>{
      if(ex.columnKey !== columnKey || !ex.demanda) return;
      const codes = String(ex.demanda).split("+");
      (columnKey === "Movilidad" ? normZonas(codes) : codes).forEach(c=>set.add(c));
    }));
    return set;
  }

  // Huecos de activación, siguiendo la plantilla: una demanda del pesado y otra de la potencia
  // (los dos patrones que la sesión carga), core siempre, y con 4 la que más exige la sesión
  // por encima de lo habitual. Entre candidatas gana la más cargada hoy; si se activó en las
  // últimas sesiones cuenta la mitad, para que vaya rotando (cuádriceps, glúteo, extensores…).
  function elegirDemandas(n){
    const {score, expected, fuentes} = puntuarSesion();
    const recientes = usadasRecientes("Activacion");
    const val = c => score[c] * (recientes.has(c) ? 0.5 : 1);
    const isCore = c => CORE_DEMANDAS.includes(c);
    const libre = c => !NO_ACTIVABLES.has(c) && !isCore(c) && !elegidas.some(e=>e.code === c);
    const elegidas = [];
    const add = (c, por) => elegidas.push({code:c, fuentes: por ? [por].concat(fuentes[c].filter(x=>x !== por)) : fuentes[c]});

    ["GLOBAL", "Potencia"].forEach(col=>{
      const s = slots.find(x=>x.columnKey === col && x.name);
      const t = s && TAGS[s.name];
      if(!t) return;
      let cands = t[0].filter(libre);
      if(!cands.length) cands = t[1].filter(libre);
      if(!cands.length) return;
      cands.sort((a,b)=>val(b) - val(a));
      add(cands[0], s.name);
    });

    const extra = DEMANDAS.map(d=>d.code).filter(c=>libre(c) && score[c] >= UMBRAL_DEMANDA)
      .sort((a,b)=>(val(b) - 0.5*expected[b]) - (val(a) - 0.5*expected[a]));
    const relleno = DEMANDAS.map(d=>d.code).filter(libre).sort((a,b)=>val(b) - val(a));
    while(elegidas.length < n - 1){
      const c = extra.find(libre) || relleno.find(libre);
      if(!c) break;
      add(c);
    }
    const core = CORE_DEMANDAS.slice().sort((a,b)=>val(b) - val(a))[0];
    add(core);
    return elegidas;
  }

  // Movilidad: cada ejercicio de la parte principal reparte sus demandas entre zonas de movilidad.
  function zonasDeEjercicio(name, soloPrincipales){
    const t = TAGS[name]; const z = {};
    if(!t) return z;
    const grupos = soloPrincipales ? [[t[0], PESO_TAG.P]] : [[t[0], PESO_TAG.P], [t[1], PESO_TAG.S]];
    grupos.forEach(([codes, w])=>codes.forEach(c=>{
      const m = DEMANDA_A_ZONA[c] || {};
      Object.keys(m).forEach(k=>{ z[k] = (z[k] || 0) + w * m[k]; });
    }));
    return z;
  }

  function puntuarZonas(){
    const base = puntuarSesion();
    const score = {}, expected = {}, fuentes = {};
    ZONAS.forEach(z=>{ score[z.code] = 0; expected[z.code] = 0; fuentes[z.code] = []; });
    Object.keys(base.expected).forEach(d=>{
      const m = DEMANDA_A_ZONA[d] || {};
      Object.keys(m).forEach(k=>{ expected[k] += base.expected[d] * m[k]; });
    });
    slots.filter(s=>esPrincipal(s) && s.name).forEach(s=>{
      const w = PESO_SLOT[s.columnKey];
      const z = zonasDeEjercicio(s.name);
      Object.keys(z).forEach(k=>{ score[k] += w * z[k]; fuentes[k].push({name:s.name, w:w*z[k]}); });
    });
    Object.keys(fuentes).forEach(c=>{ fuentes[c] = uniq(fuentes[c].sort((a,b)=>b.w-a.w).map(f=>f.name)); });
    return {score, expected, fuentes};
  }

  // Zonas de movilidad: una que pida el pesado y otra la potencia (siempre de trenes distintos, así
  // que sale una de tren superior y otra de inferior) y el resto, las que la sesión pide por encima
  // de lo habitual. Las zonas usadas en las últimas sesiones guardadas cuentan la mitad.
  function elegirZonas(n){
    const {score, expected, fuentes} = puntuarZonas();
    const recientes = usadasRecientes("Movilidad");
    const val = c => score[c] * (recientes.has(c) ? 0.5 : 1);
    const elegidas = [];
    const libre = c => !elegidas.some(e=>e.code === c);
    const add = (c, por) => elegidas.push({code:c, fuentes: por ? [por].concat(fuentes[c].filter(x=>x !== por)) : fuentes[c]});

    ["GLOBAL", "Potencia"].forEach(col=>{
      if(elegidas.length >= n) return;
      const s = slots.find(x=>x.columnKey === col && x.name); if(!s) return;
      const z = zonasDeEjercicio(s.name, true); // lo que el ejercicio carga de verdad, no sus secundarias
      const max = Math.max(0, ...Object.values(z));
      const cands = Object.keys(z).filter(k=>libre(k) && z[k] >= 0.5*max).sort((a,b)=>val(b) - val(a));
      if(cands.length) add(cands[0], s.name);
    });
    const resto = ZONAS.map(z=>z.code).sort((a,b)=>(val(b) - 0.5*expected[b]) - (val(a) - 0.5*expected[a]));
    while(elegidas.length < n){
      const c = resto.find(libre); if(!c) break;
      add(c);
    }
    const cad = elegidas.find(e=>e.code === "CADERA");
    if(cad) cad.sub = matizCadera();
    return elegidas;
  }
  // Qué tipo de cadera pide más la parte principal de hoy (flexión, extensión o rotación).
  function matizCadera(){
    const sc = {CAD_FLEX:0, CAD_EXT:0, CAD_ROT:0};
    slots.filter(s=>esPrincipal(s) && s.name).forEach(s=>{
      const t = TAGS[s.name]; if(!t) return;
      [[t[0], PESO_TAG.P], [t[1], PESO_TAG.S]].forEach(([codes, w])=>codes.forEach(c=>{
        const m = DEMANDA_A_SUB[c] || {};
        Object.keys(sc).forEach(k=>{ if(m[k]) sc[k] += PESO_SLOT[s.columnKey] * w * m[k]; });
      }));
    });
    const best = Object.keys(sc).sort((a,b)=>sc[b] - sc[a])[0];
    return sc[best] > 0 ? best : null;
  }

  // ---------- Bibliotecas de activación y movilidad: cada ejercicio guarda todas las demandas/zonas que cubre ----------
  const SEC_LIB = {Activacion:{}, Movilidad:{}}; // sección -> nombre -> [códigos]
  function registrarEnBiblio(key, name, codes){
    const m = SEC_LIB[key]; if(!m || !name || !codes || !codes.length) return;
    const set = new Set(m[name] || []); codes.forEach(c=>set.add(c)); m[name] = Array.from(set);
  }
  function codesDe(key, name){ return (SEC_LIB[key] && SEC_LIB[key][name]) || []; }
  function poolSeccion(key, codes){
    const m = SEC_LIB[key] || {};
    return Object.keys(m).filter(n=>codes.every(c=>m[n].includes(c)));
  }


  // Reparto en parejas: gana el que tiene más parejas que ya cuentan con un combinado en la biblioteca
  // y, a igualdad, el que más junta tren inferior con superior/core. A igualdad total, el orden de
  // importancia de las demandas (pesado y potencia primero).
  function emparejar(lista){
    let mejor = null, mejorScore = -1;
    function puntua(pares){
      return pares.reduce((t, p)=> t + (p.length === 2
        ? (poolSeccion("Activacion", p).length ? 10 : 0) + (compatibles(p[0], p[1]) ? 1 : 0) : 0), 0);
    }
    function rec(rest, acc){
      if(rest.length < 2){
        const pares = rest.length ? acc.concat([[rest[0]]]) : acc;
        const sc = puntua(pares);
        if(sc > mejorScore){ mejorScore = sc; mejor = pares; }
        return;
      }
      const a = rest[0], others = rest.slice(1);
      others.forEach((b, i)=> rec(others.filter((_, j)=>j !== i), acc.concat([[a, b]])));
    }
    rec(lista, []);
    return mejor || [];
  }
  function elegirParejas(n){
    const dem = elegirDemandas(2*n);
    const porCodigo = {}; dem.forEach(d=>{ porCodigo[d.code] = d; });
    return emparejar(dem.map(d=>d.code)).map(p=>({code: p.join("+"), codes: p,
      fuentes: uniq([].concat(...p.map(c=>porCodigo[c].fuentes)))}));
  }

  // Configuración de las dos secciones que se calculan solas a partir de la parte principal.
  const SEC = {
    Movilidad: {bloque:"Movilidad", label:"movilidad", unidad:"zona", lib:MOVILIDAD,
      nombre:c=>ZONA_NOMBRE[c], desc:c=>ZONA_DESC[c], count:()=>movCount, elegir:n=>elegirZonas(n), vacio:"zona del día"},
    Activacion: {bloque:"Activación", label:"activación", unidad:"combinación", lib:ACTIVACION,
      nombre:c=>DEMANDA_NOMBRE[c], desc:c=>DEMANDA_DESC[c], count:()=>actCount, elegir:n=>elegirParejas(n), vacio:"core del día"},
  };
  const SEC_ORDEN = ["Movilidad", "Activacion"];
  function nombreCodigos(key, codes){ return codes.filter(c=>SEC[key].nombre(c)).map(c=>SEC[key].nombre(c)).join(" + "); }
  function estadoInicial(){ return {ajustada:false}; }
  const secEstado = {Movilidad: estadoInicial(), Activacion: estadoInicial()};

  function ordenarSlots(){
    const secs = SEC_ORDEN.map(k=>slots.filter(s=>s.columnKey === k));
    slots = [].concat(...secs, slots.filter(s=>!SEC[s.columnKey]));
  }

  // Recalcula los huecos de una sección a partir de la parte principal actual. Mantiene el ejercicio
  // de los huecos que siguen elegidos (también si lo cambiaste a mano) y rehace solo los que cambian.
  // Si un ejercicio ya cubre otra demanda/zona elegida (un combinado), ese hueco no se repite.
  function refreshSeccion(key){
    const cfg = SEC[key];
    if(secEstado[key].ajustada) return; // la ha ajustado el asistente: no se pisa hasta "Volver a la automática"
    const resto = slots.filter(s=>s.columnKey !== key);
    const previos = slots.filter(s=>s.columnKey === key);
    slots = resto;
    const elegidas = cfg.elegir(cfg.count());
    const todos = new Set([].concat(...elegidas.map(d=>d.codes || [d.code])));
    const cubiertos = new Set();
    const nuevos = [];
    elegidas.forEach(d=>{
      const codes = d.codes || [d.code];
      if(codes.every(c=>cubiertos.has(c))) return;
      const columna = d.fuentes.length ? "por " + d.fuentes.slice(0,2).join(", ") : cfg.vacio;
      const {pool, keys} = poolFor(d.code, key);
      // En cadera se prefiere el matiz que pide hoy la sesión (si hay alguno de ese tipo en la biblioteca).
      const pref = d.sub ? pool.filter(n=>codesDe(key, n).includes(d.sub)) : [];
      const pickPool = pref.length ? pref : pool;
      let slot = previos.find(s=>s.patronBase === d.code);
      if(slot){
        slot.columna = columna; slot.pool = pool; slot.keys = keys; slot.sub = d.sub || null;
        if(!slot.name && pool.length){
          const r = pick(pickPool, new Set(resto.concat(nuevos).map(x=>x.name)), undefined, key);
          slot.name = r.name; slot.tier = r.tier;
        }
      } else {
        const used = new Set(resto.concat(nuevos).map(x=>x.name));
        const r = pool.length ? pick(pickPool, used, undefined, key) : {name:"", tier:null};
        slot = {bloque:cfg.bloque, patronBase:d.code, columnKey:key, keys, columna, name:r.name, tier:r.tier, pool, sub: d.sub || null};
      }
      const extra = slot.name ? codesDe(key, slot.name).filter(c=>todos.has(c) && !codes.includes(c) && !cubiertos.has(c)) : [];
      slot.codes = codes.concat(extra);
      slot.patron = nombreCodigos(key, slot.codes);
      slot.codes.forEach(c=>cubiertos.add(c));
      nuevos.push(slot);
    });
    slots = resto.concat(nuevos);
    ordenarSlots();
  }
  function refreshSecciones(){ SEC_ORDEN.forEach(refreshSeccion); }

  function generar(){
    if(!tipo) return;
    SEC_ORDEN.forEach(k=>{ secEstado[k] = estadoInicial(); });
    const t = TIPOS[tipo];
    usageMap = sessionsAgoMap();
    const gaps = computeWeekGapMaps();
    weekGapByKey = gaps.byKey;
    weekGapByName = gaps.byName;
    slots = [];

    function addSlot(bloque, patronBase, columnKey, columnaLabel){
      const {pool, keys} = poolFor(patronBase, columnKey);
      const used = usedNamesExcept(-1); // todos los ya elegidos hasta ahora
      const r = pick(pool, used, undefined, columnKey);
      slots.push({bloque, patron: displayPatron(patronBase, columnKey==="ASISTIDO/ANALÍTICO" ? "tercero" : ""),
                  patronBase, columnKey, keys, columna: columnaLabel, name:r.name, tier:r.tier, pool});
    }

    Object.keys(tabCounts).forEach(k=>{
      for(let i=0;i<tabCounts[k];i++){
        addSlot("Activación · TABATA", k, "Tabata", k);
      }
    });

    addSlot("Bloque 1 · Potencia", t.potencia, "Potencia", "Potencia");
    addSlot("Bloque 1 · Potencia", "Deceleración", "Deceleracion", "Deceleración");
    addSlot("Bloque 2 · Multiarticular", t.pesado, "GLOBAL", "Pesado (global)");
    addSlot("Bloque 2 · Multiarticular", t.coordinativo, "COORDINATIVO", "Coordinativo");
    addSlot("Bloque 2 · Multiarticular", t.tercero, "ASISTIDO/ANALÍTICO", "3er ejercicio (asistido/analítico)");

    Object.keys(metCounts).forEach(k=>{
      for(let i=0;i<metCounts[k];i++){
        addSlot("Bloque 3 · Metabólico", k, "Metabolico", k);
      }
    });

    refreshSecciones();
  }

  function regenerateSlot(idx){
    const s = slots[idx];
    if(!s || !s.pool.length) return;
    const used = usedNamesExcept(idx);
    const r = pick(s.pool, used, s.name, s.columnKey);
    s.name = r.name; s.tier = r.tier; s.manual = false; s.desc = ""; s.propuesto = false;
    if(esPrincipal(s)) refreshSecciones();
    else if(SEC[s.columnKey]) refreshSeccion(s.columnKey);
  }

  function setManual(idx, name){
    const s = slots[idx];
    if(!s || !name) return;
    s.name = name;
    s.tier = tierFor(name, s.columnKey);
    s.manual = true; s.desc = ""; s.propuesto = false;
    if(esPrincipal(s)) refreshSecciones();
    else if(SEC[s.columnKey]) refreshSeccion(s.columnKey);
  }


  // ---------- Entrada de datos y ajustes ----------
  function cargarHistorial(sesiones){
    history = (sesiones || []).slice().sort((a, b)=>(b.createdAt || 0) - (a.createdAt || 0)).slice(0, MAX_HISTORIAL);
  }
  function cargarEjerciciosPropios(lista){
    CUSTOM = {};
    Object.keys(SEC_LIB).forEach(k=>{ SEC_LIB[k] = {}; });
    Object.keys(ACT_DESC).forEach(k=>{ delete ACT_DESC[k]; });
    (lista || []).forEach(data=>{
      if(!data || !data.key || !data.name) return;
      if(!CUSTOM[data.key]) CUSTOM[data.key] = [];
      if(!CUSTOM[data.key].includes(data.name)) CUSTOM[data.key].push(data.name);
      if(data.desc) ACT_DESC[data.name] = data.desc;
      const [sec, codigo] = data.key.split("|");
      if(SEC_LIB[sec]){
        let codes = Array.isArray(data.codes) && data.codes.length ? data.codes : [codigo];
        if(sec === "Movilidad") codes = normZonas(codes);
        registrarEnBiblio(sec, data.name, codes);
      }
    });
  }
  function setTipo(t){
    if(!TIPOS[t]) return;
    tipo = t;
    // si el patrón ya no es el 3er ejercicio, "aleatorio" deja de ser válido
    ["Empuje","Tracción"].forEach(base=>{
      if(orient[base] === "random" && !isTerceroPatron(base)) orient[base] = "H";
    });
  }
  function setOrient(base, v){ orient[base] = v; }
  function setFecha(f){
    if(f.weekday) sessionWeekday = f.weekday;
    if(f.week) sessionWeek = f.week;
    if(f.month) sessionMonth = f.month;
    if(f.year) sessionYear = f.year;
  }
  // grupo: "Tabata" o "Metabolico". Con la sesión ya generada, añade o quita solo esos huecos.
  function setContador(grupo, cat, n){
    const counts = grupo === "Tabata" ? tabCounts : metCounts;
    const nuevo = Math.max(0, Math.min(4, n));
    if(counts[cat] === undefined || counts[cat] === nuevo) return;
    counts[cat] = nuevo;
    ajustarHuecos(grupo, grupo === "Tabata" ? "Activación · TABATA" : "Bloque 3 · Metabólico", cat, nuevo);
  }
  // key: "Movilidad" (2-4) o "Activacion" (2-3).
  function setCantidad(key, n){
    if(key === "Movilidad") movCount = n; else actCount = n;
    secEstado[key].ajustada = false;
    if(slots.length) refreshSeccion(key);
  }

  /* ===== AÑADIDO PARA DE MOVEMENT book (no cambia ninguna regla) ===== */
  // Al cambiar la fecha o el historial: vuelve a mirar qué está libre y qué repetido, sin cambiar ejercicios.
  function recalcular(){
    usageMap = sessionsAgoMap();
    const g = computeWeekGapMaps(); weekGapByKey = g.byKey; weekGapByName = g.byName;
    slots.forEach(s=>{ s.tier = s.name ? tierFor(s.name, s.columnKey) : null; });
  }
  // Tras añadir o quitar ejercicios propios: las listas de cada hueco los incluyen, con las claves con las que se generó.
  function actualizarListas(){
    slots.forEach(s=>{
      s.pool = SEC_LIB[s.columnKey] ? poolSeccion(s.columnKey, s.patronBase.split("+"))
        : uniq([].concat(...s.keys.map(k=>(LIBRARY[k] || []).concat(CUSTOM[k] || []))));
    });
  }
  // Semanas desde el último uso en su mismo grupo (null = no consta).
  function semanasDesde(name, columnKey){
    const a = weekGapByKey[trackKey(columnKey, name)]; if(a !== undefined) return a;
    return weekGapByName[name] !== undefined ? weekGapByName[name] : null;
  }
  // Volver a abrir una sesión guardada para corregirla. Devuelve false si es de un formato antiguo.
  function cargarSesion(d){
    const t = TIPOS[d.tipo], ex = d.exercises || [];
    if(!t || !ex.length || ex.some(e=>!e.columnKey)) return false;
    const orientes = {Empuje:"H", Tracción:"H", ...(d.orient || {})};
    if(!d.orient) ex.forEach(e=>{
      const m = /^(Empuje|Tracción) (horizontal|vertical|\(aleatorio)/.exec(e.patron || "");
      if(m) orientes[m[1]] = m[2] === "horizontal" ? "H" : m[2] === "vertical" ? "V" : "random";
    });
    const de = {Potencia:[t.potencia, "Potencia"], Deceleracion:["Deceleración", "Deceleración"], GLOBAL:[t.pesado, "Pesado (global)"],
      COORDINATIVO:[t.coordinativo, "Coordinativo"], "ASISTIDO/ANALÍTICO":[t.tercero, "3er ejercicio (asistido/analítico)"]};
    if(ex.some(e=>!SEC[e.columnKey] && !de[e.columnKey] && e.columnKey !== "Tabata" && e.columnKey !== "Metabolico")) return false;
    tipo = d.tipo; orient = orientes;
    const cuenta = (key, counts)=>{ Object.keys(counts).forEach(k=>{ counts[k] = ex.filter(e=>e.columnKey === key && (e.base || e.patron) === k).length; }); };
    cuenta("Tabata", tabCounts); cuenta("Metabolico", metCounts);
    const nM = d.movCount || ex.filter(e=>e.columnKey === "Movilidad").length, nA = d.actCount || ex.filter(e=>e.columnKey === "Activacion").length;
    movCount = Math.max(2, Math.min(4, nM)); actCount = Math.max(2, Math.min(3, nA));
    SEC_ORDEN.forEach(k=>{ secEstado[k] = estadoInicial(); });
    slots = ex.map(e=>{
      const sec = !!SEC[e.columnKey], fijo = de[e.columnKey];
      const patronBase = e.base || (sec ? String(e.demanda || "") : fijo ? fijo[0] : e.patron);
      const keys = sec ? [e.columnKey+"|"+patronBase] : resolveKeys(patronBase, e.columnKey);
      const s = {bloque:e.bloque, patron:e.patron || "", patronBase, columnKey:e.columnKey, keys,
        columna: e.por || (fijo ? fijo[1] : sec ? "" : patronBase), name:e.name, tier:null, pool:[]};
      if(sec) s.codes = String(e.demanda || "").split("+").filter(Boolean);
      return s;
    });
    actualizarListas(); recalcular();
    return true;
  }
  function vaciar(){ slots = []; }

  return {
    recalcular, actualizarListas, semanasDesde, cargarSesion, vaciar,
    cargarHistorial, cargarEjerciciosPropios,
    setTipo, setOrient, setFecha, setContador, setCantidad,
    generar, regenerateSlot, setManual,
    // consultas
    get tipo(){ return tipo; },
    get slots(){ return slots; },
    get orient(){ return {...orient}; },
    get tabCounts(){ return {...tabCounts}; },
    get metCounts(){ return {...metCounts}; },
    get movCount(){ return movCount; },
    get actCount(){ return actCount; },
    get fecha(){ return {weekday:sessionWeekday, week:sessionWeek, month:sessionMonth, year:sessionYear}; },
    isTerceroPatron, displayPatron, isLibre, poolFor, codesDe, matizCadera, elegirDemandas, elegirParejas, elegirZonas,
    descripcion: name => ACT_DESC[name] || "",
    esSeccion: columnKey => !!SEC[columnKey]
  };
}

window.DMsgMotor = { crearMotor, partesDeFecha, LIBRARY, TIPOS, WEEKDAYS, MESES, EXENTOS, VENTANA_SEMANAS, absWeek, DEMANDAS, DEMANDA_NOMBRE, ZONAS, ZONA_NOMBRE, SUB_CADERA, CORE_DEMANDAS, normZonas };
})();
