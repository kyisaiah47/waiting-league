# Park motion

Open `demo.html` next to the two pitch pictures. **Go home** starts with dog 0. From reset, **Two at once** sends cat 54 and dog 0 from opposite sides of the door. **Come back** restores the latest departure. **New signing** fills a vacancy or replaces the front dog. **Slow motion** runs both parks at quarter speed. The full wide door is visible by default.

## Motion

Pass the seated rig and optional `trot` with its picture URL, scale and rig from `trot.json`. The engine requests trot images at low priority after the squad portraits. Each trip chooses one direction and falls back to the old motion if the picture is unavailable at launch.

The two meshes align at the eyes, muzzle, neck and forepaws during a 140 ms overlap. The back folds, the lead paw lifts and the head follows the turn. Diagonal pairs aim for contacts along the curved route. Returning animals reverse the turn and settle.

## Checks and limits

Strict TypeScript 5.9.3 passed. The minified ES2020 module is 16,577 bytes. An offline harness exercised all 43 pairs going out and back, the bundled demo controls, overlapping departures, image failure and release, context callbacks and the 2D path.

`frames.png` shows 0, 11, 34, 54, 78 and 92 every 60 ms through takeoff and the last 540 ms of return. A software rasterizer used the engine's triangles and real sprites on a plain field with approximate shadows. I also checked shorter intervals around the turn and stride.

A tail or hind leg can look faintly doubled mid-turn. Long diagonal strides can still drift at the reach limit. The 2D fallback uses simpler strips without independent paws. Chromium could not launch here, so actual WebGL playback, context recovery and 60 fps on a phone remain unverified.
