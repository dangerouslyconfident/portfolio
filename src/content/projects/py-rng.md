---
title: py-rng
order: 8
year: 2024
cats: [games]
tagline: Text-based fan game of Sol's RNG, written entirely in Python.
role: Game design & development
stack: ["Python"]
skills: ["Game design", "Probability systems", "State management", "Save / load persistence", "CLI interface design"]
links:
  repo: https://github.com/dangerouslyconfident/py-rng
tone: "linear-gradient(120deg, #4f8f80, #020b09)"
cover:
  src: ../../assets/projects/py-rng/mainmenu.png
  alt: "py-rng's main menu in the terminal, with an ASCII-art title above the list of actions"
  position: 50% 0%
gallery:
  - src: ../../assets/projects/py-rng/roll.png
    caption: "A roll, with the weather changing mid-run"
    position: 50% 0%
  - src: ../../assets/projects/py-rng/inventory.png
    caption: "The inventory, with a count for every rarity"
    position: 50% 0%
  - src: ../../assets/projects/py-rng/inv3.png
    caption: "Rarer tiers further down the inventory"
    position: 50% 0%
---

## Overview

py-rng is a text-based fan game inspired by the Roblox game Sol's RNG, written entirely in Python and played in the terminal.

Players roll for auras of varying rarity, build up a collection and use what they find to craft and brew, with progress saved between sessions.

## Key features

- **Interactive main menu**: A fully navigable terminal menu tying the game's systems together.
- **Roll mode**: Weighted aura rolls with changing weather affecting the run.
- **Aura inventory**: A large collection of auras to discover and track.
- **Crafting**: Combine what you have rolled into new items.
- **Potion storage**: A dedicated menu for storing and managing potions.
- **Save system**: Persistent saves so a collection carries over between sessions.
