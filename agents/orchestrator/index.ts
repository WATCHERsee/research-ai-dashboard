import { runResearcher } from '../researcher/index.js';
import { runAnalyzer } from '../analyzer/index.js';
import { runReviewer } from '../reviewer/index.js';
import type { FinalReport } from '../reviewer/index.js';

export async function runResearchCrew(topic: string): Promise<FinalReport> {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`  Research Crew — Topic: "${topic}"`);
  console.log(`${'='.repeat(60)}`);

  const research = await runResearcher(topic);

  if (research.articles.length === 0) {
    throw new Error(`No articles found for topic: "${topic}"`);
  }

  const analysis = await runAnalyzer(research);
  const report = await runReviewer(research, analysis);

  console.log(`[Orchestrator] Report ready: "${report.headline}"`);
  return report;
}
