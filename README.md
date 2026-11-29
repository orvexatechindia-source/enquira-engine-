# Enquira: UK MVP demo

Enquira is the AI layer for clinics that keep their own CRM (demo connection: Pabau). This repository is a working MVP demo for UK clinics, built with Next.js. It uses a fictional clinic, Lumière Skin & Hair Clinic in Marylebone, London, and no real patient data.

## What's real and what's simulated

| Real | Simulated |
|---|---|
| A Next.js app with a page address for every screen (`/inbox`, `/appointments` …) and a working Back button | Patients, calls and payments (sample data) |
| An AI drafting API (`/api/ai/draft`): Claude writes drafts when `ANTHROPIC_API_KEY` is set; otherwise drafts come from the clinic's approved facts | WhatsApp, phone lines, Stripe and the Pabau connection |
| Safety checks in code before any AI call: emergencies (999 or A&E), under-18 requests for fillers or anti-wrinkle injections, medical questions, complaints | The AI voice receptionist call (a scripted transcript) |
| A person approves every AI reply before it's sent | |
| The demo's state saved in the browser for six hours; "Reset demo" starts again | |

Visitors can type into **Try it: write as a patient** in the tour panel to see a real draft for their own question.

## Designed for laptops and tablets

- **Laptop:** three panes in the Inbox (conversations, thread, patient details), Ctrl or Cmd + K search, keyboard shortcuts.
- **Tablet, landscape:** the navigation folds to icons; the Inbox shows conversations and the thread, with patient details sliding over on demand.
- **Tablet, portrait and phone:** one pane at a time, with a Back button and a swipe from the left edge; a bottom tab bar within thumb reach.
- **Touch:** every button and field is at least 44 px tall on touch screens.
- **Motion:** screens fade into each other, drawers slide, new messages and AI drafts glide in, and Home's numbers count up once. Everything stays under 250 ms and switches off for anyone who turns on reduced motion.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy to Vercel

1. Push it to GitHub: `./push.sh` (Mac or Linux) or `.\push.ps1` (Windows). You need Git and the GitHub CLI signed in with `gh auth login`.
2. In Vercel, import the repository, or open your existing project (enquira.vercel.app) and connect this repository under Settings › Git. `vercel.json` tells Vercel it's a Next.js app.
3. Optional settings under Settings › Environment Variables:

| Variable | What it does |
|---|---|
| `ANTHROPIC_API_KEY` | Turns on real Claude drafts. Without it, drafts come from the approved facts. |
| `ANTHROPIC_MODEL` | The Claude model to use. Defaults to `claude-sonnet-5-5`. |
| `NEXT_PUBLIC_OTHER_DEMO_URL` | Shows a link to the EnquiraCRM demo in the top ribbon. |
| `NEXT_PUBLIC_PRODUCT` | `engine` (Enquira) or `full` (EnquiraCRM). This repository defaults to `engine`. |

`/api/health` shows whether real AI drafting is on. Search engines are told not to index the demo.

## How it's built

- `app/[[...slug]]/page.js`: every address renders the app; the engine chooses the screen from the URL.
- `lib/engine.js`: the demo engine (screens, sample data, tours, safety checks).
- `app/api/ai/draft/route.js`: the drafting API, with the safety checks and the UK rules given to the model.
- `components/shell.js` and `app/globals.css`: the frame and the Enquira design system.

## UK rules shown in the demo

UK GDPR and PECR consent, the CAP Code (no promotion of prescription-only medicines, no cosmetic ads aimed at under-18s), GMC guidance on cosmetic offers, the Botulinum Toxin and Cosmetic Fillers (Children) Act 2021, the DMCC Act 2024 on reviews, a 14-day cooling-off period before hair transplant surgery, 999 and A&E for emergencies, and AI hosting in AWS London. Have your compliance adviser review the wording before clinics rely on it.
