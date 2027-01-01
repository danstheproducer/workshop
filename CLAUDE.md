# Rules for every chat that works in this repo

This repo is PUBLIC and is Daniel's website: https://danstheproducer.github.io/workshop/. Push to `main` and it is live in about a minute.

## Three places, never mixed
- **DZG, DZ Games & Apps** (`dzg/`, https://danstheproducer.github.io/workshop/dzg/): his phone and web apps and games, on their way to the App Store and Google Play. Only apps, plus one card with the download of DZ Central for the Mac.
- **DZ Central** (the Mac app, repo `dzs-plugins`): plug-ins, Oído and everything for music production on the Mac. DZG carries its download, which finds the newest version by itself, and nothing else of it: no plug-ins, no Oído.
- **Neither:** pages for a release (Taurus), private tools (DZR Mesa, pulse, My IMDb), concepts that are not apps (Node-mesh).

Never put here, in any form: anything personal or about money or contracts, addresses, legal or account details, signing keys, passwords, plug-in code. If it is not clearly public, it stays out.

## When you change an app
1. Finish and try the change before you push it, in one commit, not one per edit (messages that start with "auto:" are hidden from him). Write the commit message for him: one plain sentence in English saying what is different in the app. He reads it under "What changed". End with `Fixes #12` when it closes a bug.
2. Push to `main`. The workflow `dzg` numbers the build, tests it in Safari's engine, takes its picture and updates DZG. Nobody edits those results by hand; they live on the branch `apps-data`.
3. Wait for that run and read its log. A test that passed before and fails now is your bug: fix it before you tell him it is done.
4. Update the app's entry in `dzg/apps.json` if it changed: `version`, `stage`, `next`, `store`, `test`. Everything in there must be true today.
5. An app that does not live in this repo (Marea) has no automatic build: change its `version`, `updated` and `log` by hand, the same day.

`store` values are `done`, `wip` or `no`, with a short reason. `iphone` and `phone` are `done` only after he says he tried it on a real one. `covered` marks an automatic test that the store edition already passes, with the reason.

Stages: `building` not usable yet · `beta` he can test it from its link · `testing` on TestFlight or Google's internal test · `review` sent · `live` on the store · `bench` not going to the store for now.

## When he sends a test report
It starts with "DZG test:". For each ✗ and each problem in the notes, open one issue here with the label `app:<id>` and a title he would understand. Wishes get the label `idea` too. They show up in DZG by themselves. Then fix them, oldest first, and close them from the commit. Issues are public: no private details.

## A new app
Add it to `dzg/apps.json` with 3 to 6 things to test, an icon at `dzg/icons/<id>.png` (1024 px, square, no transparency) and a 256 px copy at `dzg/icons/<id>-s.jpg`. Create the label `app:<id>`. Use `paths` for the files that belong to it.

## Getting to the stores
The full plan is on DANBOT, in the folder Apps and Games, as "App stores plan". Read it before any store work. In short:
- Same route for all: the finished web app inside Capacitor, built for iPhone and Android by GitHub Actions, as México en vuelo already does.
- An app is ready to send when its whole checklist is green. Bundle everything inside (fonts too), text fields at 16 px or more, buttons at 44 px, icon at 1024 px.
- An app ID cannot change after the first upload. Apple rejects web pages in a box and near copies: each app needs something of its own.
- When the developer accounts exist: every push to an app at stage `testing` uploads a new TestFlight and Google internal test build by itself. Keys go in GitHub secrets, never in files.
- Paying, accepting terms, verifying identity and sending an app to review need his yes each time.

## Working with him
He is on his phone, far from DANBOT. Do the work, publish it, check the live page, then tell him in a few plain lines. Don't send him files to import or steps to do. Don't ask for what is already written here, in the plan or in another chat. GitHub is already connected: add this repo to the chat, never ask him to log in.

## pulse
`pulse.html` shows the numbers of his YouTube and TikTok accounts. The workflow `pulse` refreshes them every 3 hours on the branch `pulse-data`. Code: `.github/pulse/collect.mjs`.
