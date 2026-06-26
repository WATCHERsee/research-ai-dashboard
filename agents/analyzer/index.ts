import { deepseekClient, DEEPSEEK_MODEL } from '../shared/deepseek_client.js';
import type { ResearchResult } from '../researcher/index.js';

export interface Analysis {
  summary: string;
  key_insights: string[];
  trends: string[];
  action_items: string[];
  sentiment: 'positive' | 'neutral' | 'negative' | 'mixed';
}

export async function runAnalyzer(research: ResearchResult): Promise<Analysis> {
  console.log('[Analyzer] Extracting insights...');

  const articleList = research.articles
    .map((a, i) => `${i + 1}. [${a.source}] ${a.title}\n   ${a.snippet}\n   URL: ${a.url}`)
    .join('\n\n');

  const prompt = `You are a tech analyst. Analyze these articles about "${research.topic}" and extract insights.

ARTICLES:
${articleList}

Respond with ONLY this JSON (no markdown, no extra text):
{
  "summary": "2-3 sentence overview of what's happening with this topic right now",
  "key_insights": ["insight 1", "insight 2", "insight 3", "insight 4"],
  "trends": ["trend 1", "trend 2", "trend 3"],
  "action_items": ["action 1", "action 2", "action 3"],
  "sentiment": "positive"
}

sentiment must be exactly one of: positive, neutral, negative, mixed`;

  const response = await deepseekClient.chat.completions.create({
    model: DEEPSEEK_MODEL,
    max_tokens: 600,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });

  const text = response.choices[0].message.content ?? '{}';
  const raw = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim());

  return {
    summary: raw.summary ?? 'No summary available.',
    key_insights: Array.isArray(raw.key_insights) ? raw.key_insights.slice(0, 5) : [],
    trends: Array.isArray(raw.trends) ? raw.trends.slice(0, 4) : [],
    action_items: Array.isArray(raw.action_items) ? raw.action_items.slice(0, 4) : [],
    sentiment: ['positive', 'neutral', 'negative', 'mixed'].includes(raw.sentiment) ? raw.sentiment : 'neutral',
  };
}
