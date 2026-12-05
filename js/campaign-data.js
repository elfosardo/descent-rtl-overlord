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

export const DEFAULT_CAMPAIGN_STATE = {
  gameWeek: 1,
  combinedXP: 0,
  campaignLevel: "Copper",
  partyLocation: "Tamalir",
  overlordKeep: "Forge",
  overlordXP: 0,
  lieutenants: [],
  cities: DEFAULT_CITIES
};

export const CITY_NAMES = Object.keys(DEFAULT_CITIES);

export const CITY_COORDS = {
  Frostgate: { x: 165, y: 85, region: "Mistlands / Nord" },
  Dawnsmoor: { x: 590, y: 105, region: "Piane Orientali" },
  Riverwatch: { x: 165, y: 255, region: "Guado Occidentale" },
  Tamalir: { x: 400, y: 240, region: "Capitale di Terrinoth" },
  Forge: { x: 660, y: 270, region: "Monti Dunwarr" },
  Greyhaven: { x: 155, y: 430, region: "Costa Sud-Ovest" },
  Nerekhall: { x: 405, y: 430, region: "Terre Ombreggiate" },
  Vynelvale: { x: 635, y: 425, region: "Foresta di Aymhelin" }
};

export const TRAIL_STYLES = {
  ground: { label: "Terra (Ground)", color: "#c29252", dash: "", width: 4 },
  river: { label: "Fiume (River)", color: "#3b82f6", dash: "", width: 5 },
  secret: { label: "Sentiero Segreto (Secret)", color: "#a855f7", dash: "7 6", width: 3 }
};

export const TERRINOTH_TRAILS = [
  { from: "Frostgate", to: "Riverwatch", type: "river" },
  { from: "Riverwatch", to: "Tamalir", type: "river" },
  { from: "Tamalir", to: "Nerekhall", type: "river" },
  { from: "Nerekhall", to: "Greyhaven", type: "river" },

  { from: "Frostgate", to: "Dawnsmoor", type: "ground" },
  { from: "Dawnsmoor", to: "Tamalir", type: "ground" },
  { from: "Dawnsmoor", to: "Forge", type: "ground" },
  { from: "Tamalir", to: "Forge", type: "ground" },
  { from: "Riverwatch", to: "Greyhaven", type: "ground" },
  { from: "Nerekhall", to: "Vynelvale", type: "ground" },
  { from: "Forge", to: "Vynelvale", type: "ground" },

  { from: "Frostgate", to: "Tamalir", type: "secret" },
  { from: "Riverwatch", to: "Nerekhall", type: "secret" },
  { from: "Tamalir", to: "Vynelvale", type: "secret" },
  { from: "Forge", to: "Nerekhall", type: "secret" }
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

export function getCityConnections(cityName) {
  return TERRINOTH_TRAILS
    .filter((trail) => trail.from === cityName || trail.to === cityName)
    .map((trail) => ({
      neighbor: trail.from === cityName ? trail.to : trail.from,
      type: trail.type
    }));
}

export function findNextStepTowardNearestUnrazed(fromCity, cities, overlordKeep = "Forge") {
  const findNearest = (allowKeepTarget) => {
    const queue = [[fromCity]];
    const visited = new Set([fromCity]);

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
    fromCity !== overlordKeep &&
    cities[fromCity] &&
    !cities[fromCity].razed
  ) {
    return { targetCity: fromCity, nextStep: fromCity, distance: 0 };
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
