export const MAX_PLAYERS = 7;
export const MIN_PLAYERS = 2;

export const AVATARS = [
  'https://picsum.photos/seed/p1/64/64',
  'https://picsum.photos/seed/p2/64/64',
  'https://picsum.photos/seed/p3/64/64',
  'https://picsum.photos/seed/p4/64/64',
  'https://picsum.photos/seed/p5/64/64',
];

export const DECEPTION_CONSTANTS = {
  INITIAL_CASH: 0,
  WIN_PRIZE: 100000,
  EXTENSION_COST: 50000,
  NEGOTIATION_TIME: 60,
  EXTENSION_TIME: 30,
  PEEK_TIME: 5, 
};

export const MOCK_NAMES = ["Maverick", "Goose", "Iceman", "Viper", "Rooster", "Jester", "Hollywood", "Wolfman"];

export const BETTING_CONSTANTS = {
  INITIAL_CASH: 1000000,
  ROUND_TIME: 30,
  MAX_ROUNDS: 5
};

export const GLOBAL_TUTORIAL = [
  {
    step: 1,
    title: "BIENVENIDO",
    message: "Elige entre 3 juegos de alta tensión y estrategia en Operación Maletín."
  },
  {
    step: 2,
    title: "MODOS DE JUEGO",
    message: "ONLINE para jugar con amigos, o LOCAL vs IA para entrenar solo."
  },
  {
    step: 3,
    title: "DIFICULTAD IA",
    message: "Selecciona Fácil, Medio o Difícil para ajustar el reto de la IA."
  },
  {
    step: 4,
    title: "AYUDA SIEMPRE",
    message: "Pulsa el botón '?' en cualquier momento para ver las reglas."
  }
];

export const GAME_TUTORIALS = {
  DECEPTION: [
    { step: 1, title: "EL DUELO", message: "Tú y un rival tenéis maletines. Uno tiene bomba, otro dinero." },
    { step: 2, title: "TU VENTAJA", message: "Si eres MAIN, puedes ver tu contenido. El rival no ve nada." },
    { step: 3, title: "EL ENGAÑO", message: "Negocia 60s. Convence al rival de cambiar o quedarse." },
    { step: 4, title: "LA DECISIÓN", message: "El rival decide. Si se queda con la bomba, ¡pierde!" }
  ],
  BRIEFCASE: [
    { step: 1, title: "SUPERVIVENCIA", message: "7 jugadores, 7 maletines. Solo 1 bomba oculta." },
    { step: 2, title: "TURNO", message: "Elige abrir tu maletín o robar el de otro para salvarte." },
    { step: 3, title: "GANADOR", message: "Si abres la bomba, estás fuera. El último vivo gana." }
  ],
  BETTING: [
    { step: 1, title: "GUERRA DE APUESTAS", message: "Ambos apostáis en secreto. El dinero se pierde siempre." },
    { step: 2, title: "EL PUNTO", message: "La apuesta más alta gana el punto. El empate no da puntos." },
    { step: 3, title: "VICTORIA", message: "Tras 5 rondas, ganan los puntos. Si hay empate, decide el dinero." }
  ]
};