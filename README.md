# Toronto Selekta 🍁

A SetSelekta-style weekend event planner for Toronto.  
Claude reads blogTO, City of Toronto, and Reddit every time you hit refresh.  
Friends mark what they're down for. Coloured pills show who wants what.

---

## What you built

```
toronto-selekta/
├── api/
│   └── events.js        ← Vercel serverless function (calls Claude)
├── public/
│   └── index.html       ← The full frontend app
└── vercel.json          ← Vercel config
```

---

## Deploy in 5 steps (no coding required)

### Step 1 — Get your Anthropic API key
1. Go to **https://console.anthropic.com**
2. Sign up / log in
3. Click **API Keys** in the sidebar → **Create Key**
4. Copy the key — it starts with `sk-ant-...`
5. Keep this secret, don't share it or commit it to GitHub

---

### Step 2 — Put your code on GitHub
1. Go to **https://github.com** and sign up if you haven't
2. Click **New repository** → name it `toronto-selekta` → **Create**
3. Upload all three files (drag and drop works):
   - `api/events.js`
   - `public/index.html`
   - `vercel.json`

---

### Step 3 — Deploy to Vercel
1. Go to **https://vercel.com** and sign up with your GitHub account
2. Click **Add New Project**
3. Select your `toronto-selekta` repository → **Import**
4. Under **Root Directory**, type `public` (this tells Vercel your frontend lives there)
5. Click **Deploy** — it'll give you a live URL like `toronto-selekta.vercel.app`

---

### Step 4 — Add your API key (the secret step)
1. In your Vercel project, go to **Settings → Environment Variables**
2. Click **Add New**
3. Name: `ANTHROPIC_API_KEY`
4. Value: paste your `sk-ant-...` key
5. Make sure **Production**, **Preview**, and **Development** are all checked
6. Click **Save**
7. Go to **Deployments** → click the three dots on your latest deploy → **Redeploy**

---

### Step 5 — Update the API URL in your frontend
After deploying, your API endpoint will be:
`https://YOUR-PROJECT-NAME.vercel.app/api/events`

Open `public/index.html`, find this line near the top of the `<script>`:
```js
const API_URL = '/api/events';
```
This already works because the frontend and API are on the same domain. ✅  
You don't need to change anything.

---

## How it works

```
User hits "refresh"
        ↓
Frontend calls /api/events
        ↓
Vercel function wakes up (api/events.js)
        ↓
Calls Claude API with web_search enabled
        ↓
Claude reads: blogTO + City of Toronto + Reddit Toronto
        ↓
Returns 10–14 events as JSON
        ↓
Frontend renders events as cards with pills/dots
```

---

## Adding friends

- Type a name in the bar at the bottom → **Add**
- The first person you add is **"you"**
- Tap any event to mark yourself as down
- Coloured pills show names when ≤3 people chose it
- Dots show when 4+ people chose it (so it doesn't overflow)

---

## Customising the prompt

Want different event types or sources? Open `api/events.js` and edit the `prompt` variable.  
For example, add "Eventbrite Toronto" or "NOW Magazine Toronto" to the sources list.

---

## Costs

| Service | Cost |
|---|---|
| Vercel | Free (hobby tier) |
| Anthropic API | ~$0.003 per refresh (basically free) |
| Total | ~$0 |

---

## Local dev (optional)

If you want to test locally before deploying:

```bash
npm install -g vercel
vercel dev
```

Then open http://localhost:3000 in your browser.
Set your API key in a `.env.local` file:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```
