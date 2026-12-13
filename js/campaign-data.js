export const CAMPAIGN_LEVELS = [
  { name: "Copper", label: "Rame (Copper)", minXP: 0, maxXP: 199 },
  { name: "Silver", label: "Argento (Silver)", minXP: 200, maxXP: 399 },
  { name: "Gold", label: "Oro (Gold)", minXP: 400, maxXP: 599 },
  { name: "Final Battle", label: "Battaglia Finale (Final Battle)", minXP: 600, maxXP: Infinity }
];

export const DEFAULT_CITIES = {
  Dawnsmoor: { defense: 3, siege: 0, razed: false },
  Forge: { defense: 3, siege: 0, razed: false },
  Frostgate: { defense: 4, siege: 0, razed: false },
  Greyhaven: { defense: 3, siege: 0, razed: false },
  Nerekhall: { defense: 3, siege: 0, razed: false },
  Riverwatch: { defense: 2, siege: 0, razed: false },
  Tamalir: { defense: 4, siege: 0, razed: false },
  Vynelvale: { defense: 3, siege: 0, razed: false }
};

export const CITY_SPECIALS = {
  Frostgate: { title: "Mercato Bizzarro", desc: "Pesca dal Mercato finché non trovi un oggetto di tipo Altro." },
  Greyhaven: { title: "Università", desc: "Gli Eroi che si addestrano ricevono sia 1 potenziamento abilità che fino a 2 potenziamenti caratteristiche nella stessa settimana." },
  Nerekhall: { title: "Mercato Oscuro", desc: "Pesca dal Mercato finché non trovi un oggetto di tipo Runa." },
  Tamalir: { title: "Città Natale", desc: "Gli Eroi possono acquistare miglioramenti per Tamalir." },
  Forge: { title: "Mercato dei Nani", desc: "Pesca dal Mercato finché non trovi Arma, Armatura o Scudo." },
  Dawnsmoor: { title: "Mercato degli Orchi", desc: "In questo Mercato tutti gli oggetti costano 50 monete in meno del normale." },
  Riverwatch: { title: "Grande Mercato", desc: "Sostituisci i tesori nascosti con altre carte; il mercato si riempie sempre fino al massimo." },
  Vynelvale: { title: "Cattedrale", desc: "Anche se distrutta, il Signore Supremo non guadagna segnalini conquista aggiuntivi." }
};

export const DUNGEON_DEFINITIONS = {
  "Foresta Cremisi": { kind: "dungeon", x: 170, y: 145, region: "Nord-Ovest" },
  "Le Lacrime di Korina": { kind: "dungeon", x: 398, y: 120, region: "Nord-Ovest" },
  "Cancello a Nord": { kind: "dungeon", x: 462, y: 70, region: "Confine Settentrionale" },
  "L'Albero di Shika": { kind: "sanctuary", x: 615, y: 138, region: "Altopiano di Frostgate" },
  "Foresta del Mur Cieco": { kind: "dungeon", x: 960, y: 72, region: "Nord-Est" },
  "Le Caverne di Thuul": { kind: "skull", x: 215, y: 280, region: "Colline Settentrionali" },
  "Pianure del Cancello Rubino": { kind: "dungeon", x: 525, y: 330, region: "Alture Centrali" },
  "Cime d'Ombra": { kind: "dungeon", x: 562, y: 445, region: "Picchi d'Ombra" },
  "Fiume del Sonno": { kind: "dungeon", x: 805, y: 342, region: "Valle del Sonno" },
  "Colline dei Giganti Ululanti": { kind: "dungeon", x: 962, y: 312, region: "Nord-Est" },
  "Foresta Sussurrante": { kind: "dungeon", x: 1125, y: 422, region: "Confine Orientale" },
  "Le Rapide dello Sciocco": { kind: "skull", x: 975, y: 445, region: "Gole Orientali" },
  "Palude Sacra di Bator": { kind: "dungeon", x: 56, y: 545, region: "Paludi Occidentali" },
  "Fiume Coda di Fiamma": { kind: "dungeon", x: 125, y: 762, region: "Ovest" },
  "Foresta Starfall": { kind: "dungeon", x: 218, y: 740, region: "Boschi di Starfall" },
  "Boschi Pensili": { kind: "dungeon", x: 552, y: 602, region: "Altopiano Centrale" },
  "La Valle delle Anime": { kind: "skull", x: 755, y: 542, region: "Monti Dunwarr" },
  "Rocce Spezzate": { kind: "dungeon", x: 878, y: 655, region: "Monti Dunwarr" },
  "L'Abisso Senza Fine": { kind: "dungeon", x: 1085, y: 735, region: "Estremo Oriente" },
  "Palude Alanera": { kind: "dungeon", x: 308, y: 922, region: "Bassopiano Occidentale" },
  "Fiume Eco Rosso": { kind: "dungeon", x: 538, y: 798, region: "Fiume Eco Rosso" },
  "Strada Maestra di Thelsvan": { kind: "dungeon", x: 532, y: 1005, region: "Pianure Centrali" },
  "Giardini del Laghetto di Montagna": { kind: "dungeon", x: 678, y: 940, region: "Valli Centrali" },
  "Colline di Cenere": { kind: "dungeon", x: 875, y: 982, region: "Alture di Riverwatch" },
  "Pianure di Velluto": { kind: "dungeon", x: 1022, y: 985, region: "Pianure Orientali" },
  "Piane Brumose": { kind: "dungeon", x: 270, y: 1165, region: "Sud-Ovest" },
  "Colline Amare": { kind: "dungeon", x: 268, y: 1292, region: "Confine Sud-Ovest" },
  "Frutteto del Prugnolo": { kind: "dungeon", x: 132, y: 1445, region: "Estremo Sud-Ovest" },
  "Rifugio di Olmric": { kind: "sanctuary", x: 335, y: 1418, region: "Montagne Meridionali" },
  "Acquitrino Luce di Luna": { kind: "dungeon", x: 572, y: 1142, region: "Bacino di Riverwatch" },
  "Colline Fumoblu": { kind: "dungeon", x: 455, y: 1222, region: "Versante Occidentale" },
  "Montagne della Disperazione": { kind: "dungeon", x: 582, y: 1345, region: "Catena Meridionale" },
  "Colline dei Guardiani": { kind: "dungeon", x: 785, y: 1455, region: "Sud-Est" },
  "Fiume Morshan": { kind: "dungeon", x: 938, y: 1245, region: "Delta del Morshan" },
  "Foresta di Applewood": { kind: "dungeon", x: 1125, y: 1205, region: "Boschi di Vynelvale" }
};

export const DUNGEON_NAMES = Object.keys(DUNGEON_DEFINITIONS);

export function createDefaultDungeons() {
  const result = {};
  DUNGEON_NAMES.forEach((name) => {
    result[name] = { status: "unexplored", tier: null };
  });
  return result;
}

export const DEFAULT_CAMPAIGN_STATE = {
  gameWeek: 1,
  combinedXP: 0,
  campaignLevel: "Copper",
  partyLocation: "Tamalir",
  overlordKeep: "Forge",
  overlordXP: 0,
  lieutenants: [],
  cities: DEFAULT_CITIES,
  dungeons: createDefaultDungeons()
};

export const CITY_NAMES = Object.keys(DEFAULT_CITIES);

export const CITY_COORDS = {
  Frostgate: { x: 775, y: 112, region: "Estremo Nord" },
  Greyhaven: { x: 365, y: 270, region: "Nord-Ovest" },
  Nerekhall: { x: 162, y: 432, region: "Terre Ombreggiate" },
  Forge: { x: 688, y: 678, region: "Monti Dunwarr" },
  Tamalir: { x: 382, y: 745, region: "Capitale di Terrinoth" },
  Dawnsmoor: { x: 155, y: 1025, region: "Sud-Ovest" },
  Riverwatch: { x: 745, y: 1128, region: "Centro-Sud" },
  Vynelvale: { x: 1035, y: 1358, region: "Sud-Est" }
};

export const TRAIL_STYLES = {
  road: { label: "Strada / Pista", color: "#4ade80", dash: "", width: 3.2 },
  river: { label: "Fiume", color: "#3b82f6", dash: "", width: 4 },
  hazard: { label: "Passo Pericoloso (!)", color: "#ef4444", dash: "7 5", width: 3 }
};

export const TERRINOTH_TRAILS = [
  { from: "Foresta Cremisi", to: "Le Caverne di Thuul", type: "hazard", weeks: 2 },
  { from: "Le Caverne di Thuul", to: "Greyhaven", type: "road", weeks: 1 },
  { from: "Le Caverne di Thuul", to: "Nerekhall", type: "hazard", weeks: 1 },
  { from: "Le Lacrime di Korina", to: "Greyhaven", type: "river", weeks: 2 },
  { from: "Cancello a Nord", to: "Greyhaven", type: "road", weeks: 3 },
  { from: "Cancello a Nord", to: "L'Albero di Shika", type: "river", weeks: 2 },
  { from: "L'Albero di Shika", to: "Frostgate", type: "hazard", weeks: 1 },
  { from: "L'Albero di Shika", to: "Fiume del Sonno", type: "river", weeks: 1 },
  { from: "Frostgate", to: "Foresta del Mur Cieco", type: "road", weeks: 2 },
  { from: "Frostgate", to: "Colline dei Giganti Ululanti", type: "road", weeks: 2 },
  { from: "Foresta del Mur Cieco", to: "Foresta Sussurrante", type: "road", weeks: 1 },
  { from: "Fiume del Sonno", to: "Colline dei Giganti Ululanti", type: "river", weeks: 1 },
  { from: "Colline dei Giganti Ululanti", to: "Foresta Sussurrante", type: "hazard", weeks: 1 },
  { from: "Colline dei Giganti Ululanti", to: "Le Rapide dello Sciocco", type: "river", weeks: 1 },
  { from: "Le Rapide dello Sciocco", to: "L'Abisso Senza Fine", type: "river", weeks: 1 },
  { from: "Foresta Sussurrante", to: "L'Abisso Senza Fine", type: "road", weeks: 2 },

  { from: "Greyhaven", to: "Pianure del Cancello Rubino", type: "road", weeks: 1 },
  { from: "Greyhaven", to: "Cime d'Ombra", type: "river", weeks: 1 },
  { from: "Greyhaven", to: "Nerekhall", type: "river", weeks: 1 },
  { from: "Greyhaven", to: "Tamalir", type: "road", weeks: 4 },
  { from: "Pianure del Cancello Rubino", to: "Cime d'Ombra", type: "hazard", weeks: 1 },
  { from: "Cime d'Ombra", to: "Boschi Pensili", type: "hazard", weeks: 2 },
  { from: "Boschi Pensili", to: "Forge", type: "road", weeks: 2 },
  { from: "La Valle delle Anime", to: "Forge", type: "road", weeks: 1 },
  { from: "Forge", to: "Rocce Spezzate", type: "road", weeks: 1 },
  { from: "Rocce Spezzate", to: "L'Abisso Senza Fine", type: "hazard", weeks: 2 },

  { from: "Nerekhall", to: "Palude Sacra di Bator", type: "river", weeks: 1 },
  { from: "Fiume Coda di Fiamma", to: "Foresta Starfall", type: "road", weeks: 1 },
  { from: "Fiume Coda di Fiamma", to: "Dawnsmoor", type: "river", weeks: 2 },
  { from: "Foresta Starfall", to: "Tamalir", type: "road", weeks: 2 },
  { from: "Foresta Starfall", to: "Palude Alanera", type: "road", weeks: 2 },
  { from: "Tamalir", to: "Palude Alanera", type: "hazard", weeks: 1 },
  { from: "Palude Alanera", to: "Dawnsmoor", type: "river", weeks: 2 },

  { from: "Tamalir", to: "Fiume Eco Rosso", type: "road", weeks: 2 },
  { from: "Fiume Eco Rosso", to: "Forge", type: "road", weeks: 1 },
  { from: "Tamalir", to: "Strada Maestra di Thelsvan", type: "road", weeks: 3 },
  { from: "Strada Maestra di Thelsvan", to: "Giardini del Laghetto di Montagna", type: "road", weeks: 1 },
  { from: "Strada Maestra di Thelsvan", to: "Acquitrino Luce di Luna", type: "river", weeks: 1 },
  { from: "Strada Maestra di Thelsvan", to: "Riverwatch", type: "road", weeks: 2 },

  { from: "Dawnsmoor", to: "Piane Brumose", type: "road", weeks: 2 },
  { from: "Piane Brumose", to: "Colline Amare", type: "river", weeks: 1 },
  { from: "Colline Amare", to: "Colline Fumoblu", type: "hazard", weeks: 1 },
  { from: "Colline Amare", to: "Frutteto del Prugnolo", type: "hazard", weeks: 2 },
  { from: "Colline Amare", to: "Rifugio di Olmric", type: "hazard", weeks: 1 },
  { from: "Acquitrino Luce di Luna", to: "Colline Fumoblu", type: "road", weeks: 1 },
  { from: "Acquitrino Luce di Luna", to: "Riverwatch", type: "road", weeks: 1 },
  { from: "Colline Fumoblu", to: "Montagne della Disperazione", type: "hazard", weeks: 1 },
  { from: "Montagne della Disperazione", to: "Colline dei Guardiani", type: "hazard", weeks: 1 },

  { from: "Colline dei Guardiani", to: "Riverwatch", type: "road", weeks: 3 },
  { from: "Colline dei Guardiani", to: "Vynelvale", type: "road", weeks: 2 },
  { from: "Riverwatch", to: "Colline di Cenere", type: "river", weeks: 1 },
  { from: "Colline di Cenere", to: "Pianure di Velluto", type: "hazard", weeks: 1 },
  { from: "Pianure di Velluto", to: "Foresta di Applewood", type: "road", weeks: 2 },
  { from: "Foresta di Applewood", to: "Vynelvale", type: "road", weeks: 2 },
  { from: "Riverwatch", to: "Fiume Morshan", type: "river", weeks: 2 },
  { from: "Fiume Morshan", to: "Vynelvale", type: "road", weeks: 2 }
];

export const LIEUTENANT_NAMES = [
  "Belthir",
  "Lady Eliza",
  "Lord Merick Farrow",
  "Sir Alric Farrow",
  "Splig",
  "Zachareth"
];

export const OVERLORD_UPGRADE_PRIORITIES = [
  { rank: 1, key: "monster", label: "1. Cheapest Monster", detail: "Mostro più economico disponibile" },
  { rank: 2, key: "treachery", label: "2. Cheapest Treachery", detail: "Carta Tradimento più economica" },
  { rank: 3, key: "lieutenant", label: "3. Cheapest Lieutenant", detail: "Luogotenente più economico" },
  { rank: 4, key: "avatar", label: "4. Random Avatar", detail: "Avatar casuale del Signore Supremo" },
  { rank: 5, key: "quest", label: "5. Cheapest Quest", detail: "Impresa / Quest più economica" }
];

export const BLACK_POWER_DIE_FACES = [
  { label: "Vuoto", surges: 0 },
  { label: "Vuoto", surges: 0 },
  { label: "Vuoto", surges: 0 },
  { label: "⚡ Impulso", surges: 1 },
  { label: "⚡ Impulso", surges: 1 },
  { label: "⚡⚡ Doppio Impulso", surges: 2 }
];

export function getLocationCoords(locationName) {
  return CITY_COORDS[locationName] || DUNGEON_DEFINITIONS[locationName] || null;
}

export function isCityLocation(locationName) {
  return Boolean(CITY_COORDS[locationName]);
}

export function getCampaignLevel(combinedXP) {
  const xp = Number(combinedXP) || 0;
  if (xp >= 600) return "Final Battle";
  if (xp >= 400) return "Gold";
  if (xp >= 200) return "Silver";
  return "Copper";
}

export function getCampaignLevelInfo(levelName) {
  return CAMPAIGN_LEVELS.find((lvl) => lvl.name === levelName) || CAMPAIGN_LEVELS[0];
}

export function getCityConnections(locationName) {
  return TERRINOTH_TRAILS
    .filter((trail) => trail.from === locationName || trail.to === locationName)
    .map((trail) => ({
      neighbor: trail.from === locationName ? trail.to : trail.from,
      type: trail.type,
      weeks: trail.weeks || 1
    }));
}

export function findNextStepTowardNearestUnrazed(fromLocation, cities, overlordKeep = "Forge") {
  const findNearest = (allowKeepTarget) => {
    const queue = [[fromLocation]];
    const visited = new Set([fromLocation]);

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];
      const cityState = cities[current];

      const isValidTarget =
        cityState &&
        !cityState.razed &&
        (allowKeepTarget || current !== overlordKeep) &&
        path.length > 1;

      if (isValidTarget) {
        return {
          targetCity: current,
          nextStep: path[1],
          distance: path.length - 1
        };
      }

      for (const { neighbor } of getCityConnections(current)) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push([...path, neighbor]);
        }
      }
    }
    return null;
  };

  if (
    fromLocation !== overlordKeep &&
    cities[fromLocation] &&
    !cities[fromLocation].razed
  ) {
    return { targetCity: fromLocation, nextStep: fromLocation, distance: 0 };
  }

  return findNearest(false) || findNearest(true);
}

export function rollBlackPowerDie(faceIndexOverride = null) {
  const idx =
    faceIndexOverride !== null
      ? Math.max(0, Math.min(BLACK_POWER_DIE_FACES.length - 1, faceIndexOverride))
      : Math.floor(Math.random() * BLACK_POWER_DIE_FACES.length);
  return BLACK_POWER_DIE_FACES[idx];
}
