# Аптека 24 — Godot 4.0 prototype

This is the first native Godot 4 project for the version 4 rebuild. The previous Electron version remains untouched.

## Run
Open this folder in Godot 4.4.1 or newer and run the main scene.

## Controls
- WASD / arrow keys — move Daniil.
- E — inspect / interact (prototype prompt).

## Build
The GitHub Actions workflow `.github/workflows/godot-v4-windows.yml` exports a Windows x64 executable and a portable ZIP when changes are pushed to `feature/4.0-godot-rebuild`.

## Current scope
This commit establishes the engine project, player movement, camera, HUD and a first-pass pharmacy interior blockout. It is a playable foundation, not the finished version 4 game. Final sprite sheets, lighting, sound, complete interaction systems, narrative content, and installer packaging remain production tasks.
