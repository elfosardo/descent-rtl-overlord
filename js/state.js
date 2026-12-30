import { STORAGE_KEY, MAX_UNDO, MAX_LOG_ENTRIES, DEFAULT_STATE } from "./rules.js?v=41";
import {
  DEFAULT_CAMPAIGN_STATE,
  DEFAULT_CITIES,
  DUNGEON_NAMES,
  createDefaultDungeons,
  getCampaignLevel,
  getCampaignTotalXP
} from "./campaign-data.js?v=41";

function cloneDefaultCampaign() {
  return JSON.parse(JSON.stringify(DEFAULT_CAMPAIGN_STATE));
}

function cloneDefaultState() {
  const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
  base.campaign = cloneDefaultCampaign();
  return base;
}

function normalizePhase(phase) {
  const num = Number(phase);
  return !num || num < 1 || num > 7 ? 1 : num;
}

function mergeCampaign(rawCampaign) {
  const defaults = cloneDefaultCampaign();
  if (!rawCampaign || typeof rawCampaign !== "object") {
    return defaults;
  }

  const mergedCities = {};
  const rawCities = rawCampaign.cities && typeof rawCampaign.cities === "object" ? rawCampaign.cities : {};
  Object.keys(DEFAULT_CITIES).forEach((cityName) => {
    const cityDefault = DEFAULT_CITIES[cityName];
    const rawCity = rawCities[cityName] && typeof rawCities[cityName] === "object" ? rawCities[cityName] : {};
    mergedCities[cityName] = {
      defense: typeof rawCity.defense === "number" ? rawCity.defense : cityDefault.defense,
      siege: Math.max(0, Number(rawCity.siege) || 0),
      razed: Boolean(rawCity.razed)
    };
  });

  const mergedDungeons = createDefaultDungeons();
  const rawDungeons = rawCampaign.dungeons && typeof rawCampaign.dungeons === "object" ? rawCampaign.dungeons : {};
  const validStatuses = new Set(["unexplored", "visited", "inaccessible", "cleared"]);
  DUNGEON_NAMES.forEach((name) => {
    const legacyName = name === "Abisso Senza Fine" ? "L'Abisso Senza Fine" : null;
    const rawMatch = rawDungeons[name] !== undefined
      ? rawDungeons[name]
      : (legacyName && rawDungeons[legacyName] !== undefined ? rawDungeons[legacyName] : {});
    const rawDungeon = rawMatch && typeof rawMatch === "object" ? rawMatch : {};
    // Legacy saves used status "active" for an active rumor; migrate it to the independent flag.
    const legacyActive = rawDungeon.status === "active";
    mergedDungeons[name] = {
      status: validStatuses.has(rawDungeon.status) ? rawDungeon.status : "unexplored",
      voiceActive: legacyActive || Boolean(rawDungeon.voiceActive),
      destroyed: Boolean(rawDungeon.destroyed)
    };
  });

  const normalizeLocationName = (loc) => (loc === "L'Abisso Senza Fine" ? "Abisso Senza Fine" : loc);
  const isValidLocation = (loc) => Boolean(loc && (mergedCities[loc] || mergedDungeons[loc]));

  const combinedXP = Math.max(0, Number(rawCampaign.combinedXP) || 0);
  const overlordXP = Math.max(0, Number(rawCampaign.overlordXP) || 0);
  const rawOverlordXPTotal = Number(rawCampaign.overlordXPTotal);
  const overlordXPTotal = Math.max(
    overlordXP,
    Number.isFinite(rawOverlordXPTotal) ? Math.max(0, rawOverlordXPTotal) : overlordXP
  );
  const lieutenants = Array.isArray(rawCampaign.lieutenants)
    ? rawCampaign.lieutenants
      .filter((lt) => lt && typeof lt === "object" && isValidLocation(normalizeLocationName(lt.location)))
      .map((lt) => ({
        name: String(lt.name || "Luogotenente"),
        location: normalizeLocationName(lt.location),
        besieging: Boolean(lt.besieging)
      }))
    : [];

  const partyLocation = normalizeLocationName(rawCampaign.partyLocation);
  const overlordKeep = normalizeLocationName(rawCampaign.overlordKeep);

  return {
    gameWeek: Math.max(1, Number(rawCampaign.gameWeek) || 1),
    combinedXP,
    campaignLevel: getCampaignLevel(getCampaignTotalXP({ combinedXP, overlordXPTotal })),
    partyLocation: isValidLocation(partyLocation) ? partyLocation : defaults.partyLocation,
    overlordKeep: mergedDungeons[overlordKeep] ? overlordKeep : defaults.overlordKeep,
    overlordXP,
    overlordXPTotal,
    lieutenants,
    cities: mergedCities,
    dungeons: mergedDungeons
  };
}

function mergeLoadedState(parsed) {
  const merged = { ...cloneDefaultState(), ...parsed };
  merged.phase = normalizePhase(merged.phase);
  merged.heroConquest = Math.max(0, Math.floor(Number(merged.heroConquest) || 0));
  merged.eternalPower = merged.eternalPower === true;
  merged.eternalPowerStartBonusClaimed = merged.eternalPowerStartBonusClaimed === true;
  merged.campaign = mergeCampaign(parsed && parsed.campaign);
  if (!Array.isArray(merged.logs)) merged.logs = [];
  return merged;
}

let state = loadState();
let undoStack = [];
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((listener) => listener(state));
}

export function getState() {
  return state;
}

export function getUndoStack() {
  return undoStack;
}

export function loadState() {
  try {
    if (typeof localStorage !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return mergeLoadedState(parsed);
      }
    }
  } catch (err) {
    console.error("Errore caricamento stato:", err);
  }
  return cloneDefaultState();
}

export function saveState() {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  notify();
}

export function pushUndoState(label) {
  undoStack.push({ label, snapshot: JSON.stringify(state) });
  if (undoStack.length > MAX_UNDO) {
    undoStack.shift();
  }
}

export function undoLastAction() {
  if (undoStack.length === 0) return false;
  const prev = undoStack.pop();
  state = JSON.parse(prev.snapshot);
  addLog("↩ Annullata azione: " + prev.label, false);
  saveState();
  return true;
}

export function addLog(text, shouldSave = true) {
  const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  state.logs.unshift("[T" + state.turn + " - " + timestamp + "] " + text);
  if (state.logs.length > MAX_LOG_ENTRIES) {
    state.logs.pop();
  }
  if (shouldSave) {
    saveState();
  }
}

export function clearLog() {
  pushUndoState("Pulisci registro");
  state.logs = [];
  saveState();
}

export function startNewDungeon() {
  pushUndoState("Nuovo Dungeon");
  const preservedCampaign = state.campaign
    ? JSON.parse(JSON.stringify(state.campaign))
    : cloneDefaultCampaign();
  state = cloneDefaultState();
  state.campaign = preservedCampaign;
  addLog("Nuovo sotterraneo avviato: risorse e fasi riportate ai valori iniziali. Campagna invariata.", false);
  saveState();
}

export function buildExportData() {
  return JSON.stringify(state, null, 2);
}

export function exportState() {
  const data = buildExportData();
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = "descent-overlord-T" + state.turn + "-" + dateStr + ".json";
  a.click();
  URL.revokeObjectURL(url);
}

export function importStateFromText(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (typeof parsed !== "object" || parsed === null || typeof parsed.threat !== "number") {
    throw new Error("Formato non valido");
  }
  pushUndoState("Importa salvataggio JSON");
  state = mergeLoadedState(parsed);
  addLog("Salvataggio importato correttamente da file JSON.", false);
  saveState();
  return state;
}

export function importState(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      importStateFromText(e.target.result);
    } catch (err) {
      alert("Errore: il file selezionato non è un salvataggio valido.");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}
