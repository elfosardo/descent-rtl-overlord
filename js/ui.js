import {
  TOTAL_TOKEN_POOL,
  HAND_CONVERSION_LIMIT,
  REOPEN_EYES_COST,
  EVENT_CHECK_THREAT,
  PHASE_NAMES,
  MONSTER_TABS,
  TACTICS,
  REACTIONS,
  getThreatIncome
} from "./rules.js?v=28";
import {
  getState,
  getUndoStack,
  subscribe,
  undoLastAction,
  clearLog,
  startNewDungeon,
  exportState,
  importState
} from "./state.js?v=28";
import {
  drawTokens,
  spendHandToken,
  changeThreat,
  changeConquest,
  changeHeroConquest,
  adjustPool,
  adjustDiscard,
  toggleEyes,
  reopenEyes,
  toggleGenius,
  toggleEternalPower,
  claimEternalPowerStartBonus,
  prepareNewDungeon,
  collectIncome,
  rollExcessDie,
  applyExcessConversion,
  resolveSpawn,
  resolvePowerOrCharm,
  playEvent,
  triggerReaction,
  setPhase,
  prevPhase,
  nextPhase,
  selectMonsterType
} from "./actions.js?v=28";
import { initCampaignUI, renderCampaignUI } from "./campaign-ui.js?v=28";

let activeMode = "dungeon";

export function setAppMode(mode) {
  activeMode = mode === "campaign" ? "campaign" : "dungeon";
  const dungeonView = document.getElementById("dungeon-view");
  const campaignView = document.getElementById("campaign-view");
  const dungeonBtn = document.getElementById("mode-dungeon-btn");
  const campaignBtn = document.getElementById("mode-campaign-btn");

  const isCampaign = activeMode === "campaign";
  if (dungeonView) dungeonView.classList.toggle("is-hidden", isCampaign);
  if (campaignView) campaignView.classList.toggle("is-hidden", !isCampaign);

  if (dungeonBtn) {
    dungeonBtn.classList.toggle("active", !isCampaign);
    dungeonBtn.setAttribute("aria-selected", String(!isCampaign));
  }
  if (campaignBtn) {
    campaignBtn.classList.toggle("active", isCampaign);
    campaignBtn.setAttribute("aria-selected", String(isCampaign));
  }

  if (isCampaign) {
    renderCampaignUI();
  }
}

function renderPhaseBody(state) {
  const container = document.getElementById("phase-content");

  if (state.phase === 1) {
    container.innerHTML =
      '<div class="phase-header"><h2>Fase 1: Manutenzione e Inizio Turno</h2><span class="badge badge-warn">Manuale</span></div>' +
      '<div class="rule-box"><strong>Controlli preliminari prima della Rendita:</strong><ul>' +
      '<li><strong>Ripristino:</strong> Rinfresca carte Potere, abilità o effetti esauriti nel turno precedente.</li>' +
      '<li><strong>Stati Alterati sui Mostri:</strong> Risolvi danni continui o condizioni (<em>Bruciare, Veleno, Stordimento, Ragnatela</em>).</li>' +
      '<li><strong>Carte "Inizio Turno":</strong> Risolvi eventuali effetti attivi all\'inizio del turno del Signore Supremo.</li>' +
      '</ul></div>';
    return;
  }

  if (state.phase === 2) {
    const tokensGain = state.evilGenius ? 3 : 2;
    const threatIncome = getThreatIncome(state);
    const incomeNotes = [];
    if (state.evilGenius) incomeNotes.push("Genio del Male attivo");
    if (state.eternalPower) incomeNotes.push("Potere Eterno attivo: +1 Minaccia");
    const noteText = incomeNotes.length ? " (" + incomeNotes.join("; ") + ")" : "";
    container.innerHTML =
      '<div class="phase-header"><h2>Fase 2: Rendita (Income)</h2><span class="badge ' +
      (state.incomeCollectedThisTurn ? "badge-yes" : "badge-warn") + '">' +
      (state.incomeCollectedThisTurn ? "Incassata" : "Da Incassare") + '</span></div>' +
      '<div class="rule-box"><p>Il Signore Supremo guadagna automaticamente <strong>+' + threatIncome + ' Minaccia</strong> e <strong>+' + tokensGain + ' Segnalini Carta</strong>' +
      noteText + '.</p><ul>' +
      '<li>Se la Riserva Generale raggiunge 0, il Signore Supremo guadagna subito <strong>+3 Punti Conquista</strong> e rimescola gli scarti nella riserva.</li>' +
      '</ul></div><div class="action-row"><button class="success" data-action="collect-income" ' +
      (state.incomeCollectedThisTurn ? "disabled" : "") + '>' +
      (state.incomeCollectedThisTurn ? "✓ Rendita già incassata questo turno" : "Incassa +" + threatIncome + " Minaccia e +" + tokensGain + " Segnalini") +
      '</button></div>';
    return;
  }

  if (state.phase === 3) {
    const excess = Math.max(0, state.hand - HAND_CONVERSION_LIMIT);
    const pending = state.pendingExcessConversion;
    const rollInfo = state.lastConversionRoll
      ? '<div class="rule-box warn"><strong>Ultimo tiro 1d6:</strong> Uscito <strong>' + state.lastConversionRoll.roll +
        '</strong> &rarr; Mazzo <strong>' + state.lastConversionRoll.deck + '</strong> (+' + state.lastConversionRoll.cardCost + ' Minaccia).</div>'
      : "";

    let actionHtml = "";
    if (excess > 0 && pending) {
      actionHtml =
        '<div class="rule-box warn"><strong>Tiro 1d6:</strong> Uscito <strong>' + pending.roll +
        '</strong> &rarr; Mazzo <strong>' + pending.deck + '</strong>. Rivela la prima carta del mazzo e inserisci il costo:</div>' +
        '<div class="action-row"><label for="excess-card-cost" style="font-size:0.85rem;">Costo carta rivelata:</label>' +
        '<input type="number" id="excess-card-cost" class="inline-input" value="2" min="0" max="20">' +
        '<button class="success" data-action="apply-excess-cost">✓ Applica +Minaccia &amp; Scarta 1 Segnalino</button></div>';
    } else if (excess > 0) {
      actionHtml =
        '<div class="action-row">' +
        '<button class="warning" data-action="roll-excess-die">🎲 Tira 1d6 (Estrai Mazzo)</button></div>';
    } else {
      actionHtml =
        '<p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 10px;">Hai <strong>' + state.hand + '</strong> segnalini in mano (&le; 8). Puoi procedere alla Fase 4.</p>';
    }

    container.innerHTML =
      '<div class="phase-header"><h2>Fase 3: Conversione Mano in Eccesso (&gt; 8)</h2><span class="badge ' +
      (excess > 0 ? "badge-warn" : "badge-no") + '">' +
      (excess > 0 ? "Eccesso: " + excess + " segnalini" : "Nessun Eccesso") + '</span></div>' +
      '<div class="rule-box"><p>Se i Segnalini in Mano sono <strong>più di 8</strong>, scarta l\'eccedenza fino a tornare a 8 (<em>non scartare mai l\'ultimo segnalino rimasto in mano</em>).</p><ul>' +
      '<li><strong>1</strong> = Mazzo Potere | <strong>2</strong> = Mazzo Trappola | <strong>3–4</strong> = Mazzo Evocazione | <strong>5–6</strong> = Mazzo Evento</li>' +
      '<li>Rivela la prima carta del mazzo estratto, guadagna <strong>Minaccia = Costo della carta</strong> e scarta carta e segnalino.</li>' +
      '</ul></div>' + actionHtml + rollInfo;
    return;
  }

  if (state.phase === 4) {
    const canTrigger = state.threat >= EVENT_CHECK_THREAT && state.hand >= 1;
    container.innerHTML =
      '<div class="phase-header"><h2>Fase 4: Verifica Evento Inizio Turno</h2><span class="badge ' +
      (canTrigger ? "badge-yes" : "badge-danger") + '">' + (canTrigger ? "Innesco Attivo" : "Non Attivabile") + '</span></div>' +
      '<div class="rule-box"><p><strong>Condizione:</strong> Minaccia &ge; ' + EVENT_CHECK_THREAT + ' e almeno 1 Segnalino Carta in mano.</p><ul>' +
      '<li>Se soddisfatta, pesca 1 carta dal mazzo <strong>EVENTO</strong>.</li>' +
      '<li>Se è valida e pagabile con la Minaccia attuale, inserisci il suo costo in Minaccia, pagalo, scarta 1 Segnalino Carta e risolvila subito; altrimenti rimescolala nel mazzo senza scartare Segnalini.</li>' +
      '</ul></div><div class="action-row"><label for="event-cost-input" style="font-size:0.85rem;">Costo carta Evento (Minaccia):</label>' +
      '<input type="number" id="event-cost-input" class="inline-input" value="2" min="0" max="30">' +
      '<button data-action="spend-event" ' +
      (canTrigger ? "" : "disabled") + '>Gioca Evento (−1 Segn.)</button>' +
      (canTrigger ? '' : '<span style="font-size:0.82rem; color: var(--accent-red);">Servono almeno ' + EVENT_CHECK_THREAT + ' Minaccia e 1 Segnalino.</span>') +
      '</div>';
    return;
  }

  if (state.phase === 5) {
    const powerReady = (state.threat >= 16 && state.hand >= 1) || (state.threat >= 10 && state.hand >= 4);
    const charmReady = (state.threat >= 8 && state.hand >= 1) || (state.threat >= 2 && state.hand >= 4);
    container.innerHTML =
      '<div class="phase-header"><h2>Fase 5: Potere &amp; Seduzione Oscura</h2></div>' +
      '<div class="phase-sections">' +
        '<div class="rule-box">' +
          '<div class="phase-section-header"><strong>Carta Potere</strong><span class="badge ' +
          (powerReady ? "badge-yes" : "badge-no") + '">' + (powerReady ? "Pronto" : "Sotto Soglia") + '</span></div>' +
          '<p>Se il limite campagna non è raggiunto (Rame 1 / Argento 2 / Oro 3) e (Minaccia &ge; 16 + &ge; 1 Segn.) OPPURE (Minaccia &ge; 10 + &ge; 4 Segn.) &rarr; Pesca dal mazzo <strong>POTERE</strong>.</p>' +
          '<div class="action-row"><label for="power-cost-input" style="font-size:0.85rem;">Costo carta Potere (Minaccia):</label>' +
          '<input type="number" id="power-cost-input" class="inline-input" value="3" min="0" max="20">' +
          '<button class="success" data-action="resolve-power" ' + (powerReady ? "" : "disabled") + '>Gioca Potere (−1 Segn.)</button></div>' +
        '</div>' +
        '<div class="rule-box">' +
          '<div class="phase-section-header"><strong>Seduzione Oscura (Dark Charm)</strong><span class="badge ' +
          (charmReady ? "badge-yes" : "badge-no") + '">' + (charmReady ? "Pronto" : "Sotto Soglia") + '</span></div>' +
          '<p>Se almeno un Eroe ha <strong>PF &lt; 50%</strong> e (Minaccia &ge; 8 + &ge; 1 Segn.) OPPURE (Minaccia &ge; 2 + &ge; 4 Segn.) &rarr; Pesca per attivare <em>Seduzione Oscura</em> sull\'Eroe ferito.</p>' +
          '<div class="action-row"><label for="charm-cost-input" style="font-size:0.85rem;">Costo carta Seduzione (Minaccia):</label>' +
          '<input type="number" id="charm-cost-input" class="inline-input" value="3" min="0" max="20">' +
          '<button class="success" data-action="resolve-charm" ' + (charmReady ? "" : "disabled") + '>Gioca Seduzione Oscura (−1 Segn.)</button></div>' +
        '</div>' +
      '</div>';
    return;
  }

  if (state.phase === 6) {
    if (!state.eyesOpen) {
      const canReopen = state.threat >= REOPEN_EYES_COST;
      container.innerHTML =
        '<div class="phase-header"><h2>Fase 6: Verifica Evocazione (Spawn Check)</h2><span class="badge badge-warn">Occhi Chiusi</span></div>' +
        '<div class="rule-box danger">' +
        '<p><strong>Occhi CHIUSI:</strong> il Signore Supremo <strong>non può evocare</strong>.</p><ul>' +
        '<li>Per tornare a evocare deve prima <strong>riaprire gli Occhi</strong> pagando <strong>' + REOPEN_EYES_COST + ' Minaccia</strong>.</li>' +
        '<li>Minaccia attuale: <strong>' + state.threat + '</strong>.</li>' +
        '</ul></div><div class="action-row">' +
        '<button class="warning" data-action="reopen-eyes" ' + (canReopen ? "" : "disabled") + '>Riapri Occhi (−' + REOPEN_EYES_COST + ' Minaccia)</button>' +
        (canReopen ? "" : '<span style="font-size:0.82rem; color: var(--text-muted);">Servono almeno ' + REOPEN_EYES_COST + ' Minaccia.</span>') +
        '</div>';
      return;
    }

    const triggered = state.threat >= 20 || (state.threat >= 13 && state.hand >= 4);
    container.innerHTML =
      '<div class="phase-header"><h2>Fase 6: Verifica Evocazione (Spawn Check)</h2><span class="badge ' +
      (triggered ? "badge-yes" : "badge-no") + '">' + (triggered ? "Verifica Richiesta" : "Nessuno Spawn") + '</span></div>' +
      '<div class="rule-box">' +
      '<p><strong>Condizioni di Innesco (almeno una):</strong> Occhi APERTI <strong>OPPURE</strong> Minaccia &ge; 20 <strong>OPPURE</strong> (Minaccia &ge; 13 e &ge; 4 Segnalini).</p><ul>' +
      '<li><strong>Stato Occhi Attuale:</strong> APERTI (puoi evocare)</li>' +
      '<li><strong>Priorità Posizionamento:</strong> 1. Attacco Immediato &rarr; 2. Pressione sull\'Eroe più debole &rarr; 3. Blocco Rune/Passaggi.</li>' +
      '</ul></div><div class="action-row"><label for="spawn-cost-input" style="font-size:0.85rem;">Costo carta Evocazione:</label>' +
      '<input type="number" id="spawn-cost-input" class="inline-input" value="4" min="0" max="30">' +
      '<button class="success" data-action="resolve-spawn">Risolvi Evocazione &amp; Chiudi Occhi</button></div>';
    return;
  }

  if (state.phase === 7) {
    const tactics = TACTICS[state.selectedMonsterType] || TACTICS.brute;
    const canXRule = state.threat >= 2 && state.hand >= 1;
    const tabsHtml = MONSTER_TABS.map((tab) =>
      '<button class="monster-btn ' + (state.selectedMonsterType === tab.id ? "active" : "") +
      '" data-monster="' + tab.id + '">' + tab.label + '</button>'
    ).join("");

    container.innerHTML =
      '<div class="phase-header"><h2>Fase 7: Attivazione &amp; Tattica Mostri</h2><span class="badge badge-warn">Capo &gt; Mastro &gt; Normale</span></div>' +
      '<div class="monster-tabs">' + tabsHtml + '</div>' +
      '<div class="rule-box"><strong>' + tactics.title + '</strong><ul>' +
      tactics.steps.map((s) => "<li>" + s + "</li>").join("") +
      '</ul></div><div class="rule-box danger"><strong>Regola Risultato "X" / Eroe &lt; 50% PF:</strong> ' +
      'Se un mostro attacca un Eroe con <strong>PF &lt; 50%</strong> oppure ottiene <strong>"X"</strong> sui dadi (e hai Minaccia &ge; 2 + &ge; 1 Segnalino), pesca 1 carta <strong>EVENTO COMBATTIMENTO</strong>.' +
      '<div class="action-row" style="margin-top: 8px;"><button class="danger" data-action="spend-combat-event" ' +
      (!canXRule ? "disabled" : "") + '>Pesca/Gioca Evento Combattimento (-1 Segn.)</button></div></div>';
  }
}

function renderLogs(state) {
  const logEl = document.getElementById("action-log");
  logEl.replaceChildren();
  if (state.logs.length === 0) {
    const empty = document.createElement("div");
    empty.style.color = "var(--text-muted)";
    empty.textContent = "Nessuna azione registrata.";
    logEl.appendChild(empty);
    return;
  }

  state.logs.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "log-entry";
    row.textContent = entry;
    logEl.appendChild(row);
  });
}

export function render() {
  const state = getState();
  const undoStack = getUndoStack();

  document.getElementById("turn-display").textContent = state.turn;
  document.getElementById("threat-val").textContent = state.threat;
  document.getElementById("hand-val").textContent = state.hand;
  document.getElementById("reserve-val").textContent = state.reserve;
  document.getElementById("discard-val").textContent = state.discard;
  document.getElementById("conquest-counter").textContent = state.conquest;
  document.getElementById("conquest-val").textContent = state.conquest;
  document.getElementById("hero-conquest-counter").textContent = state.heroConquest;
  document.getElementById("hero-conquest-val").textContent = state.heroConquest;
  document.getElementById("phase-num-label").textContent = state.phase;
  document.getElementById("threat-income-sub").textContent = "Rendita: +" + getThreatIncome(state) + " / turno";

  const undoBtn = document.getElementById("undo-btn");
  document.getElementById("undo-count").textContent = undoStack.length;
  undoBtn.disabled = undoStack.length === 0;
  undoBtn.title = undoStack.length > 0
    ? "Annulla: " + undoStack[undoStack.length - 1].label + " (Ctrl+Z)"
    : "Nessuna mossa da annullare";

  const total = state.hand + state.reserve + state.discard;
  document.getElementById("total-tokens").textContent = total;
  const poolMsg = document.getElementById("pool-msg");
  if (total === TOTAL_TOKEN_POOL) {
    poolMsg.textContent = "Pool OK (49)";
    poolMsg.className = "";
    poolMsg.style.color = "#7ee787";
  } else {
    poolMsg.textContent = "Attenzione: Totale " + total + " (atteso 49)";
    poolMsg.className = "pool-warning";
    poolMsg.style.color = "";
  }

  const eyesBtn = document.getElementById("eyes-btn");
  if (state.eyesOpen) {
    eyesBtn.className = "toggle-btn eyes-open";
    eyesBtn.innerHTML = '<strong>OCCHI: APERTI</strong><span style="font-size:0.74rem;">Puoi evocare</span>';
  } else {
    eyesBtn.className = "toggle-btn eyes-closed";
    eyesBtn.innerHTML = '<strong>OCCHI: CHIUSI</strong><span style="font-size:0.74rem;">Non puoi evocare · Riapri con ' + REOPEN_EYES_COST + ' Minaccia</span>';
  }

  const geniusBtn = document.getElementById("genius-btn");
  if (state.evilGenius) {
    geniusBtn.className = "toggle-btn genius-on";
    geniusBtn.innerHTML = '<strong>GENIO DEL MALE: ON</strong><span style="font-size:0.74rem;">Rendita: +3 Segnalini</span>';
  } else {
    geniusBtn.className = "toggle-btn";
    geniusBtn.innerHTML = '<strong>GENIO DEL MALE: OFF</strong><span style="font-size:0.74rem;">Rendita: +2 Segnalini</span>';
  }

  const eternalBtn = document.getElementById("eternal-power-btn");
  if (state.eternalPower) {
    eternalBtn.className = "toggle-btn eternal-wide eternal-power-on";
    eternalBtn.innerHTML = '<strong>POTERE ETERNO: ON</strong><span style="font-size:0.74rem;">Re Stregone: +1 Minaccia/turno</span>';
  } else {
    eternalBtn.className = "toggle-btn eternal-wide";
    eternalBtn.innerHTML = '<strong>POTERE ETERNO: OFF</strong><span style="font-size:0.74rem;">Re Stregone: bonus +10 e +1 Minaccia/turno</span>';
  }

  const eternalActions = document.getElementById("eternal-power-actions");
  if (!state.eternalPower) {
    eternalActions.className = "eternal-power-actions is-hidden";
    eternalActions.innerHTML = "";
  } else if (!state.eternalPowerStartBonusClaimed) {
    eternalActions.className = "eternal-power-actions";
    eternalActions.innerHTML =
      '<div class="ep-note">Bonus iniziale del sotterraneo disponibile una sola volta.</div>' +
      '<div class="ep-buttons"><button class="success" data-eternal-action="claim">Riscuoti bonus +10 Minaccia</button></div>';
  } else {
    eternalActions.className = "eternal-power-actions";
    eternalActions.innerHTML =
      '<div class="ep-note">Bonus iniziale già riscosso per questo sotterraneo. Disattivare il Potere Eterno non lo rimuove.</div>' +
      '<div class="ep-buttons"><button disabled>✓ Bonus iniziale riscosso (+10)</button>' +
      '<button data-eternal-action="new-dungeon">Ripristina bonus iniziale</button></div>';
  }

  Object.values(REACTIONS).forEach((reaction) => {
    const btn = document.getElementById(reaction.buttonId);
    if (btn) {
      btn.disabled = !(state.threat >= reaction.minThreat && state.hand >= reaction.minHand);
    }
  });

  const navEl = document.getElementById("phase-nav");
  navEl.innerHTML = PHASE_NAMES.map((name, idx) => {
    const pNum = idx + 1;
    const cls = pNum === state.phase ? "active" : (pNum < state.phase ? "completed" : "");
    return '<div class="phase-tab ' + cls + '" data-phase="' + pNum + '">' + name + "</div>";
  }).join("");

  document.getElementById("prev-phase-btn").disabled = state.phase === 1;
  const nextBtn = document.getElementById("next-phase-btn");
  if (state.phase === 7) {
    nextBtn.textContent = "Concludi Turno →";
    nextBtn.className = "success";
  } else {
    nextBtn.textContent = "Fase Successiva →";
    nextBtn.className = "primary";
  }

  renderPhaseBody(state);
  renderLogs(state);
  renderCampaignUI();
}

function bindEvents() {
  document.getElementById("mode-dungeon-btn").addEventListener("click", () => setAppMode("dungeon"));
  document.getElementById("mode-campaign-btn").addEventListener("click", () => setAppMode("campaign"));
  document.getElementById("undo-btn").addEventListener("click", undoLastAction);
  document.getElementById("export-btn").addEventListener("click", exportState);
  document.getElementById("import-btn").addEventListener("click", () => {
    document.getElementById("import-file").click();
  });
  document.getElementById("import-file").addEventListener("change", importState);
  document.getElementById("new-dungeon-btn").addEventListener("click", () => {
    if (!confirm("Avviare un nuovo dungeon? Le risorse e le fasi del sotterraneo torneranno ai valori iniziali. La mappa della campagna non verrà modificata.")) return;
    startNewDungeon();
  });

  document.getElementById("threat-dec-btn").addEventListener("click", () => changeThreat(-1));
  document.getElementById("threat-inc-btn").addEventListener("click", () => changeThreat(1));
  document.getElementById("hand-dec-btn").addEventListener("click", () => spendHandToken());
  document.getElementById("hand-inc-btn").addEventListener("click", () => drawTokens(1));
  document.getElementById("reserve-dec-btn").addEventListener("click", () => adjustPool(-1));
  document.getElementById("reserve-inc-btn").addEventListener("click", () => adjustPool(1));
  document.getElementById("discard-dec-btn").addEventListener("click", () => adjustDiscard(-1));
  document.getElementById("discard-inc-btn").addEventListener("click", () => adjustDiscard(1));
  document.getElementById("conquest-dec-btn").addEventListener("click", () => changeConquest(-1));
  document.getElementById("conquest-inc-btn").addEventListener("click", () => changeConquest(1));
  document.getElementById("hero-conquest-dec-btn").addEventListener("click", () => changeHeroConquest(-1));
  document.getElementById("hero-conquest-inc-btn").addEventListener("click", () => changeHeroConquest(1));

  document.getElementById("eyes-btn").addEventListener("click", () => {
    const result = toggleEyes();
    if (result && !result.ok && result.error) alert(result.error);
  });
  document.getElementById("genius-btn").addEventListener("click", toggleGenius);
  document.getElementById("eternal-power-btn").addEventListener("click", toggleEternalPower);
  document.getElementById("eternal-power-actions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-eternal-action]");
    if (!btn) return;
    if (btn.dataset.eternalAction === "claim") {
      const result = claimEternalPowerStartBonus();
      if (!result.ok && result.error) alert(result.error);
    } else if (btn.dataset.eternalAction === "new-dungeon") {
      prepareNewDungeon();
    }
  });
  document.getElementById("clear-log-btn").addEventListener("click", clearLog);

  document.getElementById("prev-phase-btn").addEventListener("click", prevPhase);
  document.getElementById("next-phase-btn").addEventListener("click", nextPhase);

  document.getElementById("phase-nav").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-phase]");
    if (!tab) return;
    setPhase(parseInt(tab.dataset.phase, 10));
  });

  document.getElementById("phase-content").addEventListener("click", (e) => {
    const monsterBtn = e.target.closest("[data-monster]");
    if (monsterBtn) {
      selectMonsterType(monsterBtn.dataset.monster);
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;

    const action = actionBtn.dataset.action;
    if (action === "collect-income") {
      collectIncome();
    } else if (action === "roll-excess-die") {
      rollExcessDie();
    } else if (action === "apply-excess-cost") {
      const input = document.getElementById("excess-card-cost");
      applyExcessConversion(input ? input.value : "0");
    } else if (action === "spend-event") {
      const input = document.getElementById("event-cost-input");
      const result = playEvent(input ? input.value : "0");
      if (!result.ok && result.error) alert(result.error);
    } else if (action === "resolve-spawn") {
      const input = document.getElementById("spawn-cost-input");
      const result = resolveSpawn(input ? input.value : "0");
      if (!result.ok && result.error) alert(result.error);
    } else if (action === "reopen-eyes") {
      const result = reopenEyes();
      if (!result.ok && result.error) alert(result.error);
    } else if (action === "resolve-power" || action === "resolve-charm") {
      const inputId = action === "resolve-power" ? "power-cost-input" : "charm-cost-input";
      const input = document.getElementById(inputId);
      const type = action === "resolve-power" ? "power" : "charm";
      const result = resolvePowerOrCharm(type, input ? input.value : "0");
      if (!result.ok && result.error) alert(result.error);
    } else if (action === "spend-combat-event") {
      spendHandToken("Evento Combattimento (Regola X / <50% PF)");
    }
  });

  Object.entries(REACTIONS).forEach(([type, reaction]) => {
    const btn = document.getElementById(reaction.buttonId);
    if (btn) {
      btn.addEventListener("click", () => {
        const input = document.getElementById(reaction.inputId);
        const result = triggerReaction(type, input ? input.value : "0");
        if (!result.ok && result.error) alert(result.error);
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undoLastAction();
    }
  });
}

function init() {
  subscribe(render);
  bindEvents();
  initCampaignUI();
  setAppMode("dungeon");
  render();
  if (typeof window !== "undefined") {
    window.__DESCENT_RTL_READY__ = true;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
