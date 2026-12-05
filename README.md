# Descent: The Road to Legend — Automated Overlord Assistant

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A lightweight, single-file web application designed to streamline and automate the **Overlord's turn** during solo or cooperative campaigns of *Descent: Journeys in the Dark (1st Edition)* using *The Road to Legend* expansion.

Built for tablets, smartphones, and desktop browsers at the game table—no installation or internet connection required once loaded.

---

## Features

- **Dungeon Resource & Token Tracker:**
  - Real-time counters for **Threat**, **Card Tokens in Hand**, **General Reserve**, **Discarded Tokens** (automatically enforcing the 49-token pool: $\text{Hand} + \text{Reserve} + \text{Discard} = 49$), and **Overlord Conquest Points**.
  - Automatic **+3 Overlord Conquest Points** alert and reserve regeneration prompt when the General Reserve empties.
  - **Eyes of the Overlord (`OPEN` / `CLOSED`)** toggle that automatically applies the **+15 Threat** surcharge to Spawn checks when closed.
  - **Evil Genius** toggle (`+3` Card Tokens per turn instead of `+2`).
- **Guided 7-Phase Overlord Turn Engine:**
  1. **Maintenance:** Reminder for refreshing cards, lingering monster conditions, and start-of-turn triggers.
  2. **Income:** One-click collection of `+4 Threat` and `+2` (or `+3`) Card Tokens.
  3. **Hand Excess Conversion (`> 8` Tokens):** Built-in `1d6` roller mapping excess tokens to the corresponding Overlord deck (*Power*, *Trap*, *Spawn*, *Event*) while protecting the last token in hand.
  4. **Event Check:** Threshold verification for drawing and resolving Overlord Event cards.
  5. **Spawn Check:** Evaluates Open Eyes / Threat thresholds, applies the `+15 Threat` closed-eyes penalty, deducts costs, and flips Eyes to `CLOSED` upon spawning.
  6. **Power & Dark Charm (*Seduzione Oscura*) Check:** Evaluates Power card thresholds and checks for wounded heroes (`< 50% HP`) to trigger *Dark Charm*.
  7. **Monster Activation & Tactical Matrix:** Quick selector for **Brutes**, **Mages**, **Hunters/Flyers**, and **Giants/Guardians** with target priority, split-movement (*Move-Attack-Move*) logic, Combat Event checks (`< 50% HP`), and the **"X" Roll Rule**.
- **Hero Turn Reaction Panel:** Instant eligibility checks and token deduction for Traps (*Door/Chest/Search*, *Movement `< 50% HP`*) and Combat Events (*Attacking the Leader*).
- **Undo History & Local Auto-Save:** Up to 30 undo steps (`Ctrl+Z` / `Cmd+Z` or header button) and automatic `localStorage` persistence so you never lose your board state mid-dungeon.

---

## Quick Start & Hosting

### Run Locally
1. Download `index.html`.
2. Double-click it (or open it in Chrome, Safari, or Firefox) on any PC, tablet, or smartphone.

### Host Free via GitHub Pages
1. Fork or push this repository (`index.html`, `README.md`, `LICENSE`) to your GitHub account.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`, select **`main`** and **`/ (root)`**, and click **Save**.
4. Open your live URL (`https://<your-username>.github.io/<repo-name>/`) on any device at the table.

---

## Credits & Legal Disclaimer

- **Unofficial Automated Overlord Rules:** Based on the *Descent: The Road to Legend — Automated Overlord v0.22* solo/co-op variant created by **vonpaul** (BoardGameGeek)[cite: 18], expanded with structured monster tactical behavior matrices[cite: 1].
- **Intellectual Property Disclaimer:** *Descent: Journeys in the Dark* and *The Road to Legend* are trademarks and copyright © **Fantasy Flight Publishing, Inc.** All rights reserved[cite: 7, 11]. This is an unofficial, non-commercial fan-made companion tool and does not include or reproduce copyrighted game components, card text, or artwork[cite: 5, 14].

## License

The source code of this web application is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
