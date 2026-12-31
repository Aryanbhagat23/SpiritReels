# SpiritReels

**Write a story. Get an animated Short.**

Type a script, press one button, and SpiritReels makes a vertical 1080 × 1920 video (or a wide 1920 × 1080 one) with block characters, voices, dark music, sound effects and captions. It runs completely in the browser: no server, no account, no fees.

![A scene from a video made with SpiritReels](media/sample.jpg)

**[Open the website](https://spiritreels.app/)**

## Put your own copy online (free)

1. Press **Fork** at the top of this page.
2. In your copy, open **Settings**, then **Pages**.
3. Under **Branch**, choose `main` and `/ (root)`, then press **Save**.
4. Wait a few minutes. Your site is at `https://YOUR-NAME.github.io/SpiritReels/`.

It also runs on Cloudflare, which makes the voices about twice as fast, because `_headers` lets the voice use more of the computer: connect your copy under Workers, or run `npx wrangler deploy`. Change the name in `wrangler.jsonc` first, and remove `move.js`, which is only for the original website.

## Run it on your computer

You need [Node.js](https://nodejs.org).

```bash
node test/serve.mjs
```

Then open `http://localhost:8080` in Chrome or Edge.

## Write a story

```
title: The Door That Was Not There | Part 1
series: The Hidden Door
part: 1
---
Every night at midnight, a red door appears on my street.
[place=street time=blood who=leo do=powerup fx=drop,spirit:blue@leo cam=rise] So I woke up my spirit.
[place=street time=blood who=leo,hollow do=strike,hit fx=versus,slash cam=spin hold=1.5]
```

A line `shape: wide` under the title makes a wide video. A computer can make 5 minutes, a phone 3 minutes. A character line with `animal=lion`, `animal=cat`, `animal=cobra` or `animal=pigeon` makes an animal.

Plain sentences work on their own. Square brackets let you direct a line: `place`, `time`, `who`, `do`, `mood`, `fx`, `cam`, and `says` for the speaker. A line without words needs `hold=` and a number of seconds. The site lists every word you can use.

Choose who tells the story under **Storyteller voice**: Classic, Fast rant, Fast rant girl, or Deep and slow. In a story file this is a line like `voice: rant` above the `---`.

Take the tick away from **Show captions in the video** (or write `captions: off` above the `---`) to get a video without words on the picture. **Clear the story** empties the box, and **Undo** brings it back. `node test/small.mjs` checks both.

Or choose **My own voice** and read the story yourself, one line at a time. You can also add one voice file with a short pause after every line, and SpiritReels cuts it into lines. Lines that you skip use the computer voice. The recordings are kept in your own browser and never sent anywhere. The code is in `record.js` and `myvoice.js`, and `node test/myvoice.mjs record` checks it.

The **character maker** (`studio.js`, drawn by `engine/stand.js`) lets people tap to design a person, see every move and choose a voice. It writes a `character:` line for them. With `as=leo` that person takes Leo's part in the whole story.

You can also write it yourself: make your own people with a `character:` line above the story, for example `character: zib skin=green style=none top=purple size=big voice=tough extra=antennas`. `engine/custom.js` has every word it understands.

Fights use `fx=versus` and one action for each person, for example `do=combo,stagger`, `do=kick,launch`, `do=teleport,struck` or `do=beam,block`. The starter story "Count Mine" is a full example.

## Settings

`config.js` sets how many videos a visitor can make and how often. Use `VIDEOS=0` for no limit. The count is kept in the visitor's browser, so it is a gentle limit and not a lock.

The same file has the address and code of the visitor counter ([GoatCounter](https://www.goatcounter.com/), no cookies) and the star reviews. They only run on the original website, so your copy sends nothing. Before a second video or shared game, visitors are asked for one star rating.

## Good to know

- Chrome or Edge on Windows or Mac works best. A graphics card makes it much faster.
- The first video downloads about 63 MB for the voice, which the browser keeps. It starts while the visitor writes, but not on mobile data or with data saver on.
- Stories can also be in Hindi, Spanish, French, Italian and Portuguese: choose the language on the page, or write `language: hindi` above the `---`. Their voices are one more download of about 75 MB. Words in the brackets stay in English.
- Turn on each platform's AI label when it applies. The voices are computer-made.

## Update line

The line at the top of the page comes from `news.js`. Put only the big new things there, at the start of the list. Small fixes do not belong in it.

## Licence

[GPL-3.0](LICENSE). You can use, change and share it, including commercially. If you share a changed version, you must share its source code too. Videos you make are yours. See [CREDITS](CREDITS.md) for the parts made by others.

## SpiritPlay: make a game

`game/` is a second tool that uses the same town, people and effects. Pick a hero, a hunter and one strange rule, and you get a 3D chase game that anyone can play from a link. The whole game is stored in the link, so there is no server and no account.

- `recipe.js`: every choice, the checks on shared links, and the prompt for AI chats
- `sim.js`: the rules of the game, with no drawing
- `view.js`: the 3D picture
- `app.js`: the page and the controls

Tests: `node test/game.mjs` has a robot play every rule in every place and checks that each one can be won. `node test/gameui.mjs` uses the page with keyboard, mouse and touch (needs Playwright).

## The page for searches

`roblox-style-story-videos/` is a guide for people who find the site with a search engine. It shows the story from `stories/51 returned me.txt` and the video made from it (`media/example.mp4`). A link like `/?story=51#make` opens a starter story by its number. `node test/page.mjs` checks the page, its links and that button. When you add a page, add it to `sitemap.xml` too.
