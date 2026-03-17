# AI Utility Box 2026 — 100+ AI Tools

## ⚡ Quick Start (3 steps)

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Anthropic API key
Open `.env.local` and replace the placeholder:
```
ANTHROPIC_API_KEY=sk-ant-YOUR_REAL_KEY_HERE
```
Get a free key at: https://console.anthropic.com

### 3. Run the app
```bash
npm run dev
```

Then open **http://localhost:3000** in your browser. That's it!

---

## File Structure
```
ai-utility-box/
├── app/
│   ├── api/generate/route.js   ← AI API endpoint
│   ├── data/tools.js           ← All 100 tool definitions
│   ├── globals.css             ← Global styles
│   ├── layout.js               ← HTML layout + fonts
│   └── page.js                 ← Main app UI
├── .env.local                  ← Your API key (never commit this!)
├── next.config.js
└── package.json
```

## Deploy to Vercel (free)
```bash
npm install -g vercel
vercel
```
Add ANTHROPIC_API_KEY in Vercel dashboard → Settings → Environment Variables.

## Notes
- Built with Next.js 14 App Router
- Uses claude-haiku-4-5 for fast, cheap responses
- All 100 tools share one API route — easy to extend
