import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import axios from 'axios';

const MODEL = 'deepseek-ai/DeepSeek-V4-Flash';

function getGroqClient() {
  return new OpenAI({
    apiKey: process.env.SILICONFLOW_API_KEY!,
    baseURL: 'https://api.siliconflow.com/v1',
  });
}

// --- Researcher ---
async function researcher(topic: string) {
  const [hn, devto, reddit] = await Promise.all([
    axios.get('https://hn.algolia.com/api/v1/search', {
      params: { query: topic, tags: 'story', hitsPerPage: 5 }, timeout: 8000,
    }).then(r => r.data.hits.map((h: any) => ({
      title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      source: 'Hacker News', snippet: `${h.points ?? 0} points`,
    }))).catch(() => []),

    axios.get('https://dev.to/api/articles', {
      params: { per_page: 5, q: topic }, timeout: 8000,
    }).then(r => r.data.map((a: any) => ({
      title: a.title, url: a.url, source: 'Dev.to', snippet: a.description ?? '',
    }))).catch(() => []),

    axios.get('https://www.reddit.com/search.json', {
      params: { q: topic, sort: 'relevance', t: 'month', limit: 4 },
      headers: { 'User-Agent': 'ResearchBot/1.0' }, timeout: 8000,
    }).then(r => r.data.data.children.map((p: any) => ({
      title: p.data.title,
      url: `https://reddit.com${p.data.permalink}`,
      source: `Reddit r/${p.data.subreddit}`,
      snippet: `${p.data.score} upvotes`,
    }))).catch(() => []),
  ]);

  return [...hn, ...devto, ...reddit].filter((a: any) => a.title && a.url).slice(0, 12);
}

// --- Analyzer ---
async function analyzer(topic: string, articles: any[]) {
  const list = articles.map((a, i) =>
    `${i + 1}. [${a.source}] ${a.title}\n   ${a.snippet}`
  ).join('\n\n');

  const res = await getGroqClient().chat.completions.create({
    model: MODEL, max_tokens: 600,
    response_format: { type: 'json_object' },
    messages: [{ role: 'user', content: `Analyze these articles about "${topic}" and respond ONLY with this JSON:
{"summary":"2-3 sentence overview","key_insights":["insight 1","insight 2","insight 3","insight 4"],"trends":["trend 1","trend 2","trend 3"],"action_items":["action 1","action 2","action 3"],"sentiment":"positive"}
sentiment must be: positive | neutral | negative | mixed

ARTICLES:\n${list}` }],
  });
  return JSON.parse(res.choices[0].message.content ?? '{}');
}

// --- Reviewer ---
async function reviewer(topic: string, analysis: any) {
  const res = await getGroqClient().chat.completions.create({
    model: MODEL, max_tokens: 400,
    response_format: { type: 'json_object' },
    messages: [{ role: 'user', content: `Write a tech newsletter brief for topic: "${topic}".
Summary: ${analysis.summary}
Insights: ${analysis.key_insights?.join(' | ')}
Respond ONLY with: {"headline":"punchy one-liner","tldr":"one sentence takeaway","body":"2 short paragraphs max 100 words"}` }],
  });
  return JSON.parse(res.choices[0].message.content ?? '{}');
}

export async function POST(req: NextRequest) {
  try {
    const { topic } = await req.json();
    if (!topic?.trim()) return NextResponse.json({ error: 'Topic is required' }, { status: 400 });

    const articles = await researcher(topic.trim());
    if (!articles.length) return NextResponse.json({ error: 'No articles found for this topic' }, { status: 404 });

    const [analysis, review] = await Promise.all([
      analyzer(topic, articles),
      Promise.resolve(null), // start sequentially
    ]);
    const polished = await reviewer(topic, analysis);

    return NextResponse.json({
      topic,
      headline: polished.headline ?? topic,
      tldr: polished.tldr ?? analysis.summary,
      body: polished.body ?? analysis.summary,
      key_insights: analysis.key_insights ?? [],
      trends: analysis.trends ?? [],
      action_items: analysis.action_items ?? [],
      sentiment: analysis.sentiment ?? 'neutral',
      sources: articles.slice(0, 6),
      generated_at: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
