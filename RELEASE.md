# Releasing Sera's Orchard

## The website

1. Change `VERSION` and `Q` in `sw.js`, and every `?v=` in `index.html`, together. Change `telemetry_version` in `config.js`.
2. Run `npm install`, then `npm test` and `npm run balance`.
3. Publish the folder. Players get the new version the second time they open the game.

## The App Store

You need a Mac with Xcode, Node 24 or later, and an Apple Developer account.

1. `npm install`, then `npm run ios`, then `npx cap open ios`.
2. In Xcode, choose your team under Signing. The bundle ID is `com.serasorchard.app`. Change it there and in `capacitor.config.json` before the first upload if you want another one; it cannot change later.
3. Play on a real iPhone: sound, vibration, sharing a picture, airplane mode, force-quit, and a phone call during a run.
4. Archive and upload to TestFlight.

**Before you submit**

- Get written permission from the artist (@rine._.ishere) to sell or publish the art in an app.
- Ask a native speaker to read each language. Nobody has reviewed the translations yet.
- Put `privacy.html` online and give App Store Connect its address.
- Decide on a support address. The privacy page points to the public GitHub issues page now.
- App Privacy answers: Product Interaction and User ID, for Analytics, not linked to the player, not used for tracking.
- In the review notes, explain the MediqClub card in Settings and give the reviewer its code.
- Apple can turn down apps that feel like a wrapped website (guideline 4.2). Game Center scores or a home screen widget would make the case stronger. They need work in Xcode and are not built.

## Store text

**Name:** Sera's Orchard
**Subtitle:** Cozy snake and apple garden
**Keywords:** snake,cozy,garden,apple,relaxing,casual,zen,cute,idle,orchard,offline
**Description:**

Sera is a small snake with a big appetite. Shake the apple tree, fill her up, then guide her through snacks bigger than she is, one bite at a time.

- Swipe through runs where the rules change: open walls, portals, snacks that hop away
- Grow the orchard, open Carus's clinic, and bring the garden into bloom
- Meet 17 visitors, each with a note for your album
- Dress Sera up, and decorate the orchard to bring visitors sooner
- A daily board, an endless mode, and a Zen mode where nothing can hurt you
- Plays offline, with no ads
- English, Arabic, Spanish, Portuguese, French and Turkish

**Screenshots, in order:** a run with a big snack half eaten; the harvest card; the orchard; the visitor album; the style page.
