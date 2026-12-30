import {
  HAND_CONVERSION_LIMIT,
  CYCLE_CONQUEST_BONUS,
  REOPEN_EYES_COST,
  EVENT_CHECK_THREAT,
  ETERNAL_POWER_START_BONUS,
  getThreatIncome,
  CONVERSION_DECKS,
  REACTIONS
} from "./rules.js?v=19";
import { getState, saveState, pushUndoState, addLog } from "./state.js?v=19";

function recycleDiscardIntoReserve(state, logMessage) {
  if (state.reserve === 0 && state.discard > 0) {
    state.reserve = state.discard;
    state.discard = 0;
    state.conquest += CYCLE_CONQUEST_BONUS;
    addLog(logMessage, false);
    return true;
  }
  return false;
}

export function drawTokens(count) {
  if (count <= 0) return;
  const state = getState();
  pushUndoState("Pesca " + count + " segnalini");
  let drawn = 0;

  for (let i = 0; i < count; i++) {
    if (state.reserve === 0) {
      const recycled = recycleDiscardIntoReserve(
        state,
        "Riserva esaurita! +3 Punti Conquista SS e scarti rimescolati."
      );
      if (!recycled) break;
    }
    state.reserve--;
    state.hand++;
    drawn++;
    recycleDiscardIntoReserve(
      state,
      "Ultimo segnalino pescato! +3 Punti Conquista SS e scarti rimescolati."
    );
  }

  if (drawn > 0) {
    addLog("Pescati " + drawn + " segnalini in mano (Mano: " + state.hand + ").", false);
  }
  saveState();
}

export function spendHandToken(reason = "Speso 1 segnalino dalla mano") {
  const state = getState();
  if (state.hand <= 0) return false;
  pushUndoState(reason);
  state.hand--;
  state.discard++;
  if (state.hand <= HAND_CONVERSION_LIMIT) {
    state.pendingExcessConversion = null;
  }
  addLog(reason + " (Mano: " + state.hand + ", Scarti: " + state.discard + ").", false);
  saveState();
  return true;
}

export function changeThreat(delta) {
  const state = getState();
  if (state.threat + delta < 0) return;
  pushUndoState("Minaccia " + (delta >= 0 ? "+" + delta : delta));
  state.threat += delta;
  saveState();
}

export function changeConquest(delta) {
  const state = getState();
  if (state.conquest + delta < 0) return;
  pushUndoState("Conquista SS " + (delta >= 0 ? "+" + delta : delta));
  state.conquest += delta;
  saveState();
}

export function changeHeroConquest(delta) {
  const state = getState();
  const step = Math.trunc(Number(delta) || 0);
  if (!step) return;
  const current = Math.max(0, Math.floor(Number(state.heroConquest) || 0));
  const next = Math.max(0, current + step);
  if (next === current) return;
  pushUndoState("Conquista Eroi " + (next >= current ? "+" + (next - current) : next - current));
  state.heroConquest = next;
  addLog("Punti Conquista Eroi: " + (next >= current ? "+" + (next - current) : next - current) + " (totale " + next + ").", false);
  saveState();
}

export function adjustPool(delta) {
  const state = getState();
  if (delta > 0 && state.discard > 0) {
    pushUndoState("Sposta 1 da Scarti a Riserva");
    state.discard--;
    state.reserve++;
    saveState();
  } else if (delta < 0 && state.reserve > 0) {
    pushUndoState("Sposta 1 da Riserva a Scarti");
    state.reserve--;
    state.discard++;
    saveState();
  }
}

export function adjustDiscard(delta) {
  adjustPool(-delta);
}

export function toggleEyes() {
  const state = getState();
  if (!state.eyesOpen) {
    return reopenEyes();
  }
  pushUndoState("Chiudi Occhi");
  state.eyesOpen = false;
  addLog("Occhi del Signore Supremo CHIUSI: non può evocare finché non li riapre.", false);
  saveState();
  return { ok: true };
}

export function reopenEyes() {
  const state = getState();
  if (state.eyesOpen) {
    return { ok: false, error: "Gli Occhi sono già aperti." };
  }
  if (state.threat < REOPEN_EYES_COST) {
    return {
      ok: false,
      error: "Minaccia insufficiente! Servono " + REOPEN_EYES_COST + " punti Minaccia per riaprire gli Occhi."
    };
  }

  pushUndoState("Riapri Occhi");
  state.threat -= REOPEN_EYES_COST;
  state.eyesOpen = true;
  addLog("Occhi riaperti: pagati " + REOPEN_EYES_COST + " Minaccia.", false);
  saveState();
  return { ok: true };
}

export function toggleGenius() {
  const state = getState();
  pushUndoState("Toggle Genio del Male");
  state.evilGenius = !state.evilGenius;
  addLog("Genio del Male " + (state.evilGenius ? "ATTIVO (+3 segnalini)" : "DISATTIVO (+2 segnalini)") + ".", false);
  saveState();
}

export function toggleEternalPower() {
  const state = getState();
  pushUndoState("Cambia stato Potere Eterno");
  state.eternalPower = !state.eternalPower;
  let logMessage = "Potere Eterno DISATTIVATO: la rendita torna a +4 Minaccia.";
  if (state.eternalPower) {
    logMessage = state.eternalPowerStartBonusClaimed
      ? "Potere Eterno (Re Stregone) ATTIVO: +1 Minaccia alla rendita; bonus iniziale già riscosso."
      : "Potere Eterno (Re Stregone) ATTIVO: +1 Minaccia alla rendita; bonus iniziale +10 disponibile.";
  }
  addLog(logMessage, false);
  saveState();
}

export function claimEternalPowerStartBonus() {
  const state = getState();
  if (!state.eternalPower) {
    return { ok: false, error: "Potere Eterno non attivo." };
  }
  if (state.eternalPowerStartBonusClaimed) {
    return { ok: false, error: "Bonus iniziale già riscosso per questo sotterraneo." };
  }

  pushUndoState("Riscuoti bonus iniziale Potere Eterno");
  state.threat += ETERNAL_POWER_START_BONUS;
  state.eternalPowerStartBonusClaimed = true;
  addLog("Bonus inizio sotterraneo (Potere Eterno): +" + ETERNAL_POWER_START_BONUS + " Minaccia.", false);
  saveState();
  return { ok: true };
}

export function prepareNewDungeon() {
  const state = getState();
  if (!state.eternalPowerStartBonusClaimed) return;
  pushUndoState("Prepara nuovo sotterraneo");
  state.eternalPowerStartBonusClaimed = false;
  addLog("Nuovo sotterraneo: bonus iniziale di Potere Eterno nuovamente disponibile.", false);
  saveState();
}

export function collectIncome() {
  const state = getState();
  if (state.incomeCollectedThisTurn) return;
  pushUndoState("Incassa Rendita");
  const tokensToDraw = state.evilGenius ? 3 : 2;
  const threatIncome = getThreatIncome(state);
  state.threat += threatIncome;
  state.incomeCollectedThisTurn = true;

  for (let i = 0; i < tokensToDraw; i++) {
    recycleDiscardIntoReserve(
      state,
      "Riserva esaurita durante rendita! +3 Conquista SS."
    );
    if (state.reserve > 0) {
      state.reserve--;
      state.hand++;
      recycleDiscardIntoReserve(
        state,
        "Ultimo segnalino pescato! +3 Conquista SS."
      );
    }
  }
  addLog("Rendita incassata: +" + threatIncome + " Minaccia e +" + tokensToDraw + " Segnalini.", false);
  saveState();
}

export function rollExcessDie(rollOverride = null) {
  const state = getState();
  if (state.hand <= HAND_CONVERSION_LIMIT) return { ok: false };

  pushUndoState("Tiro 1d6 conversione eccesso");
  const roll = rollOverride !== null ? rollOverride : Math.floor(Math.random() * 6) + 1;
  const deck = CONVERSION_DECKS[roll] || "EVENTO (Event)";

  state.pendingExcessConversion = { roll, deck };
  addLog("Tiro 1d6 Eccesso: uscito " + roll + " [" + deck + "]. Inserisci il costo della carta rivelata.", false);
  saveState();
  return { ok: true, roll, deck };
}

export function applyExcessConversion(cardCostInput = 0) {
  const state = getState();
  if (!state.pendingExcessConversion || state.hand <= HAND_CONVERSION_LIMIT) {
    return { ok: false };
  }
  const cardCost = Math.max(0, parseInt(cardCostInput, 10) || 0);
  const { roll, deck } = state.pendingExcessConversion;

  pushUndoState("Applica costo conversione eccesso");
  state.hand--;
  state.discard++;
  state.threat += cardCost;
  state.lastConversionRoll = { roll, deck, cardCost };
  state.pendingExcessConversion = null;

  addLog("Conversione Eccesso: 1d6 = " + roll + " [" + deck + "], +" + cardCost + " Minaccia, -1 Segnalino.", false);
  saveState();
  return { ok: true, roll, deck, cardCost };
}

export function resolveSpawn(baseCostInput = 0) {
  const state = getState();
  if (!state.eyesOpen) {
    return {
      ok: false,
      error: "Occhi chiusi: non puoi evocare. Riapri gli Occhi pagando " + REOPEN_EYES_COST + " Minaccia."
    };
  }
  const baseCost = Math.max(0, parseInt(baseCostInput, 10) || 0);
  const totalThreatCost = baseCost;

  if (state.threat < totalThreatCost) {
    return {
      ok: false,
      error: "Minaccia insufficiente! Servono " + totalThreatCost + " punti Minaccia."
    };
  }
  if (state.hand < 1) {
    return {
      ok: false,
      error: "Serve almeno 1 Segnalino Carta in mano."
    };
  }

  pushUndoState("Risolvi Evocazione (Spawn)");
  state.threat -= totalThreatCost;
  state.hand--;
  state.discard++;
  state.eyesOpen = false;

  addLog("Evocazione risolta! Pagati " + totalThreatCost + " Minaccia e 1 Segnalino. Occhi CHIUSI.", false);
  saveState();
  return { ok: true };
}

export function resolvePowerOrCharm(type, costInput = 0) {
  const state = getState();
  const cost = Math.max(0, parseInt(costInput, 10) || 0);

  if (state.threat < cost || state.hand < 1) {
    return { ok: false, error: "Risorse insufficienti." };
  }

  const label = type === "power" ? "Carta Potere" : "Seduzione Oscura";
  pushUndoState("Gioca " + label);
  state.threat -= cost;
  state.hand--;
  state.discard++;
  addLog("Giocata " + label + ": pagati " + cost + " Minaccia e 1 Segnalino.", false);
  saveState();
  return { ok: true };
}

export function playEvent(costInput = 0) {
  const state = getState();
  if (state.threat < EVENT_CHECK_THREAT || state.hand < 1) {
    return {
      ok: false,
      error: "Evento non attivabile! Servono almeno " + EVENT_CHECK_THREAT + " Minaccia e 1 Segnalino in mano."
    };
  }

  const cost = Math.max(0, parseInt(costInput, 10) || 0);
  if (state.threat < cost) {
    return {
      ok: false,
      error: "Minaccia insufficiente! Servono " + cost + " punti Minaccia."
    };
  }

  pushUndoState("Gioca Evento");
  state.threat -= cost;
  state.hand--;
  state.discard++;
  if (state.hand <= HAND_CONVERSION_LIMIT) {
    state.pendingExcessConversion = null;
  }
  addLog("Evento giocato: pagati " + cost + " Minaccia e 1 Segnalino.", false);
  saveState();
  return { ok: true, cost };
}

export function triggerReaction(type, threatCostInput = 0) {
  const reaction = REACTIONS[type];
  if (!reaction) return { ok: false, error: "Reazione sconosciuta." };
  const state = getState();
  if (state.threat < reaction.minThreat || state.hand < reaction.minHand) {
    return {
      ok: false,
      error: "Requisiti non soddisfatti! Servono Minaccia ≥ " + reaction.minThreat + " e ≥ " + reaction.minHand + " Segnalino."
    };
  }

  const cost = Math.max(0, parseInt(threatCostInput, 10) || 0);
  if (state.threat < cost) {
    return {
      ok: false,
      error: "Minaccia insufficiente! Servono " + cost + " punti Minaccia."
    };
  }

  pushUndoState("Reazione Eroi: " + reaction.logName);
  state.threat -= cost;
  state.hand--;
  state.discard++;
  if (state.hand <= HAND_CONVERSION_LIMIT) {
    state.pendingExcessConversion = null;
  }
  addLog("Reazione Eroi: " + reaction.logName + " — pagati " + cost + " Minaccia e 1 Segnalino.", false);
  saveState();
  return { ok: true, cost };
}

export function setPhase(phase) {
  if (phase < 1 || phase > 7) return;
  const state = getState();
  pushUndoState("Vai a Fase " + phase);
  state.phase = phase;
  saveState();
}

export function prevPhase() {
  const state = getState();
  if (state.phase > 1) {
    setPhase(state.phase - 1);
  }
}

export function nextPhase() {
  const state = getState();
  if (state.phase < 7) {
    setPhase(state.phase + 1);
  } else {
    pushUndoState("Fine Turno -> Nuovo Turno");
    state.turn++;
    state.phase = 1;
    state.incomeCollectedThisTurn = false;
    state.pendingExcessConversion = null;
    state.lastConversionRoll = null;
    addLog("--- INIZIO TURNO " + state.turn + " ---", false);
    saveState();
  }
}

export function selectMonsterType(type) {
  const state = getState();
  state.selectedMonsterType = type;
  saveState();
}
