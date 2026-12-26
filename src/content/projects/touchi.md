---
title: touchi
order: 1
year: 2026
cats: [systems]
tagline: Edge gestures for any laptop touchpad, on Windows and now Linux, written in C++20.
role: Design & development
status: v0.4.0, Windows installer and portable build, Linux packages
stack: ["C++20", "Win32", "Raw Input (HID)", "Direct2D", "DirectWrite", "Core Audio", "WMI", "DDC/CI", "evdev & uinput (Linux)", "CMake", "Inno Setup", "GitHub Actions"]
skills: ["Systems programming", "Low-level input handling", "Multithreading", "Custom UI rendering", "Unit testing", "Release automation"]
links:
  repo: https://github.com/dangerouslyconfident/touchi
  download: https://github.com/dangerouslyconfident/touchi/releases/latest
tone: "radial-gradient(circle at 55% 40%, #2fd9b4, #031311 74%)"
# demo.mp4 is demo.gif re-encoded at a tenth of the size, and demo.png is its first frame
cover:
  src: ../../assets/projects/touchi/demo.png
  video: touchi/demo.mp4
  alt: Sliding a finger along the touchpad's edges changes the volume, brightness and video position while touchi's settings window shows the finger live
  position: 50% 10%
thumb:
  src: ../../assets/projects/touchi/settings-edges.png
  position: 50% 0%
gallery:
  - src: ../../assets/projects/touchi/settings-edges.png
    caption: Edges page, with a live view of the touchpad
    position: 50% 0%
  - src: ../../assets/projects/touchi/settings-popup.png
    caption: Popup settings and live preview, in light mode
  - src: ../../assets/projects/touchi/popups.png
    caption: The four popup styles, in light and dark
    position: 50% 12%
---

## Overview

touchi brings edge gestures to every Windows laptop with a precision touchpad. Slide a finger along an edge of the pad to change the volume or screen brightness, seek through a video, scroll, switch tabs, apps or desktops, zoom or press any key combination you like. Premium laptops from Huawei and ASUS do this through their own drivers; touchi does it for any precision touchpad, as a single self-contained executable.

It lives in the notification area, leaves normal pointing, clicks and two-finger gestures untouched, and ships as a per-user installer that needs no admin rights or as a portable zip.

It also runs on Linux, as a background service set up in a text file, with packages for Debian, Ubuntu and Fedora. There it reads the touchpad through evdev and presses keys on a virtual keyboard, so the desktop's own volume and brightness popups do the rest, on Wayland and X11 alike. Linux support is new and has so far been tested on virtual touchpads in CI.

## Key features

- **Four configurable edges**: Each edge can control volume, brightness, video seeking, track skipping, scrolling, zoom, switching between tabs, apps or desktops, or any recorded key combination.
- **Edges for each app**: On Windows, any app can have its own set of edges, or have them all turned off, which keeps touchi out of the way in games.
- **Speed-sensitive edges**: Slow slides make fine changes and quick ones make big changes, switched on edge by edge.
- **Any precision touchpad**: Reads the pad's physical size from its HID descriptor, so a swipe feels the same on a small touchpad as on a large one.
- **The pointer stays put**: While a finger slides along an edge the pointer holds still. If the touch turns into ordinary pointing, the held movement is replayed with nothing lost.
- **Brightness on any screen**: Controls the built-in panel through WMI and external monitors over DDC/CI, on whichever screen the pointer is on.
- **A popup you can style**: Four styles, nine positions, light and dark themes and a custom accent colour, previewed live in the settings window.
- **Admin mode**: Optionally runs elevated so key presses reach administrator apps, starting at sign-in through a scheduled task rather than a UAC prompt.

## How it works

The touchpad is read through Windows raw input using HID digitizer reports, in both parallel and hybrid report modes, and contacts the pad flags as palms are ignored. The gesture engine is plain, portable C++ with no Windows headers: a finger that lands in an edge zone becomes a candidate, turns into a gesture once it has moved 3 mm mostly along the edge, and is handed back as a pointer move if it heads inward.

A low-level mouse hook holds the pointer while a touch is still a candidate. Input, the gesture engine and the hook run on their own high-priority thread; actions run on a worker thread because brightness calls can take tens of milliseconds; the UI thread only draws. The settings window and the popup are drawn with Direct2D and DirectWrite and share one renderer, so the preview matches the real popup exactly.

## Build and release

touchi builds with CMake and a C++20 compiler into three programs: the app itself, a `touchi-diag` console companion and a unit-test suite for the gesture engine and settings file. `touchi-diag` also draws the README images and installer artwork, and can drive the settings window offscreen with scripted clicks to capture snapshots.

Releases are tag-driven. A GitHub Actions workflow builds everything and runs the unit tests, then installs, upgrades and uninstalls the generated Inno Setup installer, checking each step. It also builds the Linux packages and tests touchi on a virtual touchpad. Only then does it publish the release, with SHA-256 checksums.
