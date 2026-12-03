# Prompt log

Each entry: the prompt as I sent it, a short description of what was built, and the commit that holds it. Newest at the bottom. "No commit" means the turn was a question or setup with nothing to commit on its own.

Each entry also lists the model and token usage for that prompt, read from the Claude Code session transcript. "New input" is what the model read fresh (including text written to the cache); "cached input" is earlier conversation re-read from the cache on every model call, so it is large and grows as the conversation does. Output tokens are what the model wrote, including tool calls.

## 1. Create the GitHub repo

> lets create a git repo for this folder on my git account under t564-projects. It should follow a similar way from the other repos there in terms of structure (specifically about logging the prompts I am using for the design/implementation)

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: 6,514 output, 73,524 new input, 758,842 cached input, over 20 model calls.

The folder was empty. Looked at the sibling repos (`w2` to `w5`) and copied their conventions: `t564-projects` on GitHub, `main`, and a `PROMPT-LOG.md` with the prompt, a description, the model and token usage, and the commit. Ran `git init`, created the private repo `t564-projects/w6-feels-like-magic` with `origin` set (private because no visibility was given), and committed this log and a short README.

## 2. Make all the repos public

> make all repos in this project public

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: 2,537 output, 4,974 new input, 327,344 cached input, over 7 model calls.

Checked `w3` and `w4` for credentials first (none). Noted that `w4` publishes the Garmin daily tables. Then made `w3-sparks-joy`, `w4-answers-question` and `w6-feels-like-magic` public; `w2` and `w5` already were. No commit.

## 3. Space wonders: design questions, then build

> here is the weekly prompt for this assignment:
> What makes something feel magical? It's that moment of surprise and delight when you create something unexpected, maybe something that feels almost impossible or unimaginable, or something that creates a sense of wonder in you.
>
> Your project this week is entirely open-ended. You might combine techniques and tools from multiple previous weeks to create something new. You might explore a completely different direction. You might build something practical that works in a surprisingly beautiful way, or something whimsical that exists purely for the sheer joy of it. The only requirement: it should evoke a feeling of magic in you.
>
> I want to do something around space wonders - maybe something that creates like 3d model/video of our findings about space throughout time. This should be interactive, fun and magical, something like you would see in a science museum. Ask me design questions with multiple choice options for what you can make around this

Answers to the four design questions: the core experience is "fly through time and the time-lapse of the sky, maybe both or something in between"; interaction is dragging plus a scrolling timeline; content is everything (solar system milestones, stars and galaxies, extreme objects, exoplanets and JWST); style is realistic and glowing.

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: 229,537 output, 230,834 new input, 6,348,316 cached input, over 62 model calls.

Built **Cosmic Time Machine** with no build step. It is a three.js scene (version 160, copied into `vendor/three/`) with bloom, where scrolling or dragging the timeline reveals 28 discoveries from Hipparchus to JWST. The sky fills with stars, a glowing thread links the discoveries, and when you stop the camera flies in to the latest one and a card tells its story. Each discovery has its own 3D model made in code: planets and moons, a spiral galaxy, black holes with lensed light, a pulsar, a supernova, gravitational-wave ripples, the Webb deep field with lensing arcs, and more. Distance from Earth is the third axis on a log scale. Also: a play button for an automatic tour, generated ambient sound and bells, labels you can tap, and a phone layout. Tested in headless Chrome by jumping to many of the discoveries, scrolling, dragging, closing the card and playing the tour, and checked on a phone-sized screen. Fixed along the way: washed-out lighting, a misplaced flag on the Moon, and stray labels. Not heard: the sound could not be tested in headless Chrome. Commit `7232969` (the log is in the next commit).

## 4. Run it locally

> run here for me locally please

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: 243 output, 203 new input, 273,689 cached input, over 2 model calls.

Started `python3 -m http.server 8000` in the project folder and opened http://localhost:8000 in the browser. No commit.

## 5. Shorter text on the card, with a Read more

> just a small adjusment: the written on the left side is too small and too much text for the passing through, maybe lets have a bigger text title and super short description that matches the fast tracking that is rolling and a "Read more" with more info (like more then we have there now) in case the user wants to see more

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: 36,453 output, 399,553 new input, 1,793,018 cached input, over 15 model calls (read just before this log was written).

Changed the info card: the title is now 36px, with the year and distance, then a one-line summary for each of the 28 discoveries (new `blurb` field in `js/data.js`). A "Read more" button opens the old story plus a new extra paragraph (`more`) with extra facts, such as the Nobel winners, the Voyager and Webb numbers, and how the pictures were made. It closes again on the next discovery, and the autoplay tour waits while it is open. On wide screens the 3D view now slides to the right of the card so the object is not hidden behind it. Tested on desktop and a phone-sized screen in headless Chrome. The first version of the black hole entry repeated its own title and text, so I reworded it. Commit `58e5e0e`.

## 6. Deploy to GitHub Pages

> can y ou deploy this to github pages?

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: about 1,000 output, 70,000 new input, 600,000 cached input, over 6 model calls (estimate: read from the transcript before the final commit was possible).

Copied how `w5` does it: Pages from the `main` branch, root folder. Turned it on, waited for the build, then loaded the live page in headless Chrome, entered, jumped to a discovery and checked there were no errors. Live at https://t564-projects.github.io/w6-feels-like-magic/ and linked from the README.
