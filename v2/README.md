# TREEKID v2 / KIDZ PRAY

An island in the dark. Tap the pyramid and you're inside it. One building, three wings, three worlds.

Open `index.html`. No accounts, no server, no CDN. It opens from disk too, but videos only play online (YouTube's rule).
Main page: `samtreetv.github.io/treekid/`. v1 is kept at `samtreetv.github.io/treekid/v1/`.

## Places
| | |
|---|---|
| Island | drag to spin, scroll or pinch, tap a wing or the pyramid |
| Garden | others live here; they turn to look when you come near. Fall off the edge and you land here |
| Pyramid | a force field. Whatever you see through its skin is inverted, from inside and from outside |
| Richelieu | a vaulted gallery, 15 bays, one video per arch. You are a being of light. Now and then something without a light comes in: it hears movement, so stand still. **C** or menu → night calls it, with fixed cameras |
| Denon | v1's long hall. Its walls hold the same playlist; tap a picture and a player comes up out of the floor. A slow storm outside |
| Sully | web 1, 2 and 3 as arches you glide under. Easter egg: go under web 1 or web 3, then out through the glowing door, and that era follows you everywhere. To shake it off, go back to Sully and leave without it |

## Controls
| | |
|---|---|
| pink orb, top left | menu |
| blue orb, top right | back to the island |
| stick | glide (or W A S D). On a phone it is on the right |
| double tap the floor | float there at twice the speed |
| pink | go to the nearest arch · play the nearest picture · jump |
| teal | x-ray (X) |
| blue | letters (G) |
| green | sound (N) |

A real gamepad works: left stick, right stick, A, B back, X x-ray, Y letters. Drag to look. Esc puts the player away.

## Change it
`npm install`, edit `src/`, `npm run build`. That writes `index.html` + `data/`, the repo's main `index.html` one folder up, and `treekid-v2.html`, the same thing in one file.
- `playlist.js` the videos: add or remove a line
- `airbrush.js` the look: every colour is here
- `storm.js` the lightning, rain and thunder (made in code, no recordings)
- `player.js` the player · `pictures.js` how the playlist is printed
- `beings.js` the people · `sculpt_being.py` their shape
- `ring.js` Richelieu, `denon.js`, `sully.js`, `island.js`

## Status, Dec 29 2026
| | |
|---|---|
| seen working on Sam's Mac, in Chrome, on the live site | island, Denon, player with real YouTube, stills on the walls, about 113 frames a second in Denon |
| tested on a test machine only | every route, next / auto-next, phone stick and pad, a pretend gamepad |
| not yet checked | a real phone, a real gamepad, how the storm sounds to a person |

The letters are never random: each thing spells its own words, in reading order.

Uses three.js (MIT).
