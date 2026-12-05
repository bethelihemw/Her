# 🛡️ GuardHer

**A calculator-disguised safety app that helps women in Ethiopia spot online abuse, keep tamper-proof evidence, take harmful content down, and privately reach trusted help.**

Built for the **BRUH-Enat Women's Tech Innovation Hackathon 2026** (ብሩህ እናት) · Theme: *Her Safety, Our Innovation: Building Safer Futures*
**Track 3: Protecting Women Online**: online harassment, threats, sextortion and image-based abuse.

> ⚠️ **Prototype.** All data in this project is synthetic or fictional. No real survivor information was collected, uploaded or processed. The professionals in the app are invented demo accounts.

---

## Why

58% of women in Ethiopia who experienced physical or sexual violence never sought help or told anyone (EDHS 2024–2025). Online abuse makes this worse: the abuser may check her phone, she has no proof that holds up, and she doesn't know how to report.

GuardHer is built around one journey:

**She receives a threat → GuardHer detects it → she saves tamper-proof evidence → she takes it down → she privately shares that evidence with someone who can act on it**, without anyone finding the app.

## Features

| | Feature | What she gets |
|---|---|---|
| 🧮 | **Calculator disguise** | The app looks and works like a normal calculator. Type `1234` and press `=` to open it. |
| 🔍 | **Check a message** | Paste a message **or upload a screenshot**. AI says if it is harassment, a threat, sextortion, hate speech or an insult, how serious it is, and what she can do, in her language. Urgent results show the 991 police and 7711 helpline numbers. |
| 🔒 | **Evidence vault** | Text and screenshots saved **only on her phone**, encrypted with her passcode. Each item gets a SHA-256 fingerprint, and the vault exports a printable PDF evidence report. |
| 📢 | **Report & take down** | Step-by-step reporting and takedown guides for Telegram, Facebook, TikTok, Instagram and more. |
| 🕵️ | **Fake account detector** | Scores a profile for signs of impersonation or scams and saves the result to the vault. |
| 💬 | **Get help** | Anonymous live chat with a psychologist, lawyer, police officer or support worker. She chooses which evidence to share, and the professional sees a fingerprint check proving it was not changed. |
| 👩‍⚖️ | **Professional dashboard** (`/pro`) | Professionals accept cases, chat, view shared evidence and export a PDF report. |

Every screen is available in **Amharic, Afaan Oromoo, Tigrinya and English**.

## Safety & privacy by design

- **Disguise and quick escape:** calculator camouflage, auto-lock after 2 minutes, and a **Quick exit** button (or the Escape key) that jumps to a weather search and removes the app from the Back button history.
- **Nothing readable when locked:** the vault key lives only in memory. Chats are cleared from the screen and memory when the app locks.
- **Encrypted vault:** AES-256-GCM with a key derived from her passcode (PBKDF2, 310,000 rounds) using the browser's WebCrypto. The vault never leaves the phone.
- **No account, no phone number:** each conversation has a secret key stored **inside her encrypted vault**. The server only keeps a fingerprint of that key.
- **She stays in control:** evidence leaves her phone only after she confirms who will receive it. She can delete a conversation everywhere (server and professional), and **Delete everything** also deletes all her conversations.
- **Tamper-proof evidence:** the server re-checks each shared item's SHA-256 fingerprint and shows the result to the professional.
- **Responsible AI:** the AI only labels and suggests. It shows its confidence and "this can be wrong". Messages and screenshots are checked, then forgotten. They are never stored or logged.

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router, installable web app (PWA) with offline support
- **Backend:** Node.js, Express 5
- **AI:** Google Gemini (`@google/genai`) with structured JSON output; reads text and screenshots
- **Live chat:** Server-Sent Events (no extra packages)
- **Storage:** vault in the browser (IndexedDB via localforage, encrypted); conversations in a JSON file on the server (`server/data/`, ignored by git)

## Getting started

**Requirements:** Node.js 20 or newer, and a free Gemini API key from [Google AI Studio](https://aistudio.google.com/).

1. **Clone and install**

   ```bash
   git clone https://github.com/bethelihemw/Her.git
   cd Her
   cd server && npm install
   cd ../client && npm install
   ```

2. **Add your API key**: create `server/.env`:

   ```env
   GEMINI_API_KEY=AQ.Ab8RN6Ikpiv-kPqzB44CgUSCF_l47P8LbwATyIK4YO3krE9GWg
   PORT=5000
   # Optional: models to try in order
   GEMINI_MODELS=gemini-2.5-flash
   ```

3. **Run it** in two terminals:

   ```bash
   # terminal 1
   cd server && npm run dev

   # terminal 2
   cd client && npm run dev
   ```

4. Open **http://localhost:5173**. Type `1234` and press `=` to unlock.

**Single-server mode** (what a deployment uses): from the `Her` folder run `npm run build` then `npm start`, and open http://localhost:5000.

## Demo walkthrough

1. **Unlock:** type `1234` `=` on the calculator.
2. **Check a message → Screenshot:** upload `sample-threat-chat.png` (synthetic, marked "SAMPLE – TEST DATA"). It comes back as a threat or sextortion.
3. **Save as evidence:** the vault opens with the screenshot ready. Create a passcode and save.
4. **Get help:** choose a professional, for example *Att. Hiwot Tesfaye (lawyer)*, and send a request.
5. In a second browser window open **http://localhost:5173/pro**, choose the same professional, and **Accept**.
6. Chat both ways. From her side tap 📎 to share the screenshot. The lawyer sees it with "Fingerprint checked: not changed" and can **export a PDF report**.
7. Tap **Quick exit**: the app disappears behind a weather search.

## Project structure

```
Her/
├── client/                  React app
│   ├── public/              icons, manifest, offline service worker
│   └── src/
│       ├── pages/           Check, Vault, Takedown, Help, HelpChat, ProDashboard, FakeAccountDetector…
│       ├── components/      Calculator, Layout, QuickExit, evidence + chat components
│       ├── lib/             crypto.js (vault encryption), vault.js, chatApi.js
│       └── translations*.js Amharic, Afaan Oromoo, Tigrinya, English
├── server/
│   ├── index.js             Express app, /api/check, serves the built site
│   ├── checker.js           Gemini message + screenshot classifier
│   ├── prompt.js            AI safety instructions
│   ├── chat.js              Get help: cases, messages, evidence, live updates
│   ├── store.js             saves conversations to server/data/
│   └── professionals.js     demo professionals (fictional)
└── package.json             build + start for deployment
```

## Known limits (honest status)

- **Works today:** disguise, auto-lock, quick exit, AI text and screenshot check, encrypted vault, PDF report, takedown guides, live chat with evidence sharing, fake account detector.
- **Partly:**
  - Offline mode covers the vault and guides; the AI check and chat need internet.
  - Afaan Oromoo and Tigrinya texts are drafts that need native-speaker review.
  - Professionals are demo accounts without login.
- **Not built yet:**
  - Professional sign-up and verification
  - End-to-end encrypted chat
  - A user-chosen unlock code instead of `1234`
  - SMS/USSD access
  - A local Amharic AI model, so text no longer goes to Google

## Roadmap

- **Next 30 days:** professional verification, end-to-end encryption, custom unlock code, native language review
- **Next 3 months:** pilot in Addis Ababa with a legal aid organisation, a police women and children desk, and the 7711 helpline
- **Within a year:** more regions and languages, SMS/USSD call-back for basic phones, a local Amharic model

## Need help now?

🇪🇹 **National GBV Helpline: 7711** (toll-free) · **Police: 991**

## Team

| Name | Role |

| Tsedenya Bazezew | Team leader,AI, backend developer |
| Bethelihem Wondimneh |AI, backend developer |
| Tinsae Jembere | AI, backend developer, Frontend |
| Tesfanesh|  backend developer, Frontend |

---

*Empower. Protect. Transform.*
