# The park: the squad comes alive

STORY. The Waiting League is fantasy football for shelter animals. Your squad of 11 dogs and cats stands on a sunny pitch like a team photo. When a rescuer marks one as home, that animal perks up, trots out of the photo to a small house at the back, the yellow door swings open, warm light falls out, and it goes in. The others notice and are glad. Later a new animal trots in and takes the empty place.

FEEL. Real little animals, light on their feet, a moment that makes a stranger smile. Weight in every step: a small crouch before setting off, a bouncy trot with contact shadow, slowing at the door, a last look back. The others turn or hop, not all at once. Waiting animals are calm and content, never sad: slow breathing, now and then a head tilt, a weight shift, an ear or tail flick, at different times. No constant wobble.

LOOK. The animals are flat cut-out drawings (transparent WebP, one still each, feet at the bottom edge). Bend them as a soft mesh (WebGL or a clever 2D strip method, your choice) so they feel jointed: front and back legs, body, head and tail move by different amounts. Bright daylight. No dark overlay, no neon, no glitter storm. A few paper petals at the door are enough.

LIMITS.
- Write one file, `park-motion.ts`: plain TypeScript, no packages, no network, at most 30 KB after minifying. Transparent canvas laid over our background picture. It never draws words, numbers, labels, buttons or cards; those are ours and sit on top of it.
- Exact interface:
```ts
export type Pal={id:string,src:string,flip?:boolean,x:number,y:number,h:number,rig?:Record<string,[number,number]>} // x,y = feet, h = height; all in CSS pixels inside the host
export function createPark(host:HTMLElement,opts:{door:{x:number,y:number,w:number,h:number},reduced:boolean}):{
  setSquad(slots:(Pal|null)[]):void      // draws these; a change of id in a slot makes the new one trot in; a change of only x,y,h (resize) just moves them
  goHome(id:string):Promise<void>        // plays the trot home; resolves when the door has closed; several may overlap
  comeBack(p:Pal):void                   // steps out of the door and back to its place
  setDoor(d:{x:number,y:number,w:number,h:number}):void
  resize():void
  destroy():void
}
```
- `rig` = the animal's real skeleton, from `joints.json` (key = sprite number; joints in the picture's own 380x400 pixels: eyes, nose, neck, ear top/middle/bottom, front elbow/knee/paw, back elbow/knee/paw, tail top/middle/bottom, left and right). Use it to weight the mesh so legs, head, ears and tail really move from their joints. Work without it too. All pictures are 380x400 with see-through edges. A sitting animal should first stand up or hop off, since its back legs are folded: choose what looks best.
- The door in the pictures, as parts of the picture's width and height: tall x .061 to .130, y .303 to .391; wide x .069 to .127, y .382 to .513. In a wider or taller box the picture is fitted like CSS `object-fit:cover; object-position:50% 100%`.
- The background picture has a small house with a closed yellow door. You draw the open door and the light over it at `door`.
- Must run at 60 frames a second on an ordinary phone with 11 animals, stop drawing when the tab is hidden or the park is off screen, use at most 2x pixel density, and survive a lost WebGL context.
- `reduced:true`: no trotting. The animal fades out, the door opens and closes once, the rest stand still.
- If a picture fails to load, skip that animal without an error.
- Work only in this folder. Don't open browsers with sound, don't leave servers running, don't use paid services or the internet.

CHECK. Make `demo.html` (bundle or plain script) that shows 11 animals from `sprites/` on `pitch-tall.webp` at 390x560 and `pitch-wide.webp` at 850x690, with test buttons outside the park for: go home, two at once, new signing, come back, reduced motion. Look at frames of the trot at least every 150 ms at both sizes and fix what looks stiff, floaty or broken: feet that slide, animals that pass in front of someone standing nearer, a jump at start or end. Then write `NOTES.md`: what you checked, frame rate measured, file size, what is still weak. The sprites and pitch pictures here are the real ones from the game. Dogs sit or stand, some side-on; the mesh must suit both.
