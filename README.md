# w6-feels-like-magic

**Cosmic Time Machine** is an interactive 3D journey through what humans have learned about space. You start with a dark sky and a few stars, then travel through time: each discovery switches on in the sky as you reach it, and the camera flies out to meet it. It runs in the browser, on a laptop or a phone.

This project is part of the EDU T564A class, Week 6: build something that feels like magic.

**Try it:** https://t564-projects.github.io/w6-feels-like-magic/

## How it works

- **Time-lapse and fly-through in one.** Drag the slider (or scroll, or press the arrow keys) to move through time. While you move, you see the whole sky fill in, with a glowing thread joining the discoveries in the order they happened. When you stop, the camera flies in to the latest discovery and a card tells its story.
- **Distance is the third dimension.** Earth is at the centre, and each discovery floats out at its real distance on a log scale, from the Moon (1.3 light-seconds) to the afterglow of the Big Bang (13.8 billion light-years). Faint rings mark 1 light-year, the Milky Way and the edge of the visible universe.
- **28 discoveries**, each with its own 3D model drawn in code: Hipparchus's star chart, the Crab supernova, Copernicus, Galileo's moons, Saturn's rings, Uranus, Neptune, Pluto, parallax, Andromeda, the expanding universe, quasars, the cosmic microwave background, the first pulsar, Apollo 11, Cygnus X-1, the first exoplanet, the Hubble Deep Field, dark energy, the Mars rovers, Voyager 1, Kepler, gravitational waves, TRAPPIST-1, the first black hole images (M87* and Sagittarius A*), and the James Webb Space Telescope.
- **Tour mode.** Press play and it visits every discovery in turn.
- **Sound.** An ambient pad and a soft bell for each discovery, generated live (no audio files). Toggle it top right.

## Controls

| Do this | To get this |
| --- | --- |
| Drag on the sky | Look around |
| Scroll, drag the slider, or left/right arrows | Travel through time |
| Tap a label or an object | Visit it (even earlier ones) |
| Play button or space bar | Automatic tour |
| Close button or Esc | Back to the wide view |

## Run it

Open the link above, or run it locally. It uses ES modules, so open it through a small web server rather than double-clicking the file:

```
python3 -m http.server 8000
```

then visit http://localhost:8000. No build step and no downloads: three.js is included in `vendor/three/`.

## Files

- `index.html`, `style.css`: the page, the intro, the timeline and the cards.
- `js/data.js`: the 28 discoveries (year, distance, story, which model to draw).
- `js/objects.js`: the 3D models and textures, all built in code, plus Earth and the star field.
- `js/main.js`: the scene, the camera choreography, the timeline and the labels.
- `js/audio.js`: the generated sound.
- `vendor/three/`: [three.js](https://threejs.org/) r160 (MIT licence), with the orbit controls and bloom effect.

## Accuracy

The stories and numbers come from standard astronomy history (NASA, ESA, the Nobel Prize and Wikipedia). The pictures are illustrations, not photos: they are simplified and not to scale, and the background star counts are only for show. Distances are rounded.
