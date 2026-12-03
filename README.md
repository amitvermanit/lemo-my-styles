# Lemo My Styles

Three film styles for Claude Code, made with the [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) library. Each one is a skill: ask your agent for a video in the style and it writes, draws, scores and renders the film in code. No AI-generated video or images.

**Gallery:** https://amitvermanit.github.io/lemo-my-styles/

| | Style | What it makes | Demo |
|---|---|---|---|
| <img src="plugin/skills/desi-toy-3d/style/test.jpg" width="260"> | **Desi Toy Cartoon 3D** · 印度乡村玩具卡通3D<br>`desi-toy-3d` | Rounded toy-like 3D characters in a sunlit Indian village, shot and cut like a music video, with comic speech bubbles. Built in three.js. | [*Baby Batman Part 5* on Instagram](https://www.instagram.com/reel/DgXi-04Moba/) |
| <img src="plugin/skills/pastel-lab/style/test.jpg" width="260"> | **Pastel Lab Explainer** · 粉彩实验室讲解<br>`pastel-lab` | Bright, calm higher-education explainers: a keyed green-screen presenter opens, then real or drawn screens, step-by-step diagrams and kinetic key words carry the lesson, synced to the voice. English or Hindi. | [Watch on YouTube](https://youtu.be/qzw7CWTf6rI) |
| <img src="plugin/skills/highlighter-explainer/style/test.jpg" width="260"> | **Highlighter Explainer** · 荧光笔解说<br>`highlighter-explainer` | A flat editorial explainer on cream paper: yellow-highlighted headlines, ink-outlined cards with hard shadows, a red pen that circles and stamps, a ticker band along the bottom. | [test.mp4](plugin/skills/highlighter-explainer/style/test.mp4) |

## Install

You need [Claude Code](https://claude.com/claude-code), Git (on Windows, Git for Windows), Node.js 18+, FFmpeg and Python 3.11+.

**As a plugin (recommended).** In your terminal:

```sh
claude plugin marketplace add amitvermanit/lemo-my-styles
claude plugin install lemo-my-styles@amitvermanit
```

Or inside Claude Code: `/plugin marketplace add amitvermanit/lemo-my-styles`, then `/plugin install lemo-my-styles@amitvermanit`.

**Or copy one skill.** Copy a folder from [`plugin/skills/`](plugin/skills/) into `~/.claude/skills/` (Windows: `C:\Users\<you>\.claude\skills\`).

On first use, each skill runs its `scripts/install.sh`. It downloads the Lemo-Opuscar library and tools to `~/lemo-opuscar` (a few minutes the first time) and copies the style into `~/lemo-my-styles/<slug>/`, where Lemo-Opuscar finds it by name. Installing the Lemo-Opuscar plugin too keeps the library up to date:

```sh
claude plugin marketplace add lemomo-ai/lemo-opuscar
claude plugin install lemo-opuscar@lemolab
```

## Use

Start Claude Code in the folder where you want the film and ask, for example:

- "Make a new MOMO vs NAYU episode in my desi toy 3D style about a kite festival."
- "Make a 2-minute lesson on how HTTPS works in the Pastel Lab style. Here's my green-screen recording."
- "Make a Highlighter Explainer on why India uses one time zone, in Hindi."

The agent plans a treatment with you first, then builds the film in a project folder with a one-command `build.sh`.

## What's in each style

```
plugin/skills/<slug>/
  SKILL.md            how the agent uses the style
  scripts/install.sh  sets up the library and the style
  style/
    STYLE.md          the style's rules (essence, materials, colour, type, motion, camera, sound, native moves, pitfalls)
    CHANGES.md        each decision against the technique base, and why
    DEMO.md           how the demo film was made
    style.json        name, slug, technique base
    styleframe.jpg    the approved style frame
    test.jpg          the demo poster
    demo/             the demo film's source and build.sh
```

The Desi Toy 3D skill also has `SERIES.md`, the cast sheet and episode log of the *MOMO vs NAYU* series.

## Credits and licence

Built on [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) by Lemomo (LemoLab). Each style's technique base is named in its `STYLE.md` and `style.json`; code adapted from the library keeps its MIT notice in the demo's `CREDITS`.

- **Code** (`.js`, `.html`, `.py`, `.sh`, JSON): MIT.
- **Style guides and docs** (`.md`): CC BY-NC 4.0, because they are adapted from Lemo-Opuscar's style prompts. Free to use and adapt for non-commercial purposes, with credit.
- **Fonts**: SIL Open Font License 1.1, licence files next to them.
- **Demo films and pictures**: CC BY-NC 4.0.

The Desi Toy 3D demo episodes use soundtracks from their reference videos, so the films are not stored here; Part 5 is on Instagram. Films you make with these styles are yours.

See [LICENSE](LICENSE).
