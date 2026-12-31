# Vanguard Duel

Play it on the playtest site at `/play/vanguardduel`. This repo is published by GitHub Pages at https://sinbad-studios.github.io/ss-vanguardduel/ and runs inside the playtest site's frame; opened directly, it redirects there.

Pushing to `main` publishes the game (GitHub Pages, a minute or two).

The playtest shim (`<script src=".../playtest/shim.js" data-game="vanguardduel">`) must stay in `<head>`: it reports level progress with `window.Playtest?.progress(level, label)` and tells the playtest site when the player is active.

New players get a 17-step interactive tutorial (`tutorial.js`), from the first map node through a battle, the loot, the market, healing and the deck editor. Its progress is saved as `tutorial` in the profile, it pays 250 gold once, and it can be replayed from the `?` button on the main menu and the map.
