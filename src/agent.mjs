import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { evaluate, makeSyntheticSeries } from './workflow.mjs';

const corpus = JSON.parse(readFileSync(new URL('../docs/evidence.json', import.meta.url), 'utf8'));
const citations = (cards) => cards.map(({ id, title, text, source }) => ({ id, title, text, source }));
const noEvidence = (reason) => ({ status: 'no_evidence', reason, citations: [] });

export const tool = {
  name: 'public_research_demo',
  description: 'Retrieve evidence about this synthetic demo or run its deterministic evaluation. No external or private data.',
  inputSchema: {
    oneOf: [
      { type: 'object', required: ['action', 'question'], additionalProperties: false,
        properties: { action: { const: 'ask' }, question: { type: 'string', minLength: 1, maxLength: 200 } } },
      { type: 'object', required: ['action'], additionalProperties: false,
        properties: { action: { const: 'evaluate_demo' } } }
    ]
  }
};

export function callTool(args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    throw new TypeError('Provide one JSON object');
  }
  if (args.action === 'evaluate_demo' && Object.keys(args).length === 1) {
    return { status: 'ok', result: evaluate(makeSyntheticSeries(), 15), citations: citations(corpus) };
  }
  if (args.action !== 'ask' || Object.keys(args).length !== 2 ||
      typeof args.question !== 'string' || !args.question.trim() || args.question.length > 200) {
    throw new TypeError('Expected ask with a question, or evaluate_demo without other fields');
  }
  const question = args.question.normalize('NFKC').trim().toLowerCase();
  if (/实盘|内部|私有|策略|持仓|收益|密钥|个人资料|proprietary|private|secret|live trading|portfolio|return[s]?\b/u.test(question)) {
    return noEvidence('The public corpus contains no such evidence.');
  }
  const matches = corpus.map((card) => ({
    card, score: card.tags.filter((tag) => question.includes(tag)).length
  })).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.card.id.localeCompare(b.card.id));
  if (!matches.length) return noEvidence('No matching evidence in the public corpus.');
  const sources = citations(matches.slice(0, 2).map(({ card }) => card));
  return { status: 'ok', answer: sources.map(({ id, text }) => `${text} [${id}]`).join(' '), citations: sources };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv[2] === '--schema') console.log(JSON.stringify(tool, null, 2));
    else console.log(JSON.stringify(callTool(JSON.parse(readFileSync(0, 'utf8'))), null, 2));
  } catch (err) {
    console.error(JSON.stringify({ status: 'invalid_input', reason: err.message }));
    process.exitCode = 1;
  }
}
