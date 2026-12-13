import {
  CAMPAIGN_LEVELS,
  CITY_NAMES,
  CITY_COORDS,
  TERRINOTH_TRAILS,
  TRAIL_STYLES,
  LIEUTENANT_NAMES,
  OVERLORD_UPGRADE_PRIORITIES,
  getCampaignLevel,
  getCampaignLevelInfo,
  getCityConnections,
  findNextStepTowardNearestUnrazed,
  rollBlackPowerDie
} from "./campaign-data.js?v=5";
import { getState, saveState, pushUndoState, addLog } from "./state.js?v=5";

let selectedCity = "Tamalir";
let activeWeekStep = 1;
let lastDieRoll = null;
let lastStepMessage = "";

export function getSelectedCity() {
  return selectedCity;
}

export function setSelectedCity(cityName) {
  if (CITY_COORDS[cityName]) {
    selectedCity = cityName;
    renderCampaignUI();
  }
}

export function moveHeroParty(cityName) {
  const state = getState();
  if (!state.campaign.cities[cityName]) return;
  if (state.campaign.partyLocation === cityName) return;
  pushUndoState("Sposta Eroi a " + cityName);
  state.campaign.partyLocation = cityName;
  selectedCity = cityName;
  addLog("Gruppo Eroi spostato a " + cityName + ".", false);
  saveState();
}

export function setOverlordKeep(cityName) {
  const state = getState();
  if (!state.campaign.cities[cityName]) return;
  if (state.campaign.overlordKeep === cityName) return;
  pushUndoState("Imposta Roccaforte a " + cityName);
  state.campaign.overlordKeep = cityName;
  addLog("Roccaforte del Signore Supremo spostata a " + cityName + ".", false);
  saveState();
}

export function adjustCombinedXP(delta) {
  const state = getState();
  const nextXP = Math.max(0, state.campaign.combinedXP + delta);
  if (nextXP === state.campaign.combinedXP) return;
  pushUndoState("XP Combinati " + (delta >= 0 ? "+" + delta : delta));
  state.campaign.combinedXP = nextXP;
  state.campaign.campaignLevel = getCampaignLevel(nextXP);
  saveState();
}

export function setCombinedXP(value) {
  const state = getState();
  const nextXP = Math.max(0, parseInt(value, 10) || 0);
  if (nextXP === state.campaign.combinedXP) {
    renderCampaignUI();
    return;
  }
  pushUndoState("Imposta XP Combinati a " + nextXP);
  state.campaign.combinedXP = nextXP;
  state.campaign.campaignLevel = getCampaignLevel(nextXP);
  saveState();
}

export function adjustOverlordXP(delta) {
  const state = getState();
  const nextXP = Math.max(0, state.campaign.overlordXP + delta);
  if (nextXP === state.campaign.overlordXP) return;
  pushUndoState("XP Signore Supremo " + (delta >= 0 ? "+" + delta : delta));
  state.campaign.overlordXP = nextXP;
  saveState();
}

export function setOverlordXP(value) {
  const state = getState();
  const nextXP = Math.max(0, parseInt(value, 10) || 0);
  if (nextXP === state.campaign.overlordXP) {
    renderCampaignUI();
    return;
  }
  pushUndoState("Imposta XP Signore Supremo a " + nextXP);
  state.campaign.overlordXP = nextXP;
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
  pushUndoState((city.razed ? "Ripristina " : "Radi al suolo ") + cityName);
  city.razed = !city.razed;
  if (city.razed) {
    state.campaign.lieutenants.forEach((lt) => {
      if (lt.location === cityName) lt.besieging = false;
    });
  }
  addLog(cityName + (city.razed ? " marcata come RASA AL SUOLO." : " ripristinata (non più rasa)."), false);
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
  const nextLevel = getCampaignLevel(c.combinedXP);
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
    " | +" + conquestGain + " Conquista SS (1 base + " + razedCount + " rase)." + promoMsg;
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
    lastStepMessage = "Dado Potere Nero su " + cityName + ": " + result.label + " → " + cityName + " RASA AL SUOLO!";
    addLog("Assedio a " + cityName + ": " + result.label + " → CITTÀ RASA AL SUOLO!", false);
    saveState();

    if (cityName === "Tamalir" && typeof alert === "function") {
      alert("VITTORIA DEL SIGNORE SUPREMO! Tamalir è stata rasa al suolo!");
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
    const usedNames = new Set();
    const name = LIEUTENANT_NAMES.find((n) => !usedNames.has(n)) || "Luogotenente 1";
    const lt = { name, location: c.overlordKeep, besieging: false };
    c.lieutenants.push(lt);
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
      const reachedTarget = plan.nextStep === plan.targetCity;
      lt.besieging = reachedTarget || (!c.cities[plan.nextStep].razed && plan.nextStep !== c.overlordKeep);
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
  addLog("Potenziamento SS: " + tier.label + " (-" + cost + " XP, rimasti " + c.overlordXP + " XP).", false);
  saveState();
  return { ok: true, tier, cost };
}

function renderSvgMap(c) {
  const trailElements = TERRINOTH_TRAILS.map((trail) => {
    const a = CITY_COORDS[trail.from];
    const b = CITY_COORDS[trail.to];
    const style = TRAIL_STYLES[trail.type];
    return (
      '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" ' +
      'stroke="' + style.color + '" stroke-width="' + style.width + '" ' +
      (style.dash ? 'stroke-dasharray="' + style.dash + '" ' : "") +
      'stroke-linecap="round" opacity="0.78" />'
    );
  }).join("");

  const cityElements = CITY_NAMES.map((name) => {
    const coord = CITY_COORDS[name];
    const city = c.cities[name];
    const isSelected = selectedCity === name;
    const isPartyHere = c.partyLocation === name;
    const isKeepHere = c.overlordKeep === name;
    const ltsHere = c.lieutenants.filter((lt) => lt.location === name);
    const siegeCritical = !city.razed && city.siege >= city.defense;

    const fill = city.razed ? "#2b1417" : (isSelected ? "#24344d" : "#1c2026");
    const stroke = city.razed
      ? "#d94343"
      : (isSelected ? "#e5a93c" : (siegeCritical ? "#f97316" : "#64748b"));
    const strokeWidth = isSelected ? 3.5 : 2.2;

    const razedMark = city.razed
      ? '<line x1="' + (coord.x - 12) + '" y1="' + (coord.y - 12) + '" x2="' + (coord.x + 12) + '" y2="' + (coord.y + 12) + '" stroke="#d94343" stroke-width="3" />' +
        '<line x1="' + (coord.x + 12) + '" y1="' + (coord.y - 12) + '" x2="' + (coord.x - 12) + '" y2="' + (coord.y + 12) + '" stroke="#d94343" stroke-width="3" />'
      : "";

    const partyMarker = isPartyHere
      ? '<g transform="translate(' + (coord.x - 30) + ',' + (coord.y - 26) + ')">' +
        '<rect x="-12" y="-10" width="24" height="20" rx="5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />' +
        '<text x="0" y="4" text-anchor="middle" font-size="11" fill="#ffffff" font-weight="700">EROI</text>' +
        '</g>'
      : "";

    const keepMarker = isKeepHere
      ? '<g transform="translate(' + (coord.x + 30) + ',' + (coord.y - 26) + ')">' +
        '<rect x="-14" y="-10" width="28" height="20" rx="5" fill="#4c1d95" stroke="#c4b5fd" stroke-width="1.5" />' +
        '<text x="0" y="4" text-anchor="middle" font-size="10" fill="#ede9fe" font-weight="700">KEEP</text>' +
        '</g>'
      : "";

    const ltMarker = ltsHere.length > 0
      ? '<g transform="translate(' + coord.x + ',' + (coord.y - 32) + ')">' +
        '<rect x="-18" y="-10" width="36" height="18" rx="9" fill="#991b1b" stroke="#fca5a5" stroke-width="1.4" />' +
        '<text x="0" y="3" text-anchor="middle" font-size="10" fill="#ffffff" font-weight="700">⚔ ' + ltsHere.length + '</text>' +
        '</g>'
      : "";

    const badgeFill = city.razed ? "#7f1d1d" : (siegeCritical ? "#9a3412" : "#111827");
    const badgeStroke = city.razed ? "#ef4444" : (siegeCritical ? "#fb923c" : "#475569");
    const badgeText = city.razed ? "RASA" : (city.siege + "/" + city.defense);

    return (
      '<g class="map-city-node" data-city="' + name + '">' +
      (isSelected ? '<circle cx="' + coord.x + '" cy="' + coord.y + '" r="25" fill="none" stroke="#e5a93c" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.85" />' : "") +
      '<circle cx="' + coord.x + '" cy="' + coord.y + '" r="19" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + strokeWidth + '" />' +
      razedMark +
      '<text x="' + coord.x + '" y="' + (coord.y + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + (city.razed ? "#fca5a5" : "#e8ecf2") + '">' + name.slice(0, 3).toUpperCase() + '</text>' +
      '<text x="' + coord.x + '" y="' + (coord.y + 34) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + (city.razed ? "#f87171" : "#e8ecf2") + '">' + name + '</text>' +
      '<rect x="' + (coord.x - 20) + '" y="' + (coord.y + 40) + '" width="40" height="16" rx="8" fill="' + badgeFill + '" stroke="' + badgeStroke + '" stroke-width="1" />' +
      '<text x="' + coord.x + '" y="' + (coord.y + 52) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#f8fafc">' + badgeText + '</text>' +
      partyMarker +
      keepMarker +
      ltMarker +
      '</g>'
    );
  }).join("");

  return (
    '<svg viewBox="0 0 800 520" class="terrinoth-svg" role="img" aria-label="Mappa della Campagna di Terrinoth">' +
    '<defs>' +
    '<radialGradient id="terrinoth-bg" cx="50%" cy="48%" r="65%">' +
    '<stop offset="0%" stop-color="#1e2633" />' +
    '<stop offset="100%" stop-color="#101318" />' +
    '</radialGradient>' +
    '</defs>' +
    '<rect x="0" y="0" width="800" height="520" rx="10" fill="url(#terrinoth-bg)" stroke="#363d49" />' +
    '<text x="24" y="30" font-size="12" fill="#64748b" font-weight="700" letter-spacing="1.5">TERRINOTH — MAPPA STRATEGICA</text>' +
    '<text x="776" y="30" text-anchor="end" font-size="11" fill="#64748b">N ↑</text>' +
    trailElements +
    cityElements +
    '</svg>'
  );
}

function renderCityInspector(c) {
  const city = c.cities[selectedCity];
  const meta = CITY_COORDS[selectedCity];
  const connections = getCityConnections(selectedCity);
  const ltsHere = c.lieutenants.filter((lt) => lt.location === selectedCity);
  const isPartyHere = c.partyLocation === selectedCity;
  const isKeepHere = c.overlordKeep === selectedCity;
  const canRollSiege = !city.razed && city.siege >= city.defense;

  return (
    '<div class="card">' +
    '<div class="card-title"><span>Ispezione Città: ' + selectedCity + '</span>' +
    '<span class="badge ' + (city.razed ? "badge-no" : (canRollSiege ? "badge-warn" : "badge-yes")) + '">' +
    (city.razed ? "Rasa al suolo" : (canRollSiege ? "Assedio Critico" : "Intatta")) +
    '</span></div>' +
    '<div class="city-meta">' +
    '<span class="resource-sub">Regione: <strong>' + meta.region + '</strong></span>' +
    '<span class="resource-sub">Difesa: <strong>' + city.defense + '</strong> | Assedio: <strong>' + city.siege + '</strong></span>' +
    '</div>' +
    '<div class="action-row">' +
    '<button class="primary" data-camp-action="move-party" data-city="' + selectedCity + '" ' + (isPartyHere ? "disabled" : "") + '>' +
    (isPartyHere ? "✓ Eroi già qui" : "Sposta Gruppo Eroi qui") +
    '</button>' +
    '<button data-camp-action="set-keep" data-city="' + selectedCity + '" ' + (isKeepHere ? "disabled" : "") + '>' +
    (isKeepHere ? "✓ Roccaforte SS" : "Imposta Roccaforte SS") +
    '</button>' +
    '</div>' +
    '<div class="resource-row" style="margin-top: 12px;">' +
    '<div class="resource-info"><span class="resource-label">Segnalini Assedio</span>' +
    '<span class="resource-sub">Rasa su Impulso Nero se &ge; ' + city.defense + '</span></div>' +
    '<div class="counter-controls">' +
    '<button class="btn-circle" data-camp-action="siege-dec" data-city="' + selectedCity + '">−</button>' +
    '<span class="counter-val">' + city.siege + '</span>' +
    '<button class="btn-circle" data-camp-action="siege-inc" data-city="' + selectedCity + '">+</button>' +
    '</div></div>' +
    '<div class="action-row">' +
    (canRollSiege
      ? '<button class="danger" data-camp-action="roll-siege" data-city="' + selectedCity + '">🎲 Tira Dado Potere Nero (Assedio)</button>'
      : "") +
    '<button class="' + (city.razed ? "success" : "danger") + '" data-camp-action="toggle-razed" data-city="' + selectedCity + '">' +
    (city.razed ? "Ripristina Città" : "Marca come Rasa") +
    '</button>' +
    '</div>' +
    '<div class="rule-box" style="margin-top: 12px;"><strong>Sentieri collegati:</strong><ul>' +
    connections.map((conn) =>
      '<li><a href="#" class="city-jump-link" data-city-jump="' + conn.neighbor + '">' + conn.neighbor + '</a> (' + TRAIL_STYLES[conn.type].label + ')</li>'
    ).join("") +
    '</ul>' +
    (ltsHere.length > 0
      ? '<p style="margin-top:8px;"><strong>Luogotenenti qui:</strong> ' + ltsHere.map((lt) => lt.name + (lt.besieging ? " (Assedia)" : "")).join(", ") + '</p>'
      : "") +
    '</div></div>'
  );
}

function renderCampaignSidebar(state) {
  const c = state.campaign;
  const levelInfo = getCampaignLevelInfo(c.campaignLevel);
  const razedCount = Object.values(c.cities).filter((city) => city.razed).length;
  const tamalirRazed = c.cities.Tamalir && c.cities.Tamalir.razed;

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

  return (
    '<div class="left-col">' +
    (tamalirRazed
      ? '<div class="rule-box danger" style="margin-top:0;"><strong>VITTORIA DEL SIGNORE SUPREMO!</strong><p>Tamalir è stata rasa al suolo.</p></div>'
      : "") +
    '<div class="card">' +
    '<div class="card-title"><span>Stato Campagna</span>' +
    '<span class="badge badge-warn">Settimana ' + c.gameWeek + '</span></div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">Livello Campagna</span>' +
    '<span class="resource-sub">' + levelInfo.label + '</span></div>' +
    '<span class="badge badge-yes">' + c.campaignLevel + '</span></div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">XP Combinati Eroi</span>' +
    '<span class="resource-sub">Rame &lt;200 | Arg. 200 | Oro 400 | Finale 600+</span></div>' +
    '<div class="counter-controls">' +
    '<button class="btn-circle" data-camp-action="cxp-dec">−</button>' +
    '<input type="number" id="combined-xp-input" class="inline-input counter-input" value="' + c.combinedXP + '" min="0" style="color: var(--accent-blue);" data-camp-input="combined-xp" aria-label="XP Combinati Eroi">' +
    '<button class="btn-circle" data-camp-action="cxp-inc">+</button>' +
    '</div></div>' +
    '<div class="action-row" style="margin-top: 6px; margin-bottom: 10px;">' +
    '<button data-camp-action="cxp-add" data-amount="25">+25 XP</button>' +
    '<button data-camp-action="cxp-add" data-amount="100">+100 XP</button>' +
    '</div>' +
    '<div class="resource-row"><div class="resource-info">' +
    '<span class="resource-label">XP Signore Supremo</span>' +
    '<span class="resource-sub">Per potenziamenti settimanali</span></div>' +
    '<div class="counter-controls">' +
    '<button class="btn-circle" data-camp-action="oxp-dec">−</button>' +
    '<input type="number" id="overlord-xp-input" class="inline-input counter-input" value="' + c.overlordXP + '" min="0" style="color: var(--accent-purple);" data-camp-input="overlord-xp" aria-label="XP Signore Supremo">' +
    '<button class="btn-circle" data-camp-action="oxp-inc">+</button>' +
    '</div></div>' +
    '<div class="pool-bar">' +
    '<span>Eroi: <strong>' + c.partyLocation + '</strong></span>' +
    '<span>Roccaforte: <strong>' + c.overlordKeep + '</strong></span>' +
    '<span>Rase: <strong>' + razedCount + '/8</strong></span>' +
    '</div>' +
    '<div class="pool-bar"><span>Conquista SS: <strong style="color: var(--accent-gold);">' + state.conquest + '</strong></span>' +
    '<span>Rendita Settimanale: <strong>+' + (1 + razedCount) + '</strong></span></div>' +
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
      lastDieRoll.label + (lastDieRoll.surges > 0 ? " — Città rasa al suolo!" : " — Nessun impulso.") + '</div>'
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
    '<div class="card" style="margin-top: 18px;">' +
    '<div class="card-title"><span>Avanzamento Settimana di Gioco (Advance Game Week)</span>' +
    '<span style="font-size: 0.8rem; color: var(--accent-gold);">Settimana ' + c.gameWeek + '</span></div>' +
    (lastStepMessage ? '<div class="rule-box warn" style="margin-top:0;">' + lastStepMessage + '</div>' : "") +
    '<div class="week-steps-grid">' +
    '<div class="week-step-card ' + (activeWeekStep === 1 ? "active-step" : "") + '">' +
    '<h4>Passo 1: Il Tempo Passa</h4>' +
    '<p class="resource-sub">Settimana +1, verifica soglie XP (' + c.combinedXP + ' XP &rarr; ' + getCampaignLevel(c.combinedXP) + '), +' + (1 + razedCount) + ' Conquista SS (1 base + ' + razedCount + ' rase).</p>' +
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

export function renderCampaignUI() {
  const root = document.getElementById("campaign-view");
  if (!root) return;
  const state = getState();
  const c = state.campaign;

  const legendHtml = Object.entries(TRAIL_STYLES).map(([, style]) =>
    '<span class="legend-item"><span class="legend-swatch" style="border-top: 3px ' +
    (style.dash ? "dashed" : "solid") + ' ' + style.color + ';"></span>' + style.label + '</span>'
  ).join("");

  root.innerHTML =
    renderCampaignSidebar(state) +
    '<div class="right-col">' +
    '<div class="card">' +
    '<div class="card-title"><span>Mappa di Terrinoth</span>' +
    '<div class="map-legend">' + legendHtml + '</div></div>' +
    renderSvgMap(c) +
    '</div>' +
    '<div style="margin-top: 18px;">' + renderCityInspector(c) + '</div>' +
    renderWeeklyResolver(state) +
    '</div>';
}

export function initCampaignUI() {
  const root = document.getElementById("campaign-view");
  if (!root) return;

  root.addEventListener("click", (e) => {
    const cityNode = e.target.closest("[data-city]");
    if (cityNode && !e.target.closest("[data-camp-action]")) {
      setSelectedCity(cityNode.dataset.city);
      return;
    }

    const jumpLink = e.target.closest("[data-city-jump]");
    if (jumpLink) {
      e.preventDefault();
      setSelectedCity(jumpLink.dataset.cityJump);
      return;
    }

    const actionBtn = e.target.closest("[data-camp-action]");
    if (!actionBtn) return;

    const action = actionBtn.dataset.campAction;
    if (action === "move-party") {
      moveHeroParty(actionBtn.dataset.city);
    } else if (action === "set-keep") {
      setOverlordKeep(actionBtn.dataset.city);
    } else if (action === "siege-dec") {
      adjustCitySiege(actionBtn.dataset.city, -1);
    } else if (action === "siege-inc") {
      adjustCitySiege(actionBtn.dataset.city, 1);
    } else if (action === "roll-siege") {
      rollCitySiegeCheck(actionBtn.dataset.city);
    } else if (action === "toggle-razed") {
      toggleCityRazed(actionBtn.dataset.city);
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
    }
  });

  renderCampaignUI();
}
