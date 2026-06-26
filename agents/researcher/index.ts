import axios from 'axios';

export interface Article {
  title: string;
  url: string;
  source: string;
  snippet: string;
  points?: number;
}

export interface ResearchResult {
  topic: string;
  articles: Article[];
  fetched_at: string;
}

async function searchHackerNews(topic: string): Promise<Article[]> {
  try {
    const { data } = await axios.get('https://hn.algolia.com/api/v1/search', {
      params: { query: topic, tags: 'story', hitsPerPage: 5 },
      timeout: 8000,
    });
    return (data.hits ?? []).map((h: any) => ({
      title: h.title ?? '',
      url: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`,
      source: 'Hacker News',
      snippet: h.story_text ? h.story_text.slice(0, 200) : `${h.points ?? 0} points, ${h.num_comments ?? 0} comments`,
      points: h.points ?? 0,
    }));
  } catch {
    return [];
  }
}

async function searchDevTo(topic: string): Promise<Article[]> {
  try {
    const tag = topic.toLowerCase().replace(/\s+/g, '');
    const { data } = await axios.get('https://dev.to/api/articles', {
      params: { tag, per_page: 5, top: 7 },
      timeout: 8000,
    });
    if (!data?.length) {
      const { data: data2 } = await axios.get('https://dev.to/api/articles', {
        params: { q: topic, per_page: 5 },
        timeout: 8000,
      });
      return (data2 ?? []).map((a: any) => ({
        title: a.title ?? '',
        url: a.url ?? '',
        source: 'Dev.to',
        snippet: a.description ?? '',
      }));
    }
    return data.map((a: any) => ({
      title: a.title ?? '',
      url: a.url ?? '',
      source: 'Dev.to',
      snippet: a.description ?? '',
    }));
  } catch {
    return [];
  }
}

async function searchReddit(topic: string): Promise<Article[]> {
  try {
    const { data } = await axios.get(`https://www.reddit.com/search.json`, {
      params: { q: topic, sort: 'relevance', t: 'month', limit: 5 },
      headers: { 'User-Agent': 'TechResearcher/1.0' },
      timeout: 8000,
    });
    const posts = data?.data?.children ?? [];
    return posts.map((p: any) => ({
      title: p.data.title ?? '',
      url: `https://reddit.com${p.data.permalink}`,
      source: `Reddit r/${p.data.subreddit}`,
      snippet: p.data.selftext ? p.data.selftext.slice(0, 200) : `${p.data.score} upvotes`,
      points: p.data.score,
    }));
  } catch {
    return [];
  }
}

export async function runResearcher(topic: string): Promise<ResearchResult> {
  console.log(`[Researcher] Searching for: "${topic}"...`);
  const [hn, devto, reddit] = await Promise.all([
    searchHackerNews(topic),
    searchDevTo(topic),
    searchReddit(topic),
  ]);

  const articles = [...hn, ...devto, ...reddit]
    .filter(a => a.title && a.url)
    .slice(0, 12);

  console.log(`[Researcher] Found ${articles.length} articles (HN:${hn.length} Dev.to:${devto.length} Reddit:${reddit.length})`);

  return {
    topic,
    articles,
    fetched_at: new Date().toISOString(),
  };
}
