import OpenAI from 'openai';
import { env } from '../../config/env.js';

export const deepseekClient = new OpenAI({
  apiKey: env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

export const DEEPSEEK_MODEL = 'llama-3.3-70b-versatile';

export function enforceTokenBudget(messages: Array<{ role: string; content: string }>, maxTokens: number): void {
  const estimated = Math.ceil(JSON.stringify(messages).length / 4);
  if (estimated > maxTokens) {
    throw new Error(`Context budget exceeded: ~${estimated} estimated tokens > ${maxTokens} limit`);
  }
}
