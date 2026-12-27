# Park motion

Open `demo.html` directly beside the two pitch pictures. It contains the compiled module, the 12 local WebP sprites and their joint data. The two parks share controls. **Go home** starts with the seated tan dog. **Two at once** from reset pairs it with the standing cream dog. **Come back** restores the latest departure. **New signing** fills the latest vacancy or replaces the tan dog's slot. Switching reduced motion resets the lineup.

## Integration

Pass the door rectangle in host CSS pixels. The host needs a defined size. The engine appends two transparent, pointer-transparent canvases for the doorway and animals. Put UI above them. On layout changes call `resize()`, `setDoor()` and `setSquad()` with updated positions. Keep IDs stable. A completed departure stays hidden until a return or replacement. Overlapping departures share the open door and wait for closure. Hidden and offscreen time pauses the animation clock.

The supplied 1536 × 1024 wide picture differs from the brief. Its door is around 5.9–9.9% across and 25.2–33.2% down. At 850 × 690, centered bottom cover crops 92.5 CSS pixels from the left, leaving about 10 pixels of door visible. The default demo preserves this crop. **Show full wide door** switches to left bottom and adjusts the rectangle. Tall uses the specified fractions.

## Checks

- Strict TypeScript 5.9.3 compilation targeting ES2020 passed. Terser 5.46.0 produced **10,086 bytes** of module JavaScript before compression. No runtime packages.
- Reviewed frames every **140 ms** at 390 × 560 and 850 × 690 using an offline software rasterizer fed the bundled engine's indexed triangles, real sprites and cropped pitches. Inspected launch, paw separation, depth crossings, slowing, last look and disappearance. Reduced the seated stride, added more lift between contacts, adjusted the route past the back row and spaced arrivals at the threshold. Rechecked both departures together through 5.04 seconds.
- Exercised the return, signing, reset and reduced-motion controls in the local harness. Reduced motion left zero queued frames after the double departure.
- Measured **141 paired frames/s** on this Mac in the final offline run, with both parks advancing together for 72 steps, starting at 11 animals each. This is unpaced CPU throughput including frame copies and sampled output. The harness approximated shadows and doorway coverage and skipped browser compositing. Chrome and WebKit both failed to launch under the sandbox. **60 fps on a phone remains unverified**, as do actual WebGL rendering, context restoration, browser visibility events and the painted door swing.

## Remaining visual limits

The single view cannot reveal hidden limbs or turn fully away. Seated animals bound with folded haunches. Some paw drift remains during fast diagonal movement and closely spaced silhouettes can briefly obscure one another. The last look is a head shift and tilt. Without WebGL the strip fallback has simpler motion and loses independent leg articulation.
