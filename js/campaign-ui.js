import {
  CITY_NAMES,
  CITY_COORDS,
  CITY_SPECIALS,
  DUNGEON_DEFINITIONS,
  DUNGEON_NAMES,
  TERRINOTH_TRAILS,
  TRAIL_STYLES,
  LIEUTENANT_NAMES,
  OVERLORD_UPGRADE_PRIORITIES,
  getLocationCoords,
  isCityLocation,
  getCampaignLevel,
  getCampaignTotalXP,
  getCampaignLevelInfo,
  getCityConnections,
  findNextStepTowardNearestUnrazed,
  rollBlackPowerDie
} from "./campaign-data.js?v=41";
import { getState, saveState, pushUndoState, addLog } from "./state.js?v=41";

const DUNGEON_STATUS_INFO = {
  unexplored: { label: "Inesplorato", badgeClass: "badge-no" },
  visited: { label: "Visitato", badgeClass: "badge-info" },
  inaccessible: { label: "Inaccessibile", badgeClass: "badge-danger" },
  cleared: { label: "Completato", badgeClass: "badge-yes" }
};

function getDungeonStatusInfo(status) {
  return DUNGEON_STATUS_INFO[status] || DUNGEON_STATUS_INFO.unexplored;
}

let selectedLocation = "Tamalir";
let activeWeekStep = 1;
let lastDieRoll = null;
let lastStepMessage = "";

export function getSelectedCity() {
  return selectedLocation;
}

export function setSelectedLocation(locationName) {
  if (getLocationCoords(locationName)) {
    selectedLocation = locationName;
    renderCampaignUI();
  }
}

export function setSelectedCity(cityName) {
  setSelectedLocation(cityName);
}

export function moveHeroParty(locationName) {
  const state = getState();
  const c = state.campaign;
  if (!c.cities[locationName] && !c.dungeons[locationName]) return;
  if (c.partyLocation === locationName) return;
  pushUndoState("Sposta Eroi a " + locationName);
  c.partyLocation = locationName;
  selectedLocation = locationName;
  addLog("Gruppo Eroi spostato a " + locationName + ".", false);
  saveState();
}

export function setOverlordKeep(dungeonName) {
  const state = getState();
  if (!state.campaign.dungeons[dungeonName]) return;
  if (state.campaign.overlordKeep === dungeonName) return;
  pushUndoState("Imposta Roccaforte a " + dungeonName);
  state.campaign.overlordKeep = dungeonName;
  addLog("Roccaforte del Signore Supremo spostata a " + dungeonName + ".", false);
  saveState();
}

export function adjustCombinedXP(delta) {
  const state = getState();
  const nextXP = Math.max(0, state.campaign.combinedXP + delta);
  if (nextXP === state.campaign.combinedXP) return;
  pushUndoState("XP Eroi " + (delta >= 0 ? "+" + delta : delta));
  state.campaign.combinedXP = nextXP;
  state.campaign.campaignLevel = getCampaignLevel(getCampaignTotalXP(state.campaign));
  saveState();
}

export function setCombinedXP(value) {
  const state = getState();
  const nextXP = Math.max(0, parseInt(value, 10) || 0);
  if (nextXP === state.campaign.combinedXP) {
    renderCampaignUI();
    return;
  }
  pushUndoState("Imposta XP Eroi a " + nextXP);
  state.campaign.combinedXP = nextXP;
  state.campaign.campaignLevel = getCampaignLevel(getCampaignTotalXP(state.campaign));
  saveState();
}

export function adjustOverlordXP(delta) {
  const state = getState();
  const nextXP = Math.max(0, state.campaign.overlordXP + delta);
  if (nextXP === state.campaign.overlordXP) return;
  pushUndoState("XP SS Disponibili " + (delta >= 0 ? "+" + delta : delta));
  state.campaign.overlordXP = nextXP;
  if (nextXP > state.campaign.overlordXPTotal) {
    state.campaign.overlordXPTotal = nextXP;
  }
  state.campaign.campaignLevel = getCampaignLevel(getCampaignTotalXP(state.campaign));
  saveState();
}

export function setOverlordXP(value) {
  const state = getState();
  const nextXP = Math.max(0, parseInt(value, 10) || 0);
  if (nextXP === state.campaign.overlordXP) {
    renderCampaignUI();
    return;
  }
  pushUndoState("Imposta XP SS Disponibili a " + nextXP);
  state.campaign.overlordXP = nextXP;
  if (nextXP > state.campaign.overlordXPTotal) {
    state.campaign.overlordXPTotal = nextXP;
  }
  state.campaign.campaignLevel = getCampaignLevel(getCampaignTotalXP(state.campaign));
  saveState();
}

export function adjustOverlordXPTotal(delta) {
  const state = getState();
  const currentTotal = state.campaign.overlordXPTotal || 0;
  const nextTotal = Math.max(0, currentTotal + delta);
  if (nextTotal === currentTotal) return;
  const appliedDelta = nextTotal - currentTotal;
  pushUndoState("XP SS Totali " + (delta >= 0 ? "+" + delta : delta));
  state.campaign.overlordXPTotal = nextTotal;
  state.campaign.overlordXP = Math.max(0, state.campaign.overlordXP + appliedDelta);
  state.campaign.campaignLevel = getCampaignLevel(getCampaignTotalXP(state.campaign));
  saveState();
}

export function setOverlordXPTotal(value) {
  const state = getState();
  const currentTotal = state.campaign.overlordXPTotal || 0;
  const nextTotal = Math.max(0, parseInt(value, 10) || 0);
  if (nextTotal === currentTotal) {
    renderCampaignUI();
    return;
  }
  const appliedDelta = nextTotal - currentTotal;
  pushUndoState("Imposta XP SS Totali a " + nextTotal);
  state.campaign.overlordXPTotal = nextTotal;
  state.campaign.overlordXP = Math.max(0, state.campaign.overlordXP + appliedDelta);
  state.campaign.campaignLevel = getCampaignLevel(getCampaignTotalXP(state.campaign));
  saveState();
}

export function adjustCitySiege(cityName, delta) {
  const state = getState();
  const city = state.campaign.cities[cityName];
  if (!city) return;
  const nextSiege = Math.max(0, city.siege + delta);
  if (nextSiege === city.siege) return;
  pushUndoState("Assedio " + cityName + " " + (delta >= 0 ? "+" + delta : delta));
  city.siege = nextSiege;
  addLog("Segnalini Assedio a " + cityName + ": " + city.siege + "/" + city.defense + ".", false);
  saveState();
}

export function toggleCityRazed(cityName) {
  const state = getState();
  const city = state.campaign.cities[cityName];
  if (!city) return;
  pushUndoState((city.razed ? "Ripristina " : "Distruggi ") + cityName);
  city.razed = !city.razed;
  if (city.razed) {
    state.campaign.lieutenants.forEach((lt) => {
      if (lt.location === cityName) lt.besieging = false;
    });
  }
  addLog(cityName + (city.razed ? " marcata come DISTRUTTA." : " ripristinata (non più distrutta)."), false);
  saveState();
}

export function toggleDungeonDestroyed(dungeonName) {
  const state = getState();
  const dungeon = state.campaign.dungeons[dungeonName];
  if (!dungeon) return;
  pushUndoState((dungeon.destroyed ? "Ripristina " : "Distruggi ") + dungeonName);
  dungeon.destroyed = !dungeon.destroyed;
  addLog("Dungeon " + dungeonName + (dungeon.destroyed ? " segnato come DISTRUTTO." : " ripristinato (non più distrutto)."), false);
  saveState();
}

export function toggleDungeonVoiceActive(dungeonName) {
  const state = getState();
  const dungeon = state.campaign.dungeons[dungeonName];
  if (!dungeon) return;
  pushUndoState((dungeon.voiceActive ? "Disattiva Voce Attiva su " : "Attiva Voce Attiva su ") + dungeonName);
  dungeon.voiceActive = !dungeon.voiceActive;
  addLog("Dungeon " + dungeonName + (dungeon.voiceActive ? ": Voce Attiva attivata." : ": Voce Attiva disattivata."), false);
  saveState();
}

export function setDungeonStatus(dungeonName, status) {
  const state = getState();
  const d = state.campaign.dungeons[dungeonName];
  if (!d || !DUNGEON_STATUS_INFO[status]) return;
  if (d.status === status) return;
  const label = getDungeonStatusInfo(status).label;
  pushUndoState("Dungeon " + dungeonName + " → " + label);
  d.status = status;
  addLog("Dungeon " + dungeonName + " impostato su: " + label + ".", false);
  saveState();
}

export function spawnLieutenant(customName = null) {
  const state = getState();
  const c = state.campaign;
  const usedNames = new Set(c.lieutenants.map((lt) => lt.name));
  const fallbackName = LIEUTENANT_NAMES.find((n) => !usedNames.has(n)) || ("Luogotenente " + (c.lieutenants.length + 1));
  const name = (customName && customName.trim()) || fallbackName;

  pushUndoState("Evoca Luogotenente " + name);
  c.lieutenants.push({
    name,
    location: c.overlordKeep,
    besieging: false
  });
  addLog("Luogotenente " + name + " evocato alla Roccaforte (" + c.overlordKeep + ").", false);
  saveState();
}

export function removeLieutenant(index) {
  const state = getState();
  const c = state.campaign;
  if (index < 0 || index >= c.lieutenants.length) return;
  const removed = c.lieutenants[index];
  pushUndoState("Rimuovi Luogotenente " + removed.name);
  c.lieutenants.splice(index, 1);
  addLog("Luogotenente " + removed.name + " rimosso dalla mappa.", false);
  saveState();
}

export function toggleLieutenantBesieging(index) {
  const state = getState();
  const lt = state.campaign.lieutenants[index];
  if (!lt) return;
  pushUndoState("Stato Assedio " + lt.name);
  lt.besieging = !lt.besieging;
  saveState();
}

export function runWeekStep1() {
  const state = getState();
  const c = state.campaign;
  pushUndoState("Settimana Passo 1 (Il Tempo Passa)");

  c.gameWeek += 1;
  const prevLevel = c.campaignLevel;
  const totalXP = getCampaignTotalXP(c);
  const nextLevel = getCampaignLevel(totalXP);
  c.campaignLevel = nextLevel;

  const razedCount = Object.values(c.cities).filter((city) => city.razed).length;
  const conquestGain = 1 + razedCount;
  state.conquest += conquestGain;

  const promoMsg = prevLevel !== nextLevel
    ? " Promozione livello: " + prevLevel + " → " + nextLevel + "!"
    : "";

  lastStepMessage =
    "Passo 1 completato: Settimana " + c.gameWeek +
    " | Livello: " + nextLevel +
    " | +" + conquestGain + " Conquista SS (1 base + " + razedCount + " distrutte)." + promoMsg;
  activeWeekStep = 2;

  addLog("Settimana " + c.gameWeek + " (Tempo Passa): +" + conquestGain + " Conquista SS." + promoMsg, false);
  saveState();
  return { gameWeek: c.gameWeek, campaignLevel: nextLevel, conquestGain, razedCount };
}

export function runWeekStep2() {
  const state = getState();
  const c = state.campaign;
  pushUndoState("Settimana Passo 2 (Risolvi Assedi)");

  const ltByCity = new Set(c.lieutenants.map((lt) => lt.location));
  const clearedCities = [];
  const besiegedCities = [];

  CITY_NAMES.forEach((cityName) => {
    const city = c.cities[cityName];
    if (!ltByCity.has(cityName) && city.siege > 0) {
      city.siege = 0;
      clearedCities.push(cityName);
    }
  });

  const besiegingCities = new Set(
    c.lieutenants
      .filter((lt) => lt.besieging && c.cities[lt.location] && !c.cities[lt.location].razed)
      .map((lt) => lt.location)
  );

  besiegingCities.forEach((cityName) => {
    c.cities[cityName].siege += 1;
    besiegedCities.push(cityName + " (" + c.cities[cityName].siege + "/" + c.cities[cityName].defense + ")");
  });

  const readyToRoll = CITY_NAMES.filter((name) => {
    const city = c.cities[name];
    return !city.razed && city.siege >= city.defense;
  });

  const parts = [];
  parts.push(clearedCities.length > 0 ? "Azzerati assedi senza Luogotenente: " + clearedCities.join(", ") : "Nessun assedio orfano da azzerare");
  if (besiegedCities.length > 0) parts.push("+1 Assedio: " + besiegedCities.join(", "));
  if (readyToRoll.length > 0) parts.push("Pronte per Dado Potere Nero: " + readyToRoll.join(", "));

  lastStepMessage = "Passo 2 (Assedi): " + parts.join(" | ");
  activeWeekStep = 2;

  addLog("Settimana " + c.gameWeek + " (Assedi): " + parts.join(" | "), false);
  saveState();
  return { clearedCities, besiegedCities, readyToRoll };
}

export function rollCitySiegeCheck(cityName, faceIndexOverride = null) {
  const state = getState();
  const c = state.campaign;
  const city = c.cities[cityName];
  if (!city || city.razed || city.siege < city.defense) {
    return { ok: false };
  }

  pushUndoState("Dado Assedio " + cityName);
  const result = rollBlackPowerDie(faceIndexOverride);
  lastDieRoll = { cityName, ...result };

  if (result.surges > 0) {
    city.razed = true;
    c.lieutenants.forEach((lt) => {
      if (lt.location === cityName) lt.besieging = false;
    });
    lastStepMessage = "Dado Potere Nero su " + cityName + ": " + result.label + " → " + cityName + " DISTRUTTA!";
    addLog("Assedio a " + cityName + ": " + result.label + " → CITTÀ DISTRUTTA!", false);
    saveState();

    if (cityName === "Tamalir" && typeof alert === "function") {
      alert("VITTORIA DEL SIGNORE SUPREMO! Tamalir è stata distrutta!");
    }
    return { ok: true, razed: true, victory: cityName === "Tamalir", result };
  }

  lastStepMessage = "Dado Potere Nero su " + cityName + ": " + result.label + " → La città resiste!";
  addLog("Assedio a " + cityName + ": " + result.label + " → La città resiste.", false);
  saveState();
  return { ok: true, razed: false, victory: false, result };
}

export function runWeekStep3MoveLieutenants() {
  const state = getState();
  const c = state.campaign;
  pushUndoState("Settimana Passo 3 (IA Luogotenenti)");

  const events = [];
  if (c.lieutenants.length === 0) {
    const name = LIEUTENANT_NAMES[0] || "Luogotenente 1";
    c.lieutenants.push({ name, location: c.overlordKeep, besieging: false });
    events.push(name + " generato a " + c.overlordKeep);
  }

  c.lieutenants.forEach((lt) => {
    const plan = findNextStepTowardNearestUnrazed(lt.location, c.cities, c.overlordKeep);
    if (!plan) {
      lt.besieging = false;
      events.push(lt.name + " resta a " + lt.location + " (nessuna città intatta)");
      return;
    }

    if (plan.distance === 0) {
      lt.besieging = true;
      events.push(lt.name + " assedia " + lt.location);
    } else {
      const from = lt.location;
      lt.location = plan.nextStep;
      const reachedCity = isCityLocation(plan.nextStep);
      lt.besieging = reachedCity && !c.cities[plan.nextStep].razed && (plan.nextStep !== c.overlordKeep || plan.targetCity === c.overlordKeep);
      events.push(
        lt.name + ": " + from + " → " + plan.nextStep +
        (lt.besieging ? " (inizia assedio)" : " (verso " + plan.targetCity + ")")
      );
    }
  });

  activeWeekStep = 3;
  lastStepMessage = "Passo 3 (IA Luogotenenti): " + events.join(" | ");
  addLog("IA Luogotenenti: " + events.join(" | "), false);
  saveState();
  return events;
}

export function purchaseOverlordUpgrade(priorityKey, costInput) {
  const state = getState();
  const c = state.campaign;
  const cost = Math.max(0, parseInt(costInput, 10) || 0);
  if (c.overlordXP < cost) {
    return {
      ok: false,
      error: "XP Signore Supremo insufficienti (servono " + cost + " XP, hai " + c.overlordXP + " XP)."
    };
  }

  const tier = OVERLORD_UPGRADE_PRIORITIES.find((p) => p.key === priorityKey) || OVERLORD_UPGRADE_PRIORITIES[0];
  pushUndoState("Acquista " + tier.label);
  c.overlordXP -= cost;
  lastStepMessage = "Potenziamento acquistato: " + tier.label + " (-" + cost + " XP SS).";
  addLog("Potenziamento SS: " + tier.label + " (-" + cost + " XP, disponibili " + c.overlordXP + " su " + c.overlordXPTotal + " totali).", false);
  saveState();
  return { ok: true, tier, cost };
}

function renderSvgMap(c) {
  const dungeonElements = DUNGEON_NAMES.map((name) => {
    const def = DUNGEON_DEFINITIONS[name];
    const dState = c.dungeons[name] || { status: "unexplored", voiceActive: false, destroyed: false };
    const isSelected = selectedLocation === name;
    const isPartyHere = c.partyLocation === name;
    const isKeepHere = c.overlordKeep === name;
    const isDestroyed = Boolean(dState.destroyed);
    const isInaccessible = dState.status === "inaccessible";
    const hasRedCross = isDestroyed || isInaccessible;
    const isVoiceActive = Boolean(dState.voiceActive);
    const ltsHere = c.lieutenants.filter((lt) => lt.location === name);

    const statusRing = hasRedCross
      ? ""
      : (dState.status === "cleared"
        ? '<circle cx="' + def.x + '" cy="' + def.y + '" r="24" fill="rgba(22,163,74,0.2)" stroke="#22c55e" stroke-width="3.5" />'
        : (dState.status === "visited"
          ? '<circle cx="' + def.x + '" cy="' + def.y + '" r="24" fill="rgba(59,130,246,0.2)" stroke="#60a5fa" stroke-width="3.5" />'
          : ""));

    const redCrossMark = hasRedCross
      ? '<circle cx="' + def.x + '" cy="' + def.y + '" r="25" fill="rgba(127,29,29,0.45)" stroke="#ef4444" stroke-width="3.5" />' +
        '<line x1="' + (def.x - 15) + '" y1="' + (def.y - 15) + '" x2="' + (def.x + 15) + '" y2="' + (def.y + 15) + '" stroke="#fecaca" stroke-width="4" stroke-linecap="round" />' +
        '<line x1="' + (def.x + 15) + '" y1="' + (def.y - 15) + '" x2="' + (def.x - 15) + '" y2="' + (def.y + 15) + '" stroke="#fecaca" stroke-width="4" stroke-linecap="round" />'
      : "";

    const clearedBadge = !hasRedCross && dState.status === "cleared"
      ? '<g transform="translate(' + (def.x + 19) + ',' + (def.y - 19) + ')">' +
        '<circle cx="0" cy="0" r="11" fill="#16a34a" stroke="#dcfce7" stroke-width="1.5" />' +
        '<text x="0" y="4" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">✓</text>' +
        '</g>'
      : "";

    const visitedBadge = !hasRedCross && dState.status === "visited"
      ? '<g transform="translate(' + def.x + ',' + (def.y + 30) + ')">' +
        '<rect x="-36" y="-9" width="72" height="17" rx="8" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.4" />' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="10" font-weight="800" fill="#bfdbfe">VISITATO</text>' +
        '</g>'
      : "";

    const voiceBadgeY = (!isDestroyed && (dState.status === "visited" || dState.status === "inaccessible") ? def.y + 48 : def.y + 30);
    const rumorBadge = !isDestroyed && isVoiceActive
      ? '<g transform="translate(' + def.x + ',' + voiceBadgeY + ')">' +
        '<rect x="-42" y="-9" width="84" height="17" rx="8" fill="#854d0e" stroke="#fde047" stroke-width="1.4" />' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="10" font-weight="800" fill="#fef08a">VOCE ATTIVA</text>' +
        '</g>'
      : "";

    const destroyedBadge = isDestroyed
      ? '<g transform="translate(' + def.x + ',' + (def.y + 30) + ')">' +
        '<rect x="-39" y="-9" width="78" height="17" rx="8" fill="#7f1d1d" stroke="#ef4444" stroke-width="1.4" />' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="10" font-weight="800" fill="#fecaca">DISTRUTTO</text>' +
        '</g>'
      : "";

    const inaccessibleBadge = !isDestroyed && isInaccessible
      ? '<g transform="translate(' + def.x + ',' + (def.y + 30) + ')">' +
        '<rect x="-46" y="-9" width="92" height="17" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="1.4" />' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="10" font-weight="800" fill="#fecaca">INACCESSIBILE</text>' +
        '</g>'
      : "";

    const partyMarker = isPartyHere
      ? '<g transform="translate(' + (def.x - 28) + ',' + (def.y - 28) + ')">' +
        '<rect x="-20" y="-11" width="40" height="20" rx="5" fill="#2563eb" stroke="#bfdbfe" stroke-width="1.8" />' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="11.5" fill="#ffffff" font-weight="800">EROI</text>' +
        '</g>'
      : "";

    const ltMarker = ltsHere.length > 0
      ? '<g transform="translate(' + (def.x + 28) + ',' + (def.y - 28) + ')">' +
        '<rect x="-20" y="-11" width="40" height="20" rx="9" fill="#991b1b" stroke="#fecaca" stroke-width="1.8" />' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="11.5" fill="#ffffff" font-weight="800">⚔ ' + ltsHere.length + '</text>' +
        '</g>'
      : "";

    const keepMarker = isKeepHere
      ? '<g transform="translate(' + def.x + ',' + (def.y - 40) + ')">' +
        '<rect x="-24" y="-11" width="48" height="22" rx="6" fill="#4c1d95" stroke="#ddd6fe" stroke-width="1.8" />' +
        '<text x="0" y="4" text-anchor="middle" font-size="12" fill="#f5f3ff" font-weight="800">KEEP</text>' +
        '</g>'
      : "";

    return (
      '<g class="map-city-node" data-location="' + name + '">' +
      '<title>' + name + (isDestroyed ? ' (Distrutto)' : '') + '</title>' +
      statusRing +
      redCrossMark +
      '<circle class="hotspot-ring" cx="' + def.x + '" cy="' + def.y + '" r="28" fill="rgba(0,0,0,0.01)" stroke="' + (isSelected ? "#e5a93c" : "transparent") + '" stroke-width="' + (isSelected ? 4 : 2) + '" />' +
      clearedBadge +
      rumorBadge +
      visitedBadge +
      inaccessibleBadge +
      destroyedBadge +
      partyMarker +
      keepMarker +
      ltMarker +
      '</g>'
    );
  }).join("");

  const cityElements = CITY_NAMES.map((name) => {
    const coord = CITY_COORDS[name];
    const city = c.cities[name];
    const isSelected = selectedLocation === name;
    const isPartyHere = c.partyLocation === name;
    const ltsHere = c.lieutenants.filter((lt) => lt.location === name);
    const siegeCritical = !city.razed && city.siege >= city.defense;

    const ringStroke = city.razed
      ? "#ef4444"
      : (isSelected ? "#e5a93c" : (siegeCritical ? "#f97316" : "transparent"));

    const razedMark = city.razed
      ? '<circle cx="' + coord.x + '" cy="' + coord.y + '" r="58" fill="rgba(127,29,29,0.45)" stroke="#ef4444" stroke-width="4" />' +
        '<line x1="' + (coord.x - 36) + '" y1="' + (coord.y - 36) + '" x2="' + (coord.x + 36) + '" y2="' + (coord.y + 36) + '" stroke="#fecaca" stroke-width="6" stroke-linecap="round" />' +
        '<line x1="' + (coord.x + 36) + '" y1="' + (coord.y - 36) + '" x2="' + (coord.x - 36) + '" y2="' + (coord.y + 36) + '" stroke="#fecaca" stroke-width="6" stroke-linecap="round" />'
      : "";

    const partyMarker = isPartyHere
      ? '<g transform="translate(' + (coord.x - 44) + ',' + (coord.y - 58) + ')">' +
        '<rect x="-24" y="-12" width="48" height="24" rx="6" fill="#2563eb" stroke="#bfdbfe" stroke-width="2" />' +
        '<text x="0" y="4.5" text-anchor="middle" font-size="13" fill="#ffffff" font-weight="800">EROI</text>' +
        '</g>'
      : "";

    const ltMarker = ltsHere.length > 0
      ? '<g transform="translate(' + coord.x + ',' + (coord.y - 72) + ')">' +
        '<rect x="-24" y="-12" width="48" height="24" rx="11" fill="#991b1b" stroke="#fecaca" stroke-width="2" />' +
        '<text x="0" y="4.5" text-anchor="middle" font-size="13" fill="#ffffff" font-weight="800">⚔ ' + ltsHere.length + '</text>' +
        '</g>'
      : "";

    const badgeFill = city.razed ? "#7f1d1d" : (siegeCritical ? "#9a3412" : "rgba(15,23,42,0.92)");
    const badgeStroke = city.razed ? "#ef4444" : (siegeCritical ? "#fb923c" : "#f59e0b");
    const badgeText = city.razed ? "DISTRUTTA" : ("🛡 " + city.siege + "/" + city.defense);

    return (
      '<g class="map-city-node" data-location="' + name + '" data-city="' + name + '">' +
      '<title>' + name + ' (Difesa ' + city.defense + ')</title>' +
      razedMark +
      '<circle class="hotspot-ring" cx="' + coord.x + '" cy="' + coord.y + '" r="68" fill="rgba(0,0,0,0.01)" stroke="' + ringStroke + '" stroke-width="' + (isSelected ? 5 : 3.5) + '" stroke-dasharray="' + (isSelected ? "10 5" : "") + '" />' +
      '<rect x="' + (coord.x - 42) + '" y="' + (coord.y + 54) + '" width="84" height="22" rx="10" fill="' + badgeFill + '" stroke="' + badgeStroke + '" stroke-width="1.8" />' +
      '<text x="' + coord.x + '" y="' + (coord.y + 69) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#f8fafc">' + badgeText + '</text>' +
      partyMarker +
      ltMarker +
      '</g>'
    );
  }).join("");

  return (
    '<svg viewBox="0 0 1174 1600" class="terrinoth-svg" role="img" aria-label="Mappa della Campagna di Terrinoth">' +
    '<image href="assets/mappa_top.jpeg?v=41" x="0" y="0" width="1174" height="1600" />' +
    dungeonElements +
    cityElements +
    '</svg>'
  );
}

function renderLocationInspector(c) {
  const connections = getCityConnections(selectedLocation);
  const ltsHere = c.lieutenants.filter((lt) => lt.location === selectedLocation);
  const isPartyHere = c.partyLocation === selectedLocation;

  const connectionsHtml =
    '<div class="rule-box" style="margin-top: 12px;"><strong>Sentieri collegati (' + connections.length + '):</strong><ul>' +
    connections.map((conn) =>
      '<li><a href="#" class="city-jump-link" data-city-jump="' + conn.neighbor + '">' + conn.neighbor + '</a> (' +
      TRAIL_STYLES[conn.type].label + ', costo ' + conn.weeks + ')</li>'
    ).join("") +
    '</ul>' +
    (ltsHere.length > 0
      ? '<p style="margin-top:8px;"><strong>Luogotenenti qui:</strong> ' + ltsHere.map((lt) => lt.name + (lt.besieging ? " (Assedia)" : "")).join(", ") + '</p>'
      : "") +
    '</div>';

  if (isCityLocation(selectedLocation)) {
    const city = c.cities[selectedLocation];
    const meta = CITY_COORDS[selectedLocation];
    const special = CITY_SPECIALS[selectedLocation];
    const canRollSiege = !city.razed && city.siege >= city.defense;

    return (
      '<div class="card">' +
      '<div class="card-title"><span>Ispezione Città: ' + selectedLocation + '</span>' +
      '<span class="badge ' + (city.razed ? "badge-danger" : (canRollSiege ? "badge-warn" : "badge-yes")) + '">' +
      (city.razed ? "Distrutta" : (canRollSiege ? "Assedio Critico" : "Intatta")) +
      '</span></div>' +
      '<div class="city-meta">' +
      '<span class="resource-sub">Regione: <strong>' + meta.region + '</strong></span>' +
      '<span class="resource-sub">Difesa: <strong>' + city.defense + '</strong> | Assedio: <strong>' + city.siege + '</strong></span>' +
      '</div>' +
      (special ? '<div class="rule-box" style="margin-top:0;"><strong>' + special.title + ':</strong> ' + special.desc + '</div>' : "") +
      '<div class="action-row">' +
      '<button class="primary" data-camp-action="move-party" data-city="' + selectedLocation + '" ' + (isPartyHere ? "disabled" : "") + '>' +
      (isPartyHere ? "✓ Eroi già qui" : "Sposta Gruppo Eroi qui") +
      '</button>' +
      '</div>' +
      '<div class="resource-row" style="margin-top: 12px;">' +
      '<div class="resource-info"><span class="resource-label">Segnalini Assedio</span>' +
      '<span class="resource-sub">Distrutta su Impulso Nero se &ge; ' + city.defense + '</span></div>' +
      '<div class="counter-controls">' +
      '<button class="btn-circle" data-camp-action="siege-dec" data-city="' + selectedLocation + '">−</button>' +
      '<span class="counter-val">' + city.siege + '</span>' +
      '<button class="btn-circle" data-camp-action="siege-inc" data-city="' + selectedLocation + '">+</button>' +
      '</div></div>' +
      '<div class="action-row">' +
      (canRollSiege
        ? '<button class="danger" data-camp-action="roll-siege" data-city="' + selectedLocation + '">🎲 Tira Dado Potere Nero (Assedio)</button>'
        : "") +
      '<button class="' + (city.razed ? "success" : "danger") + '" data-camp-action="toggle-razed" data-city="' + selectedLocation + '">' +
      (city.razed ? "Ripristina Città" : "Segna come Distrutta") +
      '</button>' +
      '</div>' +
      connectionsHtml +
      '</div>'
    );
  }

  const def = DUNGEON_DEFINITIONS[selectedLocation];
  const dState = c.dungeons[selectedLocation] || { status: "unexplored", voiceActive: false, destroyed: false };
  const isKeepHere = c.overlordKeep === selectedLocation;
  const isDestroyed = Boolean(dState.destroyed);
  const isVoiceActive = Boolean(dState.voiceActive);
  const kindLabel = def.kind === "skull"
    ? "Tana Teschio / Avatar"
    : (def.kind === "sanctuary" ? "Santuario / Addestramento" : "Dungeon");
  const statusInfo = getDungeonStatusInfo(dState.status);
  const statusLabel = isDestroyed ? "Distrutto" : statusInfo.label;
  const statusBadgeClass = isDestroyed ? "badge-danger" : statusInfo.badgeClass;

  return (
    '<div class="card">' +
    '<div class="card-title"><span>Ispezione Luogo: ' + selectedLocation + '</span>' +
    '<span class="action-row" style="margin:0;gap:4px;">' +
    (isVoiceActive ? '<span class="badge badge-warn">Voce Attiva</span>' : "") +
    '<span class="badge ' + statusBadgeClass + '">' + statusLabel + '</span>' +
    '</span></div>' +
    '<div class="city-meta">' +
    '<span class="resource-sub">Tipo: <strong>' + kindLabel + '</strong> | Regione: <strong>' + def.region + '</strong></span>' +
    '</div>' +
    '<div class="action-row">' +
    '<button class="primary" data-camp-action="move-party" data-city="' + selectedLocation + '" ' + (isPartyHere ? "disabled" : "") + '>' +
    (isPartyHere ? "✓ Eroi già qui" : "Sposta Gruppo Eroi qui") +
    '</button>' +
    '<button data-camp-action="set-keep" data-location="' + selectedLocation + '" ' + (isKeepHere ? "disabled" : "") + '>' +
    (isKeepHere ? "✓ Roccaforte SS" : "Imposta Roccaforte SS") +
    '</button>' +
    '</div>' +
    '<div class="action-row">' +
    '<span class="resource-sub">Stato:</span>' +
    '<button class="' + (dState.status === "unexplored" ? "primary" : "") + '" data-camp-action="dungeon-status" data-location="' + selectedLocation + '" data-status="unexplored">Inesplorato</button>' +
    '<button class="' + (dState.status === "visited" ? "primary" : "") + '" data-camp-action="dungeon-status" data-location="' + selectedLocation + '" data-status="visited">Visitato</button>' +
    '<button class="' + (dState.status === "inaccessible" ? "danger" : "") + '" data-camp-action="dungeon-status" data-location="' + selectedLocation + '" data-status="inaccessible">Inaccessibile</button>' +
    '<button class="' + (dState.status === "cleared" ? "success" : "") + '" data-camp-action="dungeon-status" data-location="' + selectedLocation + '" data-status="cleared">Completato</button>' +
    '</div>' +
    '<div class="action-row">' +
    '<button class="' + (isVoiceActive ? "warning" : "") + '" data-camp-action="toggle-voice-active" data-location="' + selectedLocation + '">' +
    (isVoiceActive ? "Voce Attiva: ON" : "Voce Attiva: OFF") +
    '</button>' +
    '</div>' +
    '<div class="action-row">' +
    '<button class="' + (isDestroyed ? "success" : "danger") + '" data-camp-action="toggle-dungeon-destroyed" data-location="' + selectedLocation + '">' +
    (isDestroyed ? "Ripristina Dungeon" : "Segna come Distrutto") +
    '</button>' +
    '</div>' +
    connectionsHtml +
    '</div>'
  );
}

function renderCampaignSidebar(state) {
  const c = state.campaign;
  const levelInfo = getCampaignLevelInfo(c.campaignLevel);
  const razedCount = Object.values(c.cities).filter((city) => city.razed).length;
  const tamalirRazed = c.cities.Tamalir && c.cities.Tamalir.razed;

  const activeDungeons = DUNGEON_NAMES.filter((name) => c.dungeons[name] && c.dungeons[name].voiceActive && !c.dungeons[name].destroyed);
  const clearedDungeons = DUNGEON_NAMES.filter((name) => c.dungeons[name] && c.dungeons[name].status === "cleared");
  const visitedDungeons = DUNGEON_NAMES.filter((name) => c.dungeons[name] && c.dungeons[name].status === "visited");
  const destroyedDungeons = DUNGEON_NAMES.filter((name) => c.dungeons[name] && c.dungeons[name].destroyed);

  const ltRows = c.lieutenants.length === 0
    ? '<p class="resource-sub">Nessun Luogotenente attivo sulla mappa.</p>'
    : c.lieutenants.map((lt, idx) =>
      '<div class="lt-row">' +
      '<div><strong>' + lt.name + '</strong> <span class="resource-sub">@ ' + lt.location + '</span></div>' +
      '<div class="counter-controls">' +
      '<button style="padding: 4px 8px; font-size: 0.75rem;" class="' + (lt.besieging ? "warning" : "") + '" data-camp-action="toggle-lt-siege" data-lt-index="' + idx + '">' +
      (lt.besieging ? "Assedia: ON" : "Assedia: OFF") +
      '</button>' +
      '<button class="danger" style="padding: 4px 8px; font-size: 0.75rem;" data-camp-action="remove-lt" data-lt-index="' + idx + '">✕</button>' +
      '</div></div>'
    ).join("");

  const activeDungeonLinks = activeDungeons.length === 0
    ? '<p class="resource-sub">Nessun dungeon con Voce Attiva. Clicca un nodo sulla mappa per attivarla.</p>'
    : '<div class="action-row" style="margin-top:6px;">' + activeDungeons.map((name) =>
      '<button class="warning" style="padding:4px 8px; font-size:0.75rem;" data-city-jump="' + name + '">' + name + '</button>'
    ).join("") + '</div>';

  return (
    '<div class="left-col">' +
    (tamalirRazed
      ? '<div class="rule-box danger" style="margin-top:0;"><strong>VITTORIA DEL SIGNORE SUPREMO!</strong><p>Tamalir è stata distrutta.</p></div>'
      : "") +
    '<div class="card">' +
    '<div class="card-title"><span>Stato Campagna</span>' +
    '<span class="badge badge-warn">Settimana ' + c.gameWeek + '</span></div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">Livello Campagna</span>' +
    '<span class="resource-sub">' + levelInfo.label + '</span></div>' +
    '<span class="badge badge-yes">' + c.campaignLevel + '</span></div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">XP Eroi</span>' +
    '<span class="resource-sub">Rame &lt;200 | Arg. 200 | Oro 400 | Finale 600+</span></div>' +
    '<div class="counter-controls">' +
    '<button class="btn-circle" data-camp-action="cxp-dec">−</button>' +
    '<input type="number" id="combined-xp-input" class="inline-input counter-input" value="' + c.combinedXP + '" min="0" style="color: var(--accent-blue);" data-camp-input="combined-xp" aria-label="XP Eroi">' +
    '<button class="btn-circle" data-camp-action="cxp-inc">+</button>' +
    '</div></div>' +
    '<div class="action-row" style="margin-top: 6px; margin-bottom: 10px;">' +
    '<button data-camp-action="cxp-add" data-amount="25">+25 XP</button>' +
    '<button data-camp-action="cxp-add" data-amount="100">+100 XP</button>' +
    '</div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">XP Signore Supremo Totale</span>' +
    '<span class="resource-sub">Totale accumulato</span></div>' +
    '<div class="counter-controls">' +
    '<button class="btn-circle" data-camp-action="oxpt-dec">−</button>' +
    '<input type="number" id="overlord-xp-total-input" class="inline-input counter-input" value="' + c.overlordXPTotal + '" min="0" style="color: var(--accent-purple);" data-camp-input="overlord-xp-total" aria-label="XP Signore Supremo Totale">' +
    '<button class="btn-circle" data-camp-action="oxpt-inc">+</button>' +
    '</div></div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">XP Signore Supremo Disponibili</span>' +
    '<span class="resource-sub">Da spendere per i potenziamenti</span></div>' +
    '<div class="counter-controls">' +
    '<button class="btn-circle" data-camp-action="oxp-dec">−</button>' +
    '<input type="number" id="overlord-xp-input" class="inline-input counter-input" value="' + c.overlordXP + '" min="0" style="color: var(--accent-purple);" data-camp-input="overlord-xp" aria-label="XP Signore Supremo Disponibili">' +
    '<button class="btn-circle" data-camp-action="oxp-inc">+</button>' +
    '</div></div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">XP Totali</span>' +
    '<span class="resource-sub">XP Eroi + XP Signore Supremo Totale</span></div>' +
    '<div class="counter-controls">' +
    '<input type="number" id="total-xp-input" class="inline-input counter-input" value="' + getCampaignTotalXP(c) + '" readonly style="color: var(--accent-gold);" aria-label="XP Totali" title="XP Eroi + XP Signore Supremo Totale">' +
    '</div></div>' +
    '<div class="pool-bar">' +
    '<span>Eroi: <strong>' + c.partyLocation + '</strong></span>' +
    '<span>Roccaforte: <strong>' + c.overlordKeep + '</strong></span>' +
    '<span>Distrutte: <strong>' + razedCount + '/8</strong></span>' +
    '</div>' +
    '<div class="pool-bar"><span>Conquista SS: <strong style="color: var(--accent-gold);">' + state.conquest + '</strong></span>' +
    '<span>Conquista Eroi: <strong style="color: var(--accent-blue);">' + (state.heroConquest || 0) + '</strong></span></div>' +
    '<div class="pool-bar"><span>Rendita Settimanale: <strong>+' + (1 + razedCount) + '</strong></span></div>' +
    '</div>' +
    '<div class="card" style="margin-top: 18px;">' +
    '<div class="card-title"><span>Dungeon su Mappa</span>' +
    '<span class="badge badge-no">' + clearedDungeons.length + '/' + DUNGEON_NAMES.length + ' compl.</span></div>' +
    '<div class="pool-bar" style="margin-bottom:8px;"><span>Voci Attive: <strong>' + activeDungeons.length + '</strong></span><span>Visitati: <strong>' + visitedDungeons.length + '</strong></span><span>Completati: <strong>' + clearedDungeons.length + '</strong></span><span>Distrutti: <strong>' + destroyedDungeons.length + '</strong></span></div>' +
    activeDungeonLinks +
    '</div>' +
    '<div class="card" style="margin-top: 18px;">' +
    '<div class="card-title"><span>Luogotenenti Attivi (' + c.lieutenants.length + ')</span>' +
    '<button style="padding: 3px 8px; font-size: 0.75rem;" data-camp-action="spawn-lt">+ Evoca a ' + c.overlordKeep + '</button></div>' +
    ltRows +
    '</div>' +
    '</div>'
  );
}

function renderWeeklyResolver(state) {
  const c = state.campaign;
  const razedCount = Object.values(c.cities).filter((city) => city.razed).length;
  const siegeReadyCities = CITY_NAMES.filter((name) => {
    const city = c.cities[name];
    return !city.razed && city.siege >= city.defense;
  });

  const dieBox = lastDieRoll
    ? '<div class="rule-box ' + (lastDieRoll.surges > 0 ? "danger" : "") + '"><strong>Ultimo Dado Potere Nero (' + lastDieRoll.cityName + '):</strong> ' +
      lastDieRoll.label + (lastDieRoll.surges > 0 ? " — Città distrutta!" : " — Nessun impulso.") + '</div>'
    : "";

  const siegeCheckButtons = siegeReadyCities.length > 0
    ? '<div class="action-row">' + siegeReadyCities.map((name) =>
      '<button class="danger" data-camp-action="roll-siege" data-city="' + name + '">🎲 Dado Potere Nero: ' + name + ' (' + c.cities[name].siege + '/' + c.cities[name].defense + ')</button>'
    ).join("") + '</div>'
    : '<p class="resource-sub" style="margin-top:8px;">Nessuna città intatta con assedio &ge; difesa.</p>';

  const priorityHtml = OVERLORD_UPGRADE_PRIORITIES.map((tier) =>
    '<div class="priority-item">' +
    '<div><strong>' + tier.label + '</strong><div class="resource-sub">' + tier.detail + '</div></div>' +
    '<button class="warning" style="padding: 5px 9px; font-size: 0.78rem;" data-camp-action="buy-upgrade" data-priority="' + tier.key + '">Acquista</button>' +
    '</div>'
  ).join("");

  return (
    '<div class="card">' +
    '<div class="card-title"><span>Avanzamento Settimana di Gioco (Advance Game Week)</span>' +
    '<span style="font-size: 0.8rem; color: var(--accent-gold);">Settimana ' + c.gameWeek + '</span></div>' +
    (lastStepMessage ? '<div class="rule-box warn" style="margin-top:0;">' + lastStepMessage + '</div>' : "") +
    '<div class="week-steps-grid">' +
    '<div class="week-step-card ' + (activeWeekStep === 1 ? "active-step" : "") + '">' +
    '<h4>Passo 1: Il Tempo Passa</h4>' +
    '<p class="resource-sub">Settimana +1, verifica soglie XP (' + getCampaignTotalXP(c) + ' XP Totali &rarr; ' + getCampaignLevel(getCampaignTotalXP(c)) + '), +' + (1 + razedCount) + ' Conquista SS (1 base + ' + razedCount + ' distrutte).</p>' +
    '<div class="action-row"><button class="primary" data-camp-action="week-step-1">Esegui Passo 1</button></div>' +
    '</div>' +
    '<div class="week-step-card ' + (activeWeekStep === 2 ? "active-step" : "") + '">' +
    '<h4>Passo 2: Assedi (Sieges)</h4>' +
    '<p class="resource-sub">Azzera assedi senza Luogotenente, +1 assedio per Luogotenenti in assedio, poi tira il Dado Potere Nero se Assedio &ge; Difesa.</p>' +
    '<div class="action-row"><button class="warning" data-camp-action="week-step-2">Esegui Passo 2 (Risolvi Assedi)</button></div>' +
    siegeCheckButtons +
    dieBox +
    '</div>' +
    '<div class="week-step-card ' + (activeWeekStep === 3 ? "active-step" : "") + '">' +
    '<h4>Passo 3: IA Luogotenenti &amp; Potenziamenti SS</h4>' +
    '<p class="resource-sub">Genera o muove i Luogotenenti lungo i sentieri verso la città intatta più vicina, poi spende XP SS secondo priorità RTL.</p>' +
    '<div class="action-row">' +
    '<button class="success" data-camp-action="week-step-3-lt">Genera / Muovi Luogotenenti (IA)</button>' +
    '</div>' +
    '<div class="action-row" style="margin-top: 10px;">' +
    '<label for="upgrade-xp-cost" style="font-size: 0.82rem;">Costo XP potenziamento:</label>' +
    '<input type="number" id="upgrade-xp-cost" class="inline-input" value="2" min="0" max="50">' +
    '<span class="resource-sub">Disponibili: <strong>' + c.overlordXP + ' XP</strong></span>' +
    '</div>' +
    '<div class="priority-list">' + priorityHtml + '</div>' +
    '</div>' +
    '</div>' +
    '</div>'
  );
}

function renderDungeonListSection(title, names, c, maxPerColumn = 10) {
  const renderRow = (name) => {
    const dState = c.dungeons[name] || { status: "unexplored", voiceActive: false, destroyed: false };
    const def = DUNGEON_DEFINITIONS[name];
    const statusInfo = getDungeonStatusInfo(dState.status);
    const isDestroyed = Boolean(dState.destroyed);
    const isVoiceActive = Boolean(dState.voiceActive);
    const isKeep = c.overlordKeep === name;
    const isSelected = selectedLocation === name;
    const metaParts = [def.region];
    if (c.partyLocation === name) metaParts.push("Eroi qui");

    return (
      '<button type="button" class="dungeon-list-row' + (isSelected ? " is-selected" : "") + (isKeep ? " is-keep" : "") + '" data-location="' + name + '">' +
      '<span class="dungeon-list-main">' +
      '<span class="dungeon-list-name">' + name + '</span>' +
      '<span class="dungeon-list-meta">' + metaParts.join(" · ") + '</span>' +
      '</span>' +
      '<span class="dungeon-list-badges">' +
      (isKeep ? '<span class="badge badge-danger">Roccaforte SS</span>' : "") +
      '<span class="badge ' + statusInfo.badgeClass + '">' + statusInfo.label + '</span>' +
      (isVoiceActive ? '<span class="badge badge-warn">Voce Attiva</span>' : "") +
      (isDestroyed ? '<span class="badge badge-danger">Distrutto</span>' : "") +
      '</span>' +
      '</button>'
    );
  };

  const columns = [];
  for (let i = 0; i < names.length; i += maxPerColumn) {
    columns.push(
      '<div class="dungeon-list-column">' +
      names.slice(i, i + maxPerColumn).map(renderRow).join("") +
      '</div>'
    );
  }

  return (
    '<div class="card campaign-dungeon-list-card">' +
    '<div class="card-title"><span>' + title + '</span>' +
    '<span class="resource-sub">' + names.length + ' luoghi</span></div>' +
    '<div class="dungeon-list-grid">' + columns.join("") + '</div>' +
    '</div>'
  );
}

function renderDungeonList(c) {
  const sortedNames = [...DUNGEON_NAMES].sort((a, b) => a.localeCompare(b, "it", { sensitivity: "base" }));
  const specialNames = sortedNames.filter((name) => DUNGEON_DEFINITIONS[name].kind === "skull");
  const trainingNames = sortedNames.filter((name) => DUNGEON_DEFINITIONS[name].kind === "sanctuary");
  const dungeonNames = sortedNames.filter((name) => {
    const kind = DUNGEON_DEFINITIONS[name].kind;
    return kind !== "skull" && kind !== "sanctuary";
  });
  return (
    renderDungeonListSection("Elenco Dungeon", dungeonNames, c, 10) +
    renderDungeonListSection("Luoghi Speciali", specialNames, c, 1) +
    renderDungeonListSection("Training Locations", trainingNames, c, 1)
  );
}

export function renderCampaignUI() {
  const root = document.getElementById("campaign-view");
  if (!root) return;
  const state = getState();
  const c = state.campaign;

  const legendHtml =
    '<span class="legend-item" style="color:#93c5fd;">■ EROI</span>' +
    '<span class="legend-item" style="color:#ddd6fe;">■ KEEP</span>' +
    '<span class="legend-item" style="color:#fca5a5;">⚔ Luogotenente</span>' +
    '<span class="legend-item" style="color:#60a5fa;">◎ Visitato</span>' +
    '<span class="legend-item" style="color:#fde047;">◌ Voce Attiva</span>' +
    '<span class="legend-item" style="color:#86efac;">✓ Completato</span>' +
    '<span class="legend-item" style="color:#fca5a5;">✕ Distrutto / Inaccessibile</span>';

  root.innerHTML =
    renderCampaignSidebar(state) +
    '<div class="right-col">' +
    '<div class="campaign-main-col">' +
    '<div class="card">' +
    '<div class="card-title"><span>Mappa di Terrinoth</span>' +
    '<div class="map-legend">' + legendHtml + '</div></div>' +
    renderSvgMap(c) +
    '</div>' +
    '<div>' + renderLocationInspector(c) + '</div>' +
    '</div>' +
    renderWeeklyResolver(state) +
    '</div>' +
    '<div class="campaign-bottom-card">' + renderDungeonList(c) + '</div>';
}

export function initCampaignUI() {
  const root = document.getElementById("campaign-view");
  if (!root) return;

  root.addEventListener("click", (e) => {
    const locationNode = e.target.closest("[data-location]");
    if (locationNode && !e.target.closest("[data-camp-action]")) {
      setSelectedLocation(locationNode.dataset.location);
      return;
    }

    const jumpLink = e.target.closest("[data-city-jump]");
    if (jumpLink) {
      e.preventDefault();
      setSelectedLocation(jumpLink.dataset.cityJump);
      return;
    }

    const actionBtn = e.target.closest("[data-camp-action]");
    if (!actionBtn) return;

    const action = actionBtn.dataset.campAction;
    if (action === "move-party") {
      moveHeroParty(actionBtn.dataset.city);
    } else if (action === "set-keep") {
      setOverlordKeep(actionBtn.dataset.location || actionBtn.dataset.city);
    } else if (action === "siege-dec") {
      adjustCitySiege(actionBtn.dataset.city, -1);
    } else if (action === "siege-inc") {
      adjustCitySiege(actionBtn.dataset.city, 1);
    } else if (action === "roll-siege") {
      rollCitySiegeCheck(actionBtn.dataset.city);
    } else if (action === "toggle-razed") {
      toggleCityRazed(actionBtn.dataset.city);
    } else if (action === "toggle-dungeon-destroyed") {
      toggleDungeonDestroyed(actionBtn.dataset.location);
    } else if (action === "dungeon-status") {
      setDungeonStatus(actionBtn.dataset.location, actionBtn.dataset.status);
    } else if (action === "toggle-voice-active") {
      toggleDungeonVoiceActive(actionBtn.dataset.location);
    } else if (action === "cxp-dec") {
      adjustCombinedXP(-1);
    } else if (action === "cxp-inc") {
      adjustCombinedXP(1);
    } else if (action === "cxp-add") {
      adjustCombinedXP(parseInt(actionBtn.dataset.amount, 10) || 0);
    } else if (action === "oxp-dec") {
      adjustOverlordXP(-1);
    } else if (action === "oxp-inc") {
      adjustOverlordXP(1);
    } else if (action === "oxpt-dec") {
      adjustOverlordXPTotal(-1);
    } else if (action === "oxpt-inc") {
      adjustOverlordXPTotal(1);
    } else if (action === "spawn-lt") {
      spawnLieutenant();
    } else if (action === "remove-lt") {
      removeLieutenant(parseInt(actionBtn.dataset.ltIndex, 10));
    } else if (action === "toggle-lt-siege") {
      toggleLieutenantBesieging(parseInt(actionBtn.dataset.ltIndex, 10));
    } else if (action === "week-step-1") {
      runWeekStep1();
    } else if (action === "week-step-2") {
      runWeekStep2();
    } else if (action === "week-step-3-lt") {
      runWeekStep3MoveLieutenants();
    } else if (action === "buy-upgrade") {
      const costEl = document.getElementById("upgrade-xp-cost");
      const res = purchaseOverlordUpgrade(actionBtn.dataset.priority, costEl ? costEl.value : "0");
      if (!res.ok && res.error && typeof alert === "function") {
        alert(res.error);
      }
    }
  });

  root.addEventListener("change", (e) => {
    const inputEl = e.target.closest("[data-camp-input]");
    if (!inputEl) return;
    const field = inputEl.dataset.campInput;
    if (field === "combined-xp") {
      setCombinedXP(inputEl.value);
    } else if (field === "overlord-xp") {
      setOverlordXP(inputEl.value);
    } else if (field === "overlord-xp-total") {
      setOverlordXPTotal(inputEl.value);
    }
  });

  renderCampaignUI();
}
