# Research AI Dashboard

A chat assistant that answers questions through six expert personas — crypto, military/geopolitical analysis, history, a Claude/Agent-SDK learning coach, math & finance, and law — with real-time web context and live crypto price data pulled into the conversation.

🔗 **Live demo:** <!-- TODO: deploy and add URL, none found in repo -->
📸 **Screenshot:**
<!-- TODO: add a screenshot or short GIF here -->

## What it does
- Streaming chat with a persona picker (Crypto Expert, Military & War Analyst, Historian, Claude Learning Coach, Math & Finance Analyst, Legal Expert, plus a general agent)
- Injects live context into responses: recent articles from Hacker News/Dev.to/Reddit, and live Binance prices when a message looks crypto-related
- A curated knowledge library (books/resources per persona) pulled into the system prompt so a persona can reference specific sources
- Local session history, and chat export to JSON/CSV/PDF, handled client-side
- Light/dark theme toggle (persisted to `localStorage`)
- Login/signup screens exist but are a local-only mock (no backend auth, no password hashing — details saved to `localStorage`), not a real account system yet

## Tech stack
- Next.js 16, React 19, TypeScript
- Tailwind CSS v4
- `openai` SDK, pointed at a SiliconFlow-hosted `deepseek-ai/DeepSeek-V4-Flash` endpoint (OpenAI-compatible API, not OpenAI itself)
- Axios

## Why I built this
A way to explore persona-driven chat UX — swapping system prompts and injected context per "expert" — plus streaming responses and lightweight client-side state (no database yet).

## Running locally
```bash
npm install
# requires a SiliconFlow API key
echo "SILICONFLOW_API_KEY=your_key_here" > .env.local
npm run dev
```

<!-- TODO: verify — an experimental orchestrator/researcher/analyzer/reviewer agent pipeline exists under agents/ but is not wired into any route or UI; confirm before advertising a "multi-agent" pipeline feature -->
