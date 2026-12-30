---
title: DoomRay PPO
order: 3
year: 2026
cats: [ai, games]
tagline: "A PPO-trained agent that plays ViZDoom from 64 ray sensors: hunting keycards, opening doors and finding the exit."
role: Co-developer
credits: Built with Ananth VJ, Darshan J and Bhuvanesh MS
status: Competition entry, Yugaantar DevForge Track 1
stack: ["Python", "PyTorch", "ViZDoom", "Gymnasium-style env", "uv", "Git LFS"]
skills: ["Reinforcement learning", "PPO", "Neural network design", "Curriculum training", "Experiment evaluation", "Performance profiling"]
links:
  repo: https://github.com/dangerouslyconfident/doomray-ppo
tone: "radial-gradient(circle at 62% 38%, #2fd9b4, #010807 72%)"
# One uncut run of the 25.9M-step model on a generated level (gauntlet, level 5, seed 500004). play.png is the clip's first frame
cover:
  src: ../../assets/projects/doomray/play.png
  video: doomray/play.mp4
  alt: The agent picks up a red keycard, unlocks a door, grabs the blue keycard behind it, unlocks the next door and takes on two monsters, all on its own
thumb:
  src: ../../assets/projects/doomray/fight.png
gallery:
  - src: ../../assets/projects/doomray/rays.png
    caption: "The same moment twice: the game, and the 64 rays the agent sees instead"
  - src: ../../assets/projects/doomray/red-key.png
    caption: The red keycard, with a chaingun next to it
  - src: ../../assets/projects/doomray/blue-key.png
    caption: The blue keycard, behind the first locked door
---

## Overview

DoomRay is an autonomous player for ViZDoom, built for Yugaantar DevForge Track 1. The repository holds a trained PyTorch policy, the PPO system that produced it and the tools to test it on maps it has never seen.

The agent never sees the screen. It gets 64 distance rays, the entities in view and the player's vitals, and answers by pressing nine buttons. From that alone it learned to explore, fight, find keycards, come back to locked doors and reach the exit.

## Key features

- **Ray-based perception**: 64 rays describe the surroundings, read with a circular convolution so the first and last rays count as neighbours.
- **Entity awareness**: An attention layer summarises every entity in view, alongside the player's vitals.
- **Recurrent memory**: A 256-unit GRU carries memory from one decision to the next.
- **Separate action heads**: Six heads turn the shared features into nine buttons for moving, turning, firing, switching weapons and using doors.
- **Fast on a CPU**: About 4 ms per decision in the local validator, with no GPU needed to play.
- **Like-for-like testing**: Models are compared on the same unseen maps with the same seeds, and the raw results are in the repository.

## Training

A generator builds multi-room levels with doors, up to three locks and up to eleven monsters, across eight difficulty levels. Every level can be finished by design, and the difficulty rises once the agent exits more than 70% of games at its current level.

The released policy was trained on 25.9 million decisions in about 5.6 hours, on a laptop RTX 4070. During training, rewards include progress along the shortest route to the next key or exit, and the critic sees extra game state. The released policy gets neither, only the official observations.

## Results

Both models played the same held-out maps with the same seeds. The original model is the much smaller network the current release replaced.

| Exits reached | Original | Current |
| --- | --- | --- |
| Original validation maps | 25 / 40 | 40 / 40 |
| Generated: exploration | 1 / 32 | 31 / 32 |
| Generated: keycards | 0 / 32 | 28 / 32 |
| Generated: combat | 8 / 32 | 23 / 32 |
| Generated: gauntlet | 0 / 32 | 23 / 32 |
| Full Freedoom levels | 0 / 16 | 0 / 16 |

On a larger set of 256 generated maps, the current model reached the exit on 211. The clip at the top of this page is one uncut run on a generated map.

These are local measurements, not the competition's official score. The generated maps use the same generator as training, so they show how well the agent handles new layouts, not new styles of map. Full Freedoom levels and most of the hardest fights are still unsolved.
