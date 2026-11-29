/* Check every free OpenRouter model against the game's real question prompt.
   Reads KEY or VITE_AI_KEY from .env and never prints it. Run:
     node scripts/check-free-models.mjs
   This is a development tool; it is not part of the browser bundle. */
import { readFileSync } from 'node:fs';

function readEnv() {
  try {
    const text = readFileSync(new URL('../.env', import.meta.url), 'utf8');
    const out = {};
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
    return out;
  } catch (e) {
    return {};
  }
}

const key = process.env.VITE_AI_KEY || process.env.KEY || readEnv().VITE_AI_KEY || readEnv().KEY;
if (!key) {
  console.error('No KEY or VITE_AI_KEY in .env');
  process.exit(1);
}

globalThis.PM = {};
await import('../src/prompts.js');
const system = PM.prompts.questionSystem;
const user = PM.prompts.questionBatch({
  topic: 'int', tier: 'novice', target: 0.85, used: [], codes: []
});

const listRes = await fetch('https://openrouter.ai/api/v1/models');
const list = await listRes.json();
const free = (list.data || []).filter((m) => String(m.id).endsWith(':free'));
console.log('free models:', free.map((m) => m.id).join(', '));

function parse(raw) {
  let text = String(raw || '').trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const parsed = JSON.parse(text);
  const questions = Array.isArray(parsed) ? parsed : parsed.questions;
  if (!Array.isArray(questions)) throw new Error('no questions array');
  const kinds = questions.map((q) => q && q.kind).sort().join(',');
  if (!questions.length) throw new Error('empty questions');
  return { count: questions.length, kinds };
}

for (const model of free) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model.id,
        temperature: 0.75,
        max_tokens: 4000,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ]
      })
    });
    const text = await res.text();
    const ms = Date.now() - started;
    if (!res.ok) {
      let detail = text.slice(0, 100).replace(/\s+/g, ' ');
      try { detail = JSON.parse(text).error.message; } catch (e) {}
      console.log('FAIL', model.id, 'HTTP', res.status, ms + 'ms', detail);
      continue;
    }
    const data = JSON.parse(text);
    const raw = data.choices && data.choices[0] && data.choices[0].message &&
      data.choices[0].message.content;
    const shape = parse(raw);
    console.log('PASS', model.id, ms + 'ms', shape.count + ' questions', shape.kinds);
  } catch (error) {
    const ms = Date.now() - started;
    console.log('FAIL', model.id, ms + 'ms', String(error && error.message || error));
  } finally {
    clearTimeout(timer);
  }
}
