# Descent: The Road to Legend — Automated Overlord Assistant

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Live App](https://img.shields.io/badge/Launch_App-GitHub_Pages-2ea44f?style=flat&logo=github)](https://elfosardo.github.io/descent-rtl-overlord/)
[![Repository](https://img.shields.io/badge/GitHub-elfosardo%2Fdescent--rtl--overlord-181717?style=flat&logo=github)](https://github.com/elfosardo/descent-rtl-overlord)

**[Launch the Live Web App](https://elfosardo.github.io/descent-rtl-overlord/)** — Ready to use on tablets, smartphones, and desktop browsers at the game table.

---

A lightweight, single-file web application designed to streamline and automate the **Overlord's turn** during solo or cooperative campaigns of *Descent: Journeys in the Dark (1st Edition)* using *The Road to Legend* expansion[cite: 6, 9].

No installation or backend is required—all board state is automatically persisted in your browser's `localStorage`.

---

## Features

- **Dungeon Resource & Token Tracker:**
  - Real-time counters for **Threat**, **Card Tokens in Hand**, **General Reserve**, **Discarded Tokens** (automatically enforcing the 49-token pool: $\text{Hand} + \text{Reserve} + \text{Discard} = 49$)[cite: 6, 7], and **Overlord Conquest Points**.
  - Automatic **+3 Overlord Conquest Points** alert and reserve regeneration prompt when the General Reserve empties[cite: 4, 6].
  - **Eyes of the Overlord (`OPEN` / `CLOSED`)** toggle that automatically applies the **+15 Threat** surcharge to Spawn checks when closed[cite: 4, 21].
  - **Evil Genius** toggle (`+3` Card Tokens per turn instead of `+2`)[cite: 4].
- **Guided 7-Phase Overlord Turn Engine:**
  1. **Maintenance:** Reminder for refreshing cards, lingering monster conditions, and start-of-turn triggers[cite: 4].
  2. **Income:** One-click collection of `+4 Threat` and `+2` (or `+3`) Card Tokens[cite: 4].
  3. **Hand Excess Conversion (`> 8` Tokens):** Built-in `1d6` roller mapping excess tokens to the corresponding Overlord deck (*Power*, *Trap*, *Spawn*, *Event*) while protecting the last token in hand[cite: 4, 7].
  4. **Event Check:** Threshold verification for drawing and resolving Overlord Event cards[cite: 7].
  5. **Spawn Check:** Evaluates Open Eyes / Threat thresholds, applies the `+15 Threat` closed-eyes penalty, deducts costs, and flips Eyes to `CLOSED` upon spawning[cite: 4, 21].
  6. **Power & Dark Charm (*Seduzione Oscura*) Check:** Evaluates Power card thresholds and checks for wounded heroes (`< 50% HP`) to trigger *Dark Charm*[cite: 4].
  7. **Monster Activation & Tactical Matrix:** Quick selector for **Brutes**, **Mages**, **Hunters/Flyers**, and **Giants/Guardians** with target priority, split-movement (*Move-Attack-Move*) logic, Combat Event checks (`< 50% HP`)[cite: 4], and the **"X" Roll Rule**[cite: 4].
- **Hero Turn Reaction Panel:** Instant eligibility checks and token deduction for Traps (*Door/Chest/Search*, *Movement `< 50% HP`*) and Combat Events (*Attacking the Leader*)[cite: 4].
- **Undo History & Local Auto-Save:** Up to 30 undo steps (`Ctrl+Z` / `Cmd+Z` or header button) and automatic `localStorage` persistence so you never lose your board state mid-dungeon.

---

## Quick Start

### Use Online (Recommended)
Open **[https://elfosardo.github.io/descent-rtl-overlord/](https://elfosardo.github.io/descent-rtl-overlord/)** directly on your phone, tablet, or laptop.

### Run Locally
1. Clone the repository or download `index.html`:
   ```bash
   git clone [https://github.com/elfosardo/descent-rtl-overlord.git](https://github.com/elfosardo/descent-rtl-overlord.git)
