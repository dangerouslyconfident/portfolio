---
title: FluxDictate
order: 6
year: 2025
cats: [ai, web]
tagline: Offline, real-time speech-to-text with Whisper, FastAPI and React.
role: Design & development
stack: ["Python", "FastAPI", "faster-whisper", "NumPy", "WebSockets", "React", "Vite", "Web Audio API", "Canvas"]
skills: ["Speech recognition", "Real-time streaming", "Voice activity detection", "API design", "Audio processing", "Front-end development"]
links:
  repo: https://github.com/dangerouslyconfident/devforge
tone: "linear-gradient(160deg, #8fd9c6, #061e1a)"
# Taken from the app running locally, with a computer voice as the microphone
cover:
  src: ../../assets/projects/fluxdictate/two-tones.png
  alt: One recording in FluxDictate's scene mode, written out in a formal and a concise tone side by side
  position: 50% 0%
gallery:
  - src: ../../assets/projects/fluxdictate/live-dictation.png
    caption: Live dictation, adding each sentence after a pause
    position: 50% 0%
  - src: ../../assets/projects/fluxdictate/tone-picker.png
    caption: Picking a second tone before recording
    position: 50% 0%
  - src: ../../assets/projects/fluxdictate/recording.png
    caption: The visualiser while recording
    position: 100% 0%
---

## Overview

FluxDictate is an offline speech-to-text engine for real-time dictation and batch processing. It runs entirely on the local machine using faster-whisper, so no audio or text ever leaves the device.

A FastAPI backend streams audio over WebSockets to the transcription pipeline, and a React front end provides live dictation, a scene-based batch mode and a real-time audio visualiser.

## Key features

- **Live dictation**: A dedicated `base.en` Whisper model with voice activity detection, so text appears shortly after each pause.
- **Scene batch mode**: Record longer passages, then apply grammar correction and style transfer: neutral, formal, casual or concise.
- **Hallucination defence**: Regex filtering and VAD tuning to strip the phantom phrases Whisper is known to produce on silence.
- **Real-time visualiser**: Terminal-style frequency bars driven by the Web Audio API and drawn on canvas.
- **Fully offline**: All inference runs locally through faster-whisper, with no cloud services involved.
- **Configurable pipeline**: Adjustable VAD threshold and per-mode model selection.

## Architecture

The Python backend exposes FastAPI endpoints and a WebSocket stream. Incoming audio is gated by an RMS-based voice activity detector before being passed to the Whisper engine, and a post-processing stage filters known hallucinations before results are returned.

The React + Vite front end captures microphone input, renders the visualiser and presents live and batch transcripts in a glass-style interface with a Dynamic Island-like control bar.
