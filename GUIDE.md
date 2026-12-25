# Happy Trash guide

## Take a shot

Drag down and left anywhere on the playfield, then release. Drag back to your starting point to cancel. On a keyboard, aim with the arrow keys, hold Shift for fine adjustments and press Space to launch. Press Esc to pause. The pause menu includes a sorting guide based on the signs along the Torbole waterfront.

The top bar shows your progress toward the goal, your score and the shots left. The top-right button toggles full screen on supported browsers. Tap Play to continue from your first unfinished level. Retry immediately to keep the same items in the same order.

From level 3, tap the beach ball or press B to swap it in or out. It can remove one obstacle, even a moving kite. Launching it uses it up, even on a miss. It costs no regular shots, keeps your streak alive and cannot collect cones. Finish without using it for 150 bonus points. It never affects your stars.

Each correct throw earns 100 points. A precise hit adds 50. Consecutive hits add 25 more per throw, up to 100. Follow the arc of three gelato cones and hit the right bin. Collect one new cone for 200 bonus points, two in one throw for 500, or all three in one throw for 900. Taking all three separately earns 600. Miss and the cones come back. Win the level to save your best cone count. Both trash and the beach ball can knock down a kite.

Music plays in menus, including pause, and on the results screen. During play you hear only the lakeside ambience and sound effects. Tap or click a perched gull to shoo it away without spending a shot.

## Check your version

The small number at the bottom right of the main menu identifies the build running on your device, even offline. In `v1.0.0+42.1`, the part after `+` is the Pages workflow run and attempt. Compare the full number across devices. Local builds use `+dev`, `+local` or `+file`.

## Play offline

Open [Happy Trash](https://frenchfaso.github.io/HappyTrash/) online and let it finish loading. On iOS, choose Share → Add to Home Screen in Safari. In Chrome, choose Install app or Add to Home screen. Open the installed game once online before going offline. The browser may clear cached files when storage runs low.

You can also download [HappyTrash.html](HappyTrash.html) and open it directly. It includes the game, fonts and audio. Scores and preferences stay in your browser. The hosted game, local server and standalone file have separate saves.

## Development

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. Run `npm test` to check the campaign, scoring, physics, translations and audio. Three.js uses WebGPU by default and automatically falls back to WebGL 2. Both backends use the same 3D models and TSL shaders. At least one backend is required. Aiming and flight use the same fixed-depth trajectory.

`npm run build` creates the standalone file and the site in `dist/`. Run `npx vite preview` on localhost to test the PWA. GitHub Actions tests and deploys the site on pushes to main. Workbox caches the game for offline use. The game checks for updates at launch, when it returns to the foreground, when the network reconnects and every 30 minutes while visible. A downloaded update reloads at the opening screen or main menu. Finish your round and return to the menu to apply it. Close any other Happy Trash windows first.

For Wi-Fi testing on a Mac, run `npm run lan` and open the printed address on the same network. The server uses the latest build or falls back to the standalone file. With FFmpeg installed, it prepares local MP3 backups of the menu music and five ambience loops in `tools/.runs/lan-audio/`. Use `?audio=compat` to test fallback playback or `?meter` to check the music signal. The meter uses no microphone. Stop the server with Ctrl+C.

Run `npm run bench` to time trajectories across the current campaign. Run `npm run bench:render` to launch a 3D rendering benchmark of the last level of each location. Each pass measures 72 frames after warmup. Keep the tab visible and use the same viewport and hardware when comparing runs. Append `?webgl2` to a development URL to test the WebGL 2 backend explicitly.

## Credits

The waterfront, old harbor, surf beach, lawn and sunset pier draw on [Torbole](https://www.garda-see.com/it/localita/torbole-nago), [its harbor](https://www.gardatrentino.it/it/info/il-porticciolo-di-torbole-_13656) and [Al Cor](https://www.camping-al-cor.it/de).

Sound generated the music and lakeside ambience. The menu theme was transcribed to MIDI using Basic Pitch and onset analysis. [SpessaSynth Core](https://github.com/spessasus/spessasynth_core) renders it with instruments from [GeneralUser GS 2.0.3](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins. The [SoundFont license](assets/midi/LICENSE.txt) explains the incomplete provenance of some samples.
