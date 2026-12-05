# Putting GuardHer online (Render, free)

The server also serves the website, so you deploy **one** service and get
**one** web address. Phones open that address and install the app from it.

## 1. Push your latest code to GitHub

```
git add .
git commit -m "Ready to deploy"
git push
```

(`server/.env` with your Gemini key is NOT uploaded; that's correct.)

## 2. Create the service on Render

1. Go to https://render.com and sign in with GitHub.
2. **New → Web Service** → pick the `Her` repository.
3. Fill in:
   - **Root Directory:** leave empty
   - **Runtime:** Node
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Instance type:** Free
4. Under **Environment Variables** add the same values as your `server/.env`:
   - `GEMINI_API_KEY` = your key
   - `GEMINI_MODELS` = (only if you set it in `.env`)
5. Click **Create Web Service** and wait for "Live" (a few minutes).

You get an address like `https://her-xxxx.onrender.com`. Open it on a phone:

- **Android (Chrome):** menu ⋮ → **Install app** / **Add to Home screen**
- **iPhone (Safari):** Share → **Add to Home Screen**

## Before the demo

- The free plan **sleeps after ~15 minutes** without visitors; the first visit
  then takes about 50 seconds. Open the address a minute before you present.
- Open the installed app once with internet so it saves itself for offline use.

## Working on your laptop (unchanged)

Two terminals, as before:

```
cd server && npm run dev
cd client && npm run dev
```

To test the online setup on your laptop instead:
`npm run build` then `npm start` in the `Her` folder, and open http://localhost:5000
