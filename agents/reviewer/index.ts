import { deepseekClient, DEEPSEEK_MODEL } from '../shared/deepseek_client.js';
import type { Analysis } from '../analyzer/index.js';
import type { ResearchResult } from '../researcher/index.js';

export interface FinalReport {
  topic: string;
  headline: string;
  body: string;
  sources: { title: string; url: string; source: string }[];
  generated_at: string;
}

export async function runReviewer(research: ResearchResult, analysis: Analysis): Promise<FinalReport> {
  console.log('[Reviewer] Formatting final report...');

  const prompt = `You are a tech newsletter editor. Polish this research into a clean, engaging brief.

TOPIC: ${research.topic}
SUMMARY: ${analysis.summary}
KEY INSIGHTS: ${analysis.key_insights.join(' | ')}
TRENDS: ${analysis.trends.join(' | ')}
SENTIMENT: ${analysis.sentiment}

Write a punchy 1-line HEADLINE for this brief. Then write the BODY as 2-3 short paragraphs (max 150 words total). Be direct, informative, no fluff.

Respond with ONLY this JSON:
{
  "headline": "one punchy headline here",
  "body": "paragraph 1\\n\\nparagraph 2\\n\\nparagraph 3"
}`;

  const response = await deepseekClient.chat.completions.create({
    model: DEEPSEEK_MODEL,
    max_tokens: 400,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });

  const text = response.choices[0].message.content ?? '{}';
  const raw = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim());

  return {
    topic: research.topic,
    headline: raw.headline ?? research.topic,
    body: raw.body ?? analysis.summary,
    sources: research.articles.slice(0, 5).map(a => ({
      title: a.title,
      url: a.url,
      source: a.source,
    })),
    generated_at: new Date().toISOString(),
  };
}
