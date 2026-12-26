---
title: DoomRay PPO
order: 2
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

DoomRay is an autonomous player for ViZDoom, built for Yugaantar DevForge Track 1. It ships with a trained PyTorch policy, the PPO trainer used to produce it, and tooling to evaluate gameplay on any map.

The challenge is a classic exploration problem: a locked door may require leaving it behind, finding the matching keycard and returning from a different direction while staying alive. DoomRay explores whether an agent can learn that sequence purely from experience when it can only sense its immediate surroundings.

The released agent, C749, takes the current sensor readings each tick and returns the buttons to press, controlling movement, turning, firing, weapon selection and interaction with doors and switches.

## Key features

- **Ray-based perception**: 64 rays describe the surrounding geometry, encoded with a circular convolution so the first and last rays are treated as neighbours.
- **Entity awareness**: A second encoder summarises up to 32 visible entities, combined with player vitals and the previous action.
- **Short-term memory**: The policy keeps the current feature vector plus the three before it, giving it context about recent movement.
- **Factored action heads**: Six learned heads map the shared features onto the simulator's nine buttons.
- **Fast CPU inference**: 2.22 ms average per decision over 11,446 decisions, with an 8.84 ms 99th percentile.
- **Reproducible evaluation**: Matched-seed comparisons, audit reports and a frozen release with a published weight checksum.

## Training

Parallel workers play live episodes that mix exploration, combat, resource management and keycard routes. Proximal Policy Optimisation uses the resulting rewards to update the action probabilities.

C749's lineage covers 324,864 simulator transitions and 7,614 optimiser steps, and the final weights are just 386 KiB.

## Results

C749 cleared 3/3 straight keycard routes and 1/3 backtracking routes on controlled layouts. Transfer to unfamiliar maps remains the open problem: on 16 unseen Freedoom layouts it survived 3 of 32 games without completing a key route.

A later key-recovery model, U845, raised matched exits from 4/8 to 7/8 but died on a guarded route C749 had cleared, so C749 remains the competition entry. The repository documents these trade-offs openly, alongside the full research archive.

The clip and screenshots show a newer model from the repository's `drastic-improvement` branch: a policy with recurrent memory, trained for 25.9 million steps. It reached the exit on 211 of 256 generated levels it had never seen, though full Freedoom levels are still unsolved.
