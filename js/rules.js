export const STORAGE_KEY = "descent_rtl_overlord_state_v1";
export const MAX_UNDO = 30;
export const MAX_LOG_ENTRIES = 40;

export const TOTAL_TOKEN_POOL = 49;
export const HAND_CONVERSION_LIMIT = 8;
export const CYCLE_CONQUEST_BONUS = 3;
export const REOPEN_EYES_COST = 15;
export const EVENT_CHECK_THREAT = 12;
export const BASE_INCOME_THREAT = 4;
export const ETERNAL_POWER_START_BONUS = 10;
export const ETERNAL_POWER_INCOME_BONUS = 1;

export function getThreatIncome(state) {
  return BASE_INCOME_THREAT + (state && state.eternalPower ? ETERNAL_POWER_INCOME_BONUS : 0);
}

export const DEFAULT_STATE = {
  turn: 1,
  phase: 1,
  threat: 0,
  hand: 3,
  reserve: 46,
  discard: 0,
  conquest: 0,
  heroConquest: 0,
  eyesOpen: true,
  evilGenius: false,
  eternalPower: false,
  eternalPowerStartBonusClaimed: false,
  incomeCollectedThisTurn: false,
  pendingExcessConversion: null,
  lastConversionRoll: null,
  selectedMonsterType: "brute",
  logs: ["Partita inizializzata: 3 Segnalini in mano, 46 in riserva, Occhi APERTI."]
};

export const PHASE_NAMES = [
  "1. Manutenz.",
  "2. Rendita",
  "3. Eccesso",
  "4. Eventi",
  "5. Potere",
  "6. Spawn",
  "7. Mostri"
];

export const CONVERSION_DECKS = {
  1: "POTERE (Power)",
  2: "TRAPPOLA (Trap)",
  3: "EVOCAZIONE (Spawn)",
  4: "EVOCAZIONE (Spawn)",
  5: "EVENTO (Event)",
  6: "EVENTO (Event)"
};

export const MONSTER_TABS = [
  { id: "brute", label: "Bruti / Mischia" },
  { id: "mage", label: "Maghi / Supporto" },
  { id: "hunter", label: "Cacciatori / Volanti" },
  { id: "giant", label: "Giganti / Guardiani" }
];

export const TACTICS = {
  brute: {
    title: "Bruti / Mischia (Uomini Bestia, Ragni, Scheletri Guerrieri)",
    steps: [
      "<strong>Bersaglio:</strong> Eroe più debole (PF attuali) &rarr; Meno Armatura &rarr; Conquista maggiore &rarr; Più vicino.",
      "<strong>Movimento &amp; Attacco:</strong> Muovi fino al contatto diretto (preferendo affiancare se ha <em>Branco</em>) ed esegui l'attacco con abilità offensive (es. <em>Colpire/Bash</em>).",
      "<strong>PM Residui:</strong> Se elimini il bersaglio e restano PM, avanza verso il prossimo Eroe o blocca un passaggio."
    ]
  },
  mage: {
    title: "Maghi / Supporto (Stregoni, Negromanti, Sacerdoti)",
    steps: [
      "<strong>Abilità Speciali:</strong> Se ha <em>Comando</em>, resta entro 3 caselle dall'alleato più forte. Se ha <em>Ragnatela</em>, blocca l'Eroe da mischia più vicino.",
      "<strong>Bersaglio:</strong> Ignora i guerrieri corazzati se c'è un Eroe di supporto o con meno Armatura in Linea di Vista.",
      "<strong>Movimento Spezzato:</strong> Muovi il minimo per ottenere LoS/Gittata, attacca, poi usa i PM residui per retrocedere a distanza di sicurezza."
    ]
  },
  hunter: {
    title: "Cacciatori / Volanti (Segugi, Arpie, Tiratori)",
    steps: [
      "<strong>Bersaglio:</strong> Scegli l'Eroe con meno PF/Armatura colpibile evitando contrattacchi.",
      "<strong>Tattica Hit &amp; Run:</strong> Muovi il minimo per attaccare, poi spendi tutti i PM residui per uscire dalla portata di carica degli Eroi, spezzare la LoS dietro un muro o coprirti dietro un Bruto."
    ]
  },
  giant: {
    title: "Giganti / Guardiani (Ogre, Draghi, Golem)",
    steps: [
      "<strong>Attacchi ad Area:</strong> Se ha <em>Soffio, Spazzata</em> o <em>Esplosione</em>, posizionati per colpire almeno 2 Eroi.",
      "<strong>Controllo Territorio:</strong> Altrimenti muovi per sigillare colli di bottiglia, proteggere il Capo o occupare Rune/Glifi."
    ]
  }
};

export const REACTIONS = {
  door: {
    buttonId: "react-door-btn",
    inputId: "react-door-cost",
    minThreat: 4,
    minHand: 1,
    logName: "Trappola Porta/Scrigno/Ricerca"
  },
  move: {
    buttonId: "react-move-btn",
    inputId: "react-move-cost",
    minThreat: 2,
    minHand: 1,
    logName: "Trappola Movimento Eroe (<50% PF)"
  },
  leader: {
    buttonId: "react-leader-btn",
    inputId: "react-leader-cost",
    minThreat: 2,
    minHand: 1,
    logName: "Evento Combattimento (Attacco al Capo)"
  },
  xdef: {
    buttonId: "react-xdef-btn",
    inputId: "react-xdef-cost",
    minThreat: 2,
    minHand: 1,
    logName: "Evento Combattimento (Risultato X / Difesa <50% PF)"
  }
};
