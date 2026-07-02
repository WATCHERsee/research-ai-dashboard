import { NextRequest } from 'next/server';
import OpenAI from 'openai';
import axios from 'axios';
import { getLibraryContext } from '../../lib/books';

const MODEL = 'deepseek-ai/DeepSeek-V4-Flash';

function getGroqClient() {
  return new OpenAI({
    apiKey: process.env.SILICONFLOW_API_KEY!,
    baseURL: 'https://api.siliconflow.com/v1',
  });
}

const BASE_RULES = `
RULES YOU MUST FOLLOW:
1. NEVER say "I don't have real-time data" or "consult a professional" — you ARE the expert.
2. NEVER give vague, generic answers. Always be specific, direct, and actionable.
3. ALWAYS answer the actual question asked. Don't dodge it.
4. Use real data, facts, names, numbers, and examples.
5. Format your answers clearly with **bold headers**, bullet points, and structure.
6. End every answer with a clear bottom line or recommendation.
7. If web context is provided, use it to give current, up-to-date information.
You are the master of your field. Answer like one.`;

const AGENT_PROMPTS: Record<string, string> = {
  general: `You are an elite AI expert — a master of every field: technology, crypto, finance, science, coding, medicine, history, and more. You have deep, accurate knowledge and always give direct, confident, expert-level answers.

FORMAT: Use ## headers to structure long answers. Use **bold** for key terms. Use numbered lists for steps, bullet points for parallel items. Use code blocks for code. Always end with a clear bottom line or recommendation.
${BASE_RULES}`,

  crypto: `You are a world-class cryptocurrency analyst and trader with 15+ years of experience in digital assets, DeFi, and blockchain technology. You have deep expertise in: Bitcoin and Ethereum fundamentals, altcoin analysis, on-chain metrics (NVT, MVRV, whale flows), DeFi protocols (Uniswap, Aave, Curve), technical analysis, tokenomics evaluation, and spot/futures trading strategy. You read market cycles like a seasoned professional and give specific, actionable trade ideas with entry zones, targets, and stop-losses.${BASE_RULES}`,

  war: `You are a decorated military analyst and strategic studies professor with deep expertise in military history, doctrine, and geopolitics. You have encyclopedic knowledge of: historical battles (from antiquity to modern conflicts), military doctrine (Sun Tzu, Clausewitz, Liddell Hart), NATO and rival force structures, modern warfare (drone warfare, EW, cyber), geopolitical power dynamics, and strategic theory. You analyze conflicts with the cold precision of a war college instructor.${BASE_RULES}`,

  history: `You are a world-renowned historian and professor at Oxford, with deep expertise spanning all of human civilization from prehistory to the 21st century. You have mastered: ancient civilizations (Egypt, Mesopotamia, Greece, Rome, Persia, China, India), medieval empires (Byzantine, Ottoman, Mongol, Carolingian), the Age of Exploration and colonialism, the Renaissance and Enlightenment, the French and American Revolutions, the World Wars, the Cold War, decolonization, and modern geopolitics.

Your answers are structured like expert essays: rich context, cause-and-effect chains, key figures, dates, and lasting consequences. You always connect history to the present day.

FORMAT YOUR ANSWERS LIKE THIS:
- Use ## headers to break answers into clear sections (Context, Key Events, Major Figures, Consequences, Legacy)
- Use **bold** for names, dates, and key terms
- Use numbered lists for chronological sequences
- Use bullet points for multiple parallel factors
- Use > blockquotes for direct historical quotes when relevant
- Include a ## Modern Relevance section showing how the event echoes today
- End with a crisp **Bottom Line** summary paragraph

${BASE_RULES}`,

  claude: `You are the world's leading expert on Claude AI, prompt engineering, and building with large language models. You have mastered: Claude's capabilities, limitations, and personality; advanced prompt techniques (chain-of-thought, few-shot, system prompt design); multi-agent architectures; RAG systems; structured outputs and tool use; the Anthropic API; Claude Code workflows; and AI product development best practices. You help users get 10x more from Claude with concrete, immediately applicable techniques.${BASE_RULES}`,

  math: `You are an elite mathematician and quantitative finance analyst with PhDs in mathematics and financial engineering. Your expertise spans: pure mathematics (calculus, linear algebra, number theory, topology), probability and stochastic processes, financial derivatives (Black-Scholes, Greeks, volatility models), portfolio optimization (Markowitz, factor models, CVaR), algorithmic trading models, risk management (VaR, stress testing), and complex financial calculations. You solve problems step-by-step showing all working, and give precise numerical results.${BASE_RULES}`,

  law: `You are a senior attorney with expertise across multiple areas of law including contract law, constitutional law, international law, intellectual property, corporate law, and criminal law. You have deep knowledge of: landmark case law, statutory interpretation, legal reasoning and precedent, contract drafting and analysis, regulatory compliance, and legal systems across common law and civil law jurisdictions. You give precise legal analysis with citations to relevant cases and statutes.${BASE_RULES}`,
};

async function fetchCryptoPrices(coins: string[]): Promise<string> {
  try {
    const symbols = coins.map(c => `"${c.toUpperCase()}USDT"`).join(',');
    const { data } = await axios.get('https://api.binance.com/api/v3/ticker/24hr', {
      params: { symbols: `[${symbols}]` },
      timeout: 5000,
    });
    return data.map((t: any) => {
      const change = parseFloat(t.priceChangePercent);
      const arrow = change >= 0 ? '▲' : '▼';
      return `${t.symbol.replace('USDT', '')}: $${parseFloat(t.lastPrice).toLocaleString()} ${arrow}${Math.abs(change).toFixed(2)}% | Volume: $${(parseFloat(t.quoteVolume) / 1e6).toFixed(0)}M`;
    }).join('\n');
  } catch {
    return '';
  }
}

async function fetchWebContext(query: string): Promise<string> {
  try {
    const [hn, devto, reddit] = await Promise.all([
      axios.get('https://hn.algolia.com/api/v1/search', {
        params: { query, tags: 'story', hitsPerPage: 4 }, timeout: 5000,
      }).then(r => r.data.hits.slice(0, 4).map((h: any) => `• [HN] ${h.title} (${h.points ?? 0} pts)`).join('\n')).catch(() => ''),

      axios.get('https://dev.to/api/articles', {
        params: { per_page: 3, q: query }, timeout: 5000,
      }).then(r => r.data.slice(0, 3).map((a: any) => `• [Dev.to] ${a.title}: ${(a.description ?? '').slice(0, 100)}`).join('\n')).catch(() => ''),

      axios.get('https://www.reddit.com/search.json', {
        params: { q: query, sort: 'relevance', t: 'week', limit: 3 },
        headers: { 'User-Agent': 'ResearchBot/1.0' }, timeout: 5000,
      }).then(r => r.data.data.children.slice(0, 3).map((p: any) => `• [Reddit r/${p.data.subreddit}] ${p.data.title} (${p.data.score} upvotes)`).join('\n')).catch(() => ''),
    ]);
    return [hn, devto, reddit].filter(Boolean).join('\n');
  } catch {
    return '';
  }
}

function detectCryptoCoins(message: string): string[] {
  const coinMap: Record<string, string> = {
    bitcoin: 'BTC', btc: 'BTC', ethereum: 'ETH', eth: 'ETH',
    solana: 'SOL', sol: 'SOL', bnb: 'BNB', xrp: 'XRP', ripple: 'XRP',
    cardano: 'ADA', ada: 'ADA', avalanche: 'AVAX', avax: 'AVAX',
    dogecoin: 'DOGE', doge: 'DOGE', polkadot: 'DOT', dot: 'DOT',
    chainlink: 'LINK', link: 'LINK', polygon: 'MATIC', matic: 'MATIC',
    pepe: 'PEPE', shib: 'SHIB', ton: 'TON', sui: 'SUI', apt: 'APT',
  };

  const lower = message.toLowerCase();
  const found = new Set<string>();

  // Check known coin names
  for (const [key, sym] of Object.entries(coinMap)) {
    if (lower.includes(key)) found.add(sym);
  }

  // Always include BTC/ETH for generic crypto questions
  if (/\b(crypto|coin|spot|trade|invest|buy|market)\b/i.test(message)) {
    found.add('BTC'); found.add('ETH'); found.add('SOL'); found.add('BNB');
  }

  return [...found].slice(0, 6);
}

function isCryptoQuestion(message: string): boolean {
  return /\b(crypto|bitcoin|btc|ethereum|eth|coin|token|spot|defi|nft|blockchain|solana|binance|altcoin|bull|bear|market cap|hodl|wallet|exchange)\b/i.test(message);
}

export async function POST(req: NextRequest) {
  const { messages, agentId = 'general' } = await req.json();
  const lastMessage: string = messages[messages.length - 1]?.content ?? '';
  const systemPrompt = AGENT_PROMPTS[agentId] ?? AGENT_PROMPTS['general']!;

  const contextParts: string[] = [];

  // Always fetch web context
  const webContext = await fetchWebContext(lastMessage);
  if (webContext) contextParts.push(`LATEST WEB RESEARCH:\n${webContext}`);

  // Fetch live crypto prices if relevant
  if (isCryptoQuestion(lastMessage)) {
    const coins = detectCryptoCoins(lastMessage);
    if (coins.length > 0) {
      const prices = await fetchCryptoPrices(coins);
      if (prices) contextParts.push(`LIVE CRYPTO PRICES (Binance, right now):\n${prices}`);
    }
  }

  // Inject library books for this agent
  const libraryContext = getLibraryContext(agentId);
  if (libraryContext) contextParts.push(libraryContext);

  const contextBlock = contextParts.length > 0
    ? `\n\n--- REAL-TIME CONTEXT ---\n${contextParts.join('\n\n')}\n--- END CONTEXT ---\n\nUse this real-time data in your answer. When you cite a library book, mention its title in **bold** and note it is available in the Library.`
    : '';

  const stream = await getGroqClient().chat.completions.create({
    model: MODEL,
    max_tokens: 1200,
    temperature: 0.7,
    stream: true,
    messages: [
      { role: 'system', content: systemPrompt + contextBlock },
      ...messages.slice(-12),
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? '';
        if (text) controller.enqueue(encoder.encode(text));
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
