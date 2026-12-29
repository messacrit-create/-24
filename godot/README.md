# Аптека 24 — Godot 4.0

Native Godot 4 project for the version 4 rebuild. The previous Electron branch remains untouched.

## Run
Open `godot/` in Godot 4.4.1 or newer. The main scene starts the night-shift mode. Press **T** or use the on-screen button to enter the investigation campaign.

## Night shift controls
- WASD / arrow keys — move Daniil.
- E — inspect pharmacy objects.
- F — issue medicine.
- R — reject a prescription.
- B — open the pharmacist reference book.
- Q — close / open the steel shutters during sirens.
- P — pause the shift.
- T — switch to the investigation campaign.

The shift mode includes a timed queue of visitors, randomized authentic and forged prescriptions, medication and doctor reference data, patience, karma, siren warnings and 30-second siege events.

## Investigation controls
- WASD / arrow keys — move around the districts.
- E — interact with a building or resident; inspect rooms.
- M — open the district map and travel.
- J — review collected clues and the current objective.
- I — open the inventory.
- H — rest for six hours and recover energy.
- Esc — close a panel or return to the night-shift scene.

The campaign prototype contains six districts, sixteen ordered investigation stages, scheduled residents, persistent clue / item progress, three seals and three endings.

## Build
GitHub Actions validates both scenes, launches headless runtime smoke tests, exports a Windows x64 executable, creates a portable ZIP and builds a Windows installer with Inno Setup. The installer job also tests silent installation and uninstallation.

Workflow: `.github/workflows/godot-v4-windows.yml`
