# Handoff prompt — paste this into Claude Code

Open a terminal in `C:\Development\white_city`, run `claude`, and paste the following prompt:

---

You're taking over development of **White City (עיר לבנה)**. It's my GTA-style three.js browser game that I've been building with Claude in Cowork. The project is in this folder.

1. Read `CLAUDE.md` fully first. It explains:
   - the architecture: one self-contained HTML page, built by `node build.mjs` from real source files in `src/` (`src/page.html` + `/*@include*/` directives);
   - the rules: never edit the build outputs, bump the version label (page.html, menu.js, v46.js);
   - where each system lives, the test hooks, assets and licences;
   - how publishing to my claude.ai artifact works.
2. Set up and verify the environment:
   - Check `python --version` (3.8+) and `node --version`. Tell me if either is missing.
   - Run `node build.mjs`. It must print `BUILD OK`.
   - Run `npm i -D playwright` and `npx playwright install chromium`, then `mkdir shots`.
   - Start `python serve.py` in the background. Run `node tests/v24.js` and look at the screenshots in `shots/` to confirm the game renders (jet, apron, island, sky, city). Since this machine has a GPU, you may drop the swiftshader flags in the test scripts if rendering is slow.
3. If there is no git repo yet, initialise one. Then give me a short summary of what you found and confirm you're ready. The current version is "גרסה 32", the latest is live reflections, metallic paint and motion blur.

From then on, my workflow is:

- I describe what I want. Often it's visual realism, more natural movement, flight feel or more content.
- You implement it in `src/` (a new `src/buildNN.py` plus a module when it's a new feature).
- You build, take screenshots or frame strips, check them yourself, and iterate until it looks right.
- You bump the version label and commit.
- You tell me in a sentence or two what changed and how to try it.

Don't touch the flight model's feel or the leg/foot animation unless I ask. I'm happy with both right now.

When I want to publish to the live game, remind me to open a Claude Cowork session and ask it to publish `dist/index.html` + `www/rb`, `www/env`, `www/tex` to artifact slug `2eb6ba3d-9209-4f32-9970-a7848f595c70`.

---
