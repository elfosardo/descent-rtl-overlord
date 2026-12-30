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
  "Foresta Cremisi": { kind: "dungeon", x: 173, y: 152, region: "Nord-Ovest" },
  "Le Lacrime di Korina": { kind: "dungeon", x: 397, y: 117, region: "Nord-Ovest" },
  "Cancello a Nord": { kind: "dungeon", x: 461, y: 60, region: "Confine Settentrionale" },
  "L'Albero di Shika": { kind: "sanctuary", x: 611, y: 140, region: "Altopiano di Frostgate" },
  "Foresta del Mur Cieco": { kind: "dungeon", x: 959, y: 72, region: "Nord-Est" },
  "Le Caverne di Thuul": { kind: "skull", x: 215, y: 287, region: "Colline Settentrionali" },
  "Pianure del Cancello Rubino": { kind: "dungeon", x: 511, y: 344, region: "Alture Centrali" },
  "Cime d'Ombra": { kind: "dungeon", x: 548, y: 433, region: "Picchi d'Ombra" },
  "Fiume del Sonno": { kind: "dungeon", x: 807, y: 339, region: "Valle del Sonno" },
  "Colline dei Giganti Ululanti": { kind: "dungeon", x: 952, y: 310, region: "Nord-Est" },
  "Foresta Sussurrante": { kind: "dungeon", x: 1128, y: 431, region: "Confine Orientale" },
  "Le Rapide dello Sciocco": { kind: "skull", x: 973, y: 448, region: "Gole Orientali" },
  "Palude Sacra di Bator": { kind: "dungeon", x: 54, y: 545, region: "Paludi Occidentali" },
  "Fiume Coda di Fiamma": { kind: "dungeon", x: 131, y: 783, region: "Ovest" },
  "Foresta Starfall": { kind: "dungeon", x: 209, y: 748, region: "Boschi di Starfall" },
  "Boschi Pensili": { kind: "dungeon", x: 558, y: 602, region: "Altopiano Centrale" },
  "La Valle delle Anime": { kind: "skull", x: 763, y: 545, region: "Monti Dunwarr" },
  "Rocce Spezzate": { kind: "dungeon", x: 848, y: 672, region: "Monti Dunwarr" },
  "L'Abisso Senza Fine": { kind: "dungeon", x: 1084, y: 740, region: "Estremo Oriente" },
  "Palude Alanera": { kind: "dungeon", x: 306, y: 924, region: "Bassopiano Occidentale" },
  "Fiume Eco Rosso": { kind: "dungeon", x: 534, y: 797, region: "Fiume Eco Rosso" },
  "Strada Maestra di Thelsvan": { kind: "dungeon", x: 531, y: 1000, region: "Pianure Centrali" },
  "Giardini del Laghetto di Montagna": { kind: "dungeon", x: 639, y: 907, region: "Valli Centrali" },
  "Colline di Cenere": { kind: "dungeon", x: 868, y: 978, region: "Alture di Riverwatch" },
  "Pianure di Velluto": { kind: "dungeon", x: 1023, y: 996, region: "Pianure Orientali" },
  "Piane Brumose": { kind: "dungeon", x: 261, y: 1151, region: "Sud-Ovest" },
  "Colline Amare": { kind: "dungeon", x: 267, y: 1297, region: "Confine Sud-Ovest" },
  "Frutteto del Prugnolo": { kind: "dungeon", x: 130, y: 1435, region: "Estremo Sud-Ovest" },
  "Rifugio di Olmric": { kind: "sanctuary", x: 339, y: 1417, region: "Montagne Meridionali" },
  "Acquitrino Luce di Luna": { kind: "dungeon", x: 575, y: 1139, region: "Bacino di Riverwatch" },
  "Colline Fumoblu": { kind: "dungeon", x: 454, y: 1220, region: "Versante Occidentale" },
  "Montagne della Disperazione": { kind: "dungeon", x: 575, y: 1355, region: "Catena Meridionale" },
  "Colline dei Guardiani": { kind: "dungeon", x: 789, y: 1494, region: "Sud-Est" },
  "Fiume Morshan": { kind: "dungeon", x: 931, y: 1250, region: "Delta del Morshan" },
  "Foresta di Applewood": { kind: "dungeon", x: 1126, y: 1212, region: "Boschi di Vynelvale" }
};

export const DUNGEON_NAMES = Object.keys(DUNGEON_DEFINITIONS);

export function createDefaultDungeons() {
  const result = {};
  DUNGEON_NAMES.forEach((name) => {
    result[name] = { status: "unexplored", tier: null, destroyed: false };
  });
  return result;
}

export const DEFAULT_CAMPAIGN_STATE = {
  gameWeek: 1,
  combinedXP: 0,
  campaignLevel: "Copper",
  partyLocation: "Tamalir",
  overlordKeep: "Rocce Spezzate",
  overlordXP: 0,
  overlordXPTotal: 0,
  lieutenants: [],
  cities: DEFAULT_CITIES,
  dungeons: createDefaultDungeons()
};

export const CITY_NAMES = Object.keys(DEFAULT_CITIES);

export const CITY_COORDS = {
  Frostgate: { x: 785, y: 139, region: "Estremo Nord" },
  Greyhaven: { x: 367, y: 285, region: "Nord-Ovest" },
  Nerekhall: { x: 162, y: 446, region: "Terre Ombreggiate" },
  Forge: { x: 684, y: 692, region: "Monti Dunwarr" },
  Tamalir: { x: 388, y: 743, region: "Capitale di Terrinoth" },
  Dawnsmoor: { x: 168, y: 1019, region: "Sud-Ovest" },
  Riverwatch: { x: 757, y: 1139, region: "Centro-Sud" },
  Vynelvale: { x: 1040, y: 1362, region: "Sud-Est" }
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

export function getCampaignLevel(totalXP) {
  const xp = Number(totalXP) || 0;
  if (xp >= 600) return "Final Battle";
  if (xp >= 400) return "Gold";
  if (xp >= 200) return "Silver";
  return "Copper";
}

export function getCampaignTotalXP(campaign) {
  const combinedXP = Number(campaign && campaign.combinedXP) || 0;
  const overlordXPTotal = Number(campaign && campaign.overlordXPTotal) || 0;
  return combinedXP + overlordXPTotal;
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

export function findNextStepTowardNearestUnrazed(fromLocation, cities, overlordKeep = "Rocce Spezzate") {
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
