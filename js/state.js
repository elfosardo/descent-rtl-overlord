import { STORAGE_KEY, MAX_UNDO, MAX_LOG_ENTRIES, DEFAULT_STATE } from "./rules.js";

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function normalizePhase(phase) {
  return !phase || phase < 1 || phase > 7 ? 1 : phase;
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
        const merged = { ...cloneDefaultState(), ...parsed };
        merged.phase = normalizePhase(merged.phase);
        return merged;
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

export function resetState() {
  pushUndoState("Reset Partita");
  state = cloneDefaultState();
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
  state = { ...cloneDefaultState(), ...parsed };
  state.phase = normalizePhase(state.phase);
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
