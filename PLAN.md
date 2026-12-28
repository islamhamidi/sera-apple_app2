# Sera's Orchard: polish plan

> **Status, version 2.0.0.** Phases 1 to 4 are built, with these differences:
> - Bites and music are synthesized in the game, not recorded.
> - Helpers still mostly feed the run; they do not have a run bonus of their own.
> - Skins do not have their own bite sounds.
>
> Phase 5 is prepared: the iOS project, native saves and vibration, privacy page, icon and store text are in the repo. Building it needs a Mac. Game Center, iCloud and a widget are not built. See `RELEASE.md`.
>
> File and line numbers below refer to version 1.5.0.

Based on v1.5.0 (`a0f30ea`). I read the code, played it in a phone-sized browser, and ran a bot through the full campaign.
Sizes are relative: S = a small edit, M = one focused feature, L = several connected pieces.

## The direction

**Be a snake game with a cozy home, not an idle game with a snake minigame.**
The numbers already say this is what you built: Snack Runs produce over 99% of progress. So make the run superb, make the orchard a place players want to come back to, and cut whatever competes with those two.

What to protect: the storybook art, Sera and Carus, the 2x2 bite-by-bite apples, swipe steering with late-turn forgiveness, and a first run after only 5 taps. These are better than most games at this stage.

## What I measured

| Finding | Evidence |
|---|---|
| The whole 24-loop campaign lasts about 15-45 minutes | Bot with near-perfect steering and instant shopping, stopping each run at 3-10 snacks. Real players will be slower; your analytics can tell you by how much |
| Tapping and helpers barely count as income | Under 2% of loop-goal progress in every bot setup, and usually under 0.5%. Upgrades do matter: with no shop, the bot never left loop 2 in 8 hours |
| The full wardrobe is affordable after one campaign | All cosmetics cost 2,050 seeds; one campaign earned about 1,800-2,350 |
| Every launch plays the same "random" sequence | `seed = CONFIG.seed` (`index.html:4973`), always 1. Three launches gave identical numbers |
| 18% of an iPhone screen is empty bars | Fixed 720x1280 canvas on a 393x852 screen (`fit()`, line 132) |
| Mission, Style, Endless and Daily buttons are 22 pt tall | Apple recommends 44 pt for frequently used controls and 28 pt as the minimum |
| Five of six languages are mostly English | 48 translated strings; roughly 180 more are hardcoded, including the whole shop |
| No music or ambience | Only short synthesized tones |
| No vibration on iPhone | `buzz()` uses `navigator.vibrate`, which iOS Safari does not support |

## What to borrow, and from whom

| Game | What it does well | What it means here |
|---|---|---|
| **Balatro** | Scoring is the show: escalating sound, motion and shake reinforce each other | Rebuild the harvest screen as the payoff moment |
| **Alto's Odyssey** | Zen Mode removes scores and pickups and has its own soundtrack; photo mode | Real audio, a calm mode, a share picture |
| **Crossy Road** | Understood with almost no text; characters are the reason to replay | Fewer words, fewer buttons, skins that feel like characters |
| **Cats & Soup** | Sells itself on relaxing sound and cute animals working while you're away | Helpers that visibly live in the orchard |
| **Neko Atsume** | Visits last seconds; the reason to return is seeing what happened | Something to discover on return, not only a number |

---

## Phase 1: Fix what's broken

Do this first; everything later is easier to judge afterwards.

1. **Seed randomness per launch** (S). Use a random seed unless `?seed=` or the test clock is set. Daily keeps its own seed.
2. **Fill the screen** (M). Keep 720 wide and let the height grow with the device. Extend the background edge to edge and anchor the HUD to the top safe area and the shop to the bottom.
3. **Bigger touch targets** (S). At least 81 logical px (44 pt) for main controls.
4. **Text that fits** (S). The "Starts over..." line on the check-up card (line 4091) ran past the card in my browser, which lacks Trebuchet. Use `fitText`, and bundle one rounded font so every device matches.
5. **Finish or hide translations** (M). Until the shop, banners and cards are translated, ship only the complete languages. Arabic also needs a mirrored layout.
6. **Split up the single file** (M). `index.html` is 4,986 lines. Separate it into `run`, `orchard`, `ui`, `audio`, `save` and `data` modules, and commit the bot as a balance test.

**Done when:** no empty bars on any iPhone, no overflowing text, no English in a non-English language, and two launches differ.

## Phase 2: Make the run feel incredible

1. **Real audio** (L). Recorded bites, soft UI sounds and one looping track per world that gains a layer as the combo climbs. Separate music and sound sliders. This is the biggest gap against every game above.
2. **Harvest payoff** (M). Count snacks into the basket one at a time with rising pitch, slam the combo multiplier in, and scale shake and confetti to the result. Keep tap-to-skip.
3. **Calm the twists** (M). Today a rule change fires every 4 snacks, with a banner across the board and confetti over Sera's head.
   - Introduce one twist at a time, each on its own first run.
   - Move the announcement above the board.
   - Fire every 6-8 snacks, and drop the word "QTE" from player-facing text.
4. **One haptics layer** (S). Route `buzz()` through a single function with light, medium and success levels, ready for native haptics in Phase 5.
5. **A livelier Sera** (M). Eyes track the food, a worried look near walls, a gulp that travels down the body, and a funny crash.

**Done when:** someone watching over a shoulder can tell a good run from a great one with the sound off, and again with eyes closed.

## Phase 3: Simplify the orchard

1. **One main action** (M). The orchard now shows about 14 tappable things on first launch. Start with the tree, the run button and one upgrade.
   - Reveal the shop after run 1, missions after run 2, wardrobe at the first affordable item, and Daily and Endless after check-up 1.
2. **Bottom tab bar** (M). Orchard, Style, Events (Daily, Endless, Missions), Settings. This replaces the row of small pills and the crowded title bar.
3. **Own icons instead of emoji** (S). Emoji look out of place beside the illustrations.
4. **Shorter copy** (S). For example, "+5.86M/s · 2x appetite · x1.5 in 10" becomes "+5.86M/s", with details on long press.
5. **Settings screen** (S). Music, sound, haptics, controls, language, reduced motion, save backup, privacy, credits.

**Done when:** five new players reach their second run without asking a question.

## Phase 4: Give players a reason to return

1. **Slow the campaign down** (M). I tested the goal multiplier in `config.js`, with the bot stopping at 8 snacks:

   | Late-loop / final-loop multiplier | Bot time | Verdict |
   |---|---|---|
   | 2.8 / 2.4 (now) | 32 min | Far too short |
   | 6 / 5 | 1 h 41 | Good first step |
   | 10 / 8 | 4 h 45 | Lopsided: one loop took 66 min |

   Start at 6 / 5, then shape each stage by hand. Aim for each world to last several days of short sessions.
2. **Make helpers matter** (M). Let them drive a run bonus or offline discoveries instead of competing with run income they can't match.
3. **Orchard visitors** (L). Clinic patients and animals visit while you're away, attracted by decorations you place. Each leaves a note or gift and fills a page in an album. You already have 11 patient drawings to start with.
4. **Longer wardrobe** (M). Raise prices, tie special pieces to achievements, and give each skin a small personality, such as its own bite sound or trail.
5. **Share picture** (S). An image of Sera in her outfit with the score, instead of emoji text.
6. **Zen run** (S). No crash, no score, music only.

**Done when:** the wardrobe isn't finished in a week, and players open the game just to see who visited.

## Phase 5: Get it App Store ready

There is no iOS project in the repo yet; the game is a web page.

1. **Wrap it with Capacitor** (M). It needs a Mac with Xcode.
2. **Add real native value** (L). Haptics, Game Center for Daily and Endless, iCloud save, and a widget showing the orchard. Apple can reject apps that feel like a repackaged website (guideline 4.2), and developers report that adding only notifications or sharing did not help.
3. **Move saves out of `localStorage`** (S). iOS can clear it. Use Capacitor Preferences and migrate old saves.
4. **Fix analytics for the app** (S). `telHost()` treats `localhost` as local testing and sends nothing. Capacitor's iOS default host is `localhost`, so you would silently get no data.
5. **Privacy** (S). The game sends a persistent player ID to PostHog with no notice or off switch. Add a privacy policy, an opt-out and accurate App Store privacy labels.
6. **Remove web-only parts from the app build** (S). The "Add to Home Screen" prompt, portal ads and the hidden MediqClub code box, which reviewers may treat as a hidden feature.
7. **Confirm art rights in writing** (S). Get commercial permission from the credited artist before release.
8. **Store page** (M). New icon, five screenshots led by the bite-by-bite snake, and a 20-second preview video.

**Done when:** a TestFlight build survives a force-quit, airplane mode and a reinstall without losing progress.

---

## Watch these numbers

You already track most of them. Compare before and after each phase:

- Share of new players who finish run 1, then run 2
- Day-1 and day-7 return rate
- Median snacks per run
- Loop reached by day 7
- Runs per session

## Not yet

More loops, upgrades, twists or cosmetics; ads; seasonal events. The game has plenty of content. It needs that content to land.

## Decisions for you

1. **Snake-first or idle-first?** This plan assumes snake-first.
2. **Paid, free, or free with cosmetics?** For this tone I'd choose a small one-time price or free with cosmetic purchases, and no forced ads.
3. **Is MediqClub part of the public game?** If it is, make it visible. If not, keep it in a separate build.

## Sources

- [Apple: Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games.md) and [Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls.md): button sizes
- [Alto's Odyssey on the App Store](https://apps.apple.com/app/1182456409): Zen Mode, photo mode
- [Cats & Soup on the App Store](https://apps.apple.com/us/app/id1581431235)
- [AV Club on Balatro's scoring](https://www.avclub.com/balatro-hones-the-art-of-making-numbers-go-up) and [a design analysis](https://blakecrosley.com/guides/design/balatro)
- [Game Developer: lessons from Crossy Road](https://www.gamedeveloper.com/design/what-design-lessons-can-we-learn-from-crossy-road-)
- [Research paper on Neko Atsume](https://eprints.whiterose.ac.uk/id/document/1238777)
- [Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences): why not `localStorage`
- [Vibration API support](https://caniuse.com/mdn-api_navigator_vibrate)
- Developer reports on guideline 4.2: [1](https://developer.apple.com/forums/thread/94920), [2](https://developer.apple.com/forums/thread/704430). These are forum posts, not Apple policy

I worked from store pages and articles; I did not play the reference games for this. Some comparisons also draw on general knowledge of them.
