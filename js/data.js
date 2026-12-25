/* ============================================================
   DATOS DE LAS FIGURITAS
   ------------------------------------------------------------
   Cada figurita tiene:
     id       -> identificador único (sin espacios)
     nombre   -> nombre del personaje
     categoria-> grupo/serie (debe existir en CATEGORIAS)
     img      -> ruta de la imagen en /images
     emoji    -> emoji de respaldo para el placeholder
     color    -> color de fondo del placeholder / etiqueta
     desc     -> descripción corta
     fav      -> true si es una de tus favoritas (muestra una estrella)
   ------------------------------------------------------------
   ESTADO: catálogo completo (44 figuritas, todas con foto real).
   ============================================================ */

const CATEGORIAS = [
  { id: "todas",      nombre: "Todas",        color: "#ffde59", emoji: "🧱" },
  { id: "minecraft",  nombre: "Minecraft",    color: "#6ee86e", emoji: "⛏️" },
  { id: "fnaf",       nombre: "FNAF",         color: "#b15cff", emoji: "🐻" },
  { id: "militar",    nombre: "Militar",      color: "#a7b85a", emoji: "🪖" },
  { id: "marvel",     nombre: "Marvel",       color: "#ff5c5c", emoji: "🦸" },
  { id: "promos",     nombre: "Promos",       color: "#ff6fb0", emoji: "🎁" },
  { id: "esqueletos", nombre: "Esqueletos",   color: "#d9d9d9", emoji: "💀" },
  { id: "looney",     nombre: "Looney Tunes", color: "#ff9f1c", emoji: "🐰" },
  { id: "animales",   nombre: "Animales",     color: "#d6a761", emoji: "🐾" },
  { id: "city",       nombre: "City",         color: "#35c4e8", emoji: "🚓" },
  { id: "starwars",   nombre: "Star Wars",    color: "#6f9bff", emoji: "🚀" },
  { id: "dc",         nombre: "DC",           color: "#3b6fe0", emoji: "🦇" },
  { id: "dragonball", nombre: "Dragon Ball",  color: "#ff7a33", emoji: "🐉" },
  { id: "harry",      nombre: "Harry Potter", color: "#3aa06a", emoji: "🪄" },
  { id: "ninjago",    nombre: "Ninjago",      color: "#e23b3b", emoji: "🥷" },
  { id: "pokemon",    nombre: "Pokémon",      color: "#ffcb05", emoji: "⚡" },
  { id: "bighero6",   nombre: "Big Hero 6",   color: "#ff8fa0", emoji: "🎈" },
];

const FIGURITAS = [
  // ---- MINECRAFT (7) ---------------------------------------
  { id: "mc-explorador", nombre: "Explorador", categoria: "minecraft", img: "images/minecraft-explorador.webp", emoji: "⛏️", color: "#8a5a2b", desc: "Explorador clásico de Minecraft con su pico de diamante.", fav: true },
  { id: "mc-alex",       nombre: "Alex",       categoria: "minecraft", img: "images/minecraft-alex.webp",       emoji: "🪓", color: "#6ee86e", desc: "La heroína de cabello naranja, lista con su espada de diamante." },
  { id: "mc-mercenario", nombre: "Mercenario", categoria: "minecraft", img: "images/minecraft-mercenario.webp", emoji: "🪖", color: "#8a9a5b", desc: "Guerrero con casco estilo cazarrecompensas y armadura pixelada." },
  { id: "mc-creeper",    nombre: "Creeper",    categoria: "minecraft", img: "images/minecraft-creeper.webp",    emoji: "💚", color: "#58c93f", desc: "Con la sudadera verde de Creeper. ¡Cuidado que explota! Ssss..." },
  { id: "mc-aventurera", nombre: "Aventurera", categoria: "minecraft", img: "images/minecraft-aventurera.webp", emoji: "⚔️", color: "#7a4a2b", desc: "Exploradora de cabello castaño con espada azul." },
  { id: "mc-heroe",      nombre: "Héroe Rojo", categoria: "minecraft", img: "images/minecraft-heroe.webp",      emoji: "🔥", color: "#c8102e", desc: "Personaje con traje rojo y azul y emblema de llama al pecho." },
  { id: "mc-diamante",   nombre: "Diamante",   categoria: "minecraft", img: "images/minecraft-diamante.webp",   emoji: "💎", color: "#4cd6e8", desc: "Skin con armadura de diamante azul y su espada de hielo." },

  // ---- FNAF (6) --------------------------------------------
  { id: "freddy",      nombre: "Freddy Fazbear", categoria: "fnaf", img: "images/freddy.webp",        emoji: "🐻", color: "#9b6b3f", desc: "El oso animatrónico principal, con sombrero de copa y micrófono.", fav: true },
  { id: "golden",      nombre: "Golden Freddy",  categoria: "fnaf", img: "images/golden-freddy.webp",  emoji: "🌟", color: "#e8b923", desc: "La versión dorada y misteriosa de Freddy." },
  { id: "foxy",        nombre: "Foxy",           categoria: "fnaf", img: "images/foxy.webp",          emoji: "🦊", color: "#d13b2f", desc: "El zorro pirata de Pirate Cove con su garfio." },
  { id: "bonnie",      nombre: "Withered Bonnie",categoria: "fnaf", img: "images/bonnie.webp",        emoji: "🐰", color: "#7b5cff", desc: "La versión desgastada del conejo morado, con su guitarra." },
  { id: "toy-bonnie",  nombre: "Toy Bonnie",     categoria: "fnaf", img: "images/toy-bonnie.webp",    emoji: "🎷", color: "#4cd6e8", desc: "La versión 'Toy' celeste de Bonnie, con su saxofón." },
  { id: "chica",       nombre: "Chica",          categoria: "fnaf", img: "images/chica.webp",         emoji: "🐤", color: "#ffd23f", desc: "La gallina amarilla con su babero 'LET'S EAT!!!' y su cupcake." },

  // ---- MILITAR (5) -----------------------------------------
  { id: "soldado-alfa",    nombre: "Soldado Alfa",    categoria: "militar", img: "images/soldado-alfa.webp",    emoji: "🪖", color: "#8a9a3a", desc: "Operador con casco, visión nocturna y rifle camuflado." },
  { id: "soldado-bravo",   nombre: "Soldado Bravo",   categoria: "militar", img: "images/soldado-bravo.webp",   emoji: "🎖️", color: "#7e8f34", desc: "Soldado de asalto con equipo táctico y mira montada." },
  { id: "soldado-charlie", nombre: "Soldado Charlie", categoria: "militar", img: "images/soldado-charlie.webp", emoji: "🪖", color: "#90a142", desc: "Comando con chaleco cargado y gafas de protección." },
  { id: "soldado-delta",   nombre: "Soldado Delta",   categoria: "militar", img: "images/soldado-delta.webp",   emoji: "🎖️", color: "#8a9a3a", desc: "Francotirador de pelo rizado con su fusil de precisión." },
  { id: "soldado-echo",    nombre: "Soldado Echo",    categoria: "militar", img: "images/soldado-echo.webp",    emoji: "🪖", color: "#7e8f34", desc: "Soldado con rifle al hombro, listo para la misión." },
  { id: "soldado-foxtrot", nombre: "Soldado Foxtrot", categoria: "militar", img: "images/soldado-foxtrot.webp", emoji: "🔫", color: "#90a142", desc: "Soldado armado con escopeta y equipo de combate." },

  // ---- MARVEL (4) ------------------------------------------
  { id: "ironman",      nombre: "Iron Man Mk 50", categoria: "marvel", img: "images/ironman.webp",         emoji: "🤖", color: "#c8102e", desc: "La armadura Mark 50 de Tony Stark con nano-propulsores.", fav: true },
  { id: "ironman-mk85", nombre: "Iron Man Mk 85", categoria: "marvel", img: "images/ironman-mk85.webp",     emoji: "🔴", color: "#d62828", desc: "La armadura Mark 85 de Endgame, con cañón de asalto." },
  { id: "spiderman",    nombre: "Spider-Man",     categoria: "marvel", img: "images/iron-spider.webp",      emoji: "🕷️", color: "#b11226", desc: "El traje Iron Spider con patas doradas de araña." },
  { id: "wanda",        nombre: "Wanda",          categoria: "marvel", img: "images/scarlet-witch.webp",    emoji: "🔮", color: "#a31515", desc: "Wanda Maximoff, la Bruja Escarlata, con su energía del caos." },

  // ---- PROMOS (4) ------------------------------------------
  { id: "moshi",        nombre: "Moshi",          categoria: "promos", img: "images/moshi.webp",          emoji: "🦛", color: "#5ec6e8", desc: "El personaje Moshi, juguete promocional de Alpina.", origen: "Alpina", fav: true },
  { id: "gol-boxeador", nombre: "Muñeco GOL",     categoria: "promos", img: "images/gol-boxeador.webp",   emoji: "🥊", color: "#ffd21a", desc: "Figurita de las galletas GOL, en pose de boxeador.", origen: "Galletas GOL" },
  { id: "gol-hincha",   nombre: "Muñeco GOL 2",   categoria: "promos", img: "images/gol-hincha.webp",     emoji: "📣", color: "#ffd21a", desc: "Otra figurita de las galletas GOL, gritando y celebrando.", origen: "Galletas GOL" },
  { id: "ardilla",      nombre: "Ardilla Nucita", categoria: "promos", img: "images/ardilla-nucita.webp", emoji: "🐿️", color: "#f0a060", desc: "La ardilla de Nucita con su estrella.", origen: "Nucita" },

  // ---- ESQUELETOS (3) --------------------------------------
  { id: "rey-esqueleto",      nombre: "Rey Esqueleto",     categoria: "esqueletos", img: "images/rey-esqueleto.webp",      emoji: "👑", color: "#e8b923", desc: "El líder del ejército: corona dorada, capa roja y armadura con el escudo del león.", fav: true },
  { id: "esqueleto",          nombre: "Esqueleto",         categoria: "esqueletos", img: "images/esqueleto.webp",          emoji: "💀", color: "#d9d9d9", desc: "El soldado base del ejército de esqueletos." },
  { id: "esqueleto-guerrero", nombre: "Esqueleto Guerrero",categoria: "esqueletos", img: "images/esqueleto-guerrero.webp", emoji: "⚔️", color: "#cfcfcf", desc: "Esqueleto armado con una espada plateada. A este le falta una pierna." },

  // ---- LOONEY TUNES (3) ------------------------------------
  { id: "sylvester",  nombre: "Silvestre",          categoria: "looney", img: "images/silvestre.webp", emoji: "🐱", color: "#2b2b2b", desc: "El gato negro que persigue a Piolín... ahora con bate de béisbol." },
  { id: "pato-lucas", nombre: "Pato Lucas",         categoria: "looney", img: "images/pato-lucas.webp",emoji: "🦆", color: "#1a1a1a", desc: "Daffy Duck con su cartel: '¡RABBIT SEASON!'" },
  { id: "marvin",     nombre: "Marvin el Marciano", categoria: "looney", img: "images/marvin.webp",    emoji: "👽", color: "#2e7d32", desc: "El marciano del casco verde con su pistola de rayos." },

  // ---- ANIMALES (3) ----------------------------------------
  { id: "gato",    nombre: "Gatito",            categoria: "animales", img: "images/gato.webp",    emoji: "🐈", color: "#e08a3c", desc: "Pequeño gato atigrado naranja." },
  { id: "perro",   nombre: "Perro",             categoria: "animales", img: "images/perro.webp",   emoji: "🐕", color: "#d9a05a", desc: "Perrito pastor que sostiene su huesito." },
  { id: "caballo", nombre: "Caballo de Guerra", categoria: "animales", img: "images/caballo.webp", emoji: "🐴", color: "#e63946", desc: "El corcel con barda del león, montura de los caballeros." },

  // ---- CITY (2) --------------------------------------------
  { id: "policia",   nombre: "Policía",   categoria: "city", img: "images/policia.webp",         emoji: "👮", color: "#1f6feb", desc: "Oficial con uniforme azul, placa dorada y táser." },
  { id: "piloto-f1", nombre: "Piloto F1", categoria: "city", img: "images/piloto-mercedes.webp", emoji: "🏎️", color: "#00a19c", desc: "Piloto de F1 con casco turquesa y mando de carreras." },

  // ---- STAR WARS (1) ---------------------------------------
  { id: "clon-501", nombre: "Clone Trooper 501", categoria: "starwars", img: "images/clone-trooper.webp", emoji: "🪖", color: "#6f9bff", desc: "Soldado clon de la Legión 501 con casco azul y dos blásters.", fav: true },

  // ---- DC (1) ----------------------------------------------
  { id: "batman", nombre: "Batman", categoria: "dc", img: "images/batman.webp", emoji: "🦇", color: "#2b2b2b", desc: "El Caballero Oscuro de Gotham, con capa y cinturón de utilidades." },

  // ---- DRAGON BALL (1) -------------------------------------
  { id: "roshi", nombre: "Maestro Roshi", categoria: "dragonball", img: "images/maestro-roshi.webp", emoji: "🥋", color: "#ff7a1a", desc: "El mítico maestro de artes marciales de Dragon Ball, con su armadura." },

  // ---- HARRY POTTER (1) ------------------------------------
  { id: "mcgonagall", nombre: "Prof. McGonagall", categoria: "harry", img: "images/mcgonagall.webp", emoji: "🧙‍♀️", color: "#1f6b3a", desc: "La profesora de Hogwarts con túnica verde y sombrero de bruja." },

  // ---- NINJAGO (1) -----------------------------------------
  { id: "kai", nombre: "Kai", categoria: "ninjago", img: "images/kai-ninja.webp", emoji: "🥷", color: "#d62828", desc: "El ninja rojo del fuego de Ninjago, con su katana." },

  // ---- POKÉMON (1) -----------------------------------------
  { id: "mewtwo", nombre: "Mewtwo", categoria: "pokemon", img: "images/mewtwo.webp", emoji: "🧬", color: "#b79fd4", desc: "El Pokémon legendario psíquico, creado en laboratorio." },

  // ---- BIG HERO 6 (1) --------------------------------------
  { id: "baymax", nombre: "Baymax", categoria: "bighero6", img: "images/baymax.webp", emoji: "🤍", color: "#f0f0f0", desc: "El robot enfermero inflable de Big Hero 6." },
];
