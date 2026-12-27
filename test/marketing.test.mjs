import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBrief, sampleDraft, generateDraft, extractDraft } from '../marketing.mjs';

const brief = {
  product: { name: 'Example', description: 'A sample product.', audience: 'Creators' },
  channel: 'Instagram', goal: 'Awareness', tone: 'Friendly', notes: ''
};
test('validates and normalizes briefs', () => {
  assert.equal(validateBrief({ ...brief, product: { ...brief.product, name: ' Example ' } }).product.name, 'Example');
  assert.throws(() => validateBrief({ ...brief, channel: 'Unknown' }));
  assert.throws(() => validateBrief({ ...brief, product: {} }));
});
test('template mode works without a key', async () => {
  const result = await generateDraft(validateBrief(brief));
  assert.equal(result.mode, 'template');
  assert.match(result.draft.body, /Example/);
  assert.deepEqual(sampleDraft({ ...brief, channel: 'Email' }).hashtags, []);
});
test('AI mode sends a structured request and parses the response', async () => {
  const draft = sampleDraft(brief);
  const result = await generateDraft(brief, {
    apiKey: 'test-key', model: 'test-model',
    fetcher: async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      const body = JSON.parse(options.body);
      assert.equal(body.model, 'test-model');
      assert.equal(body.text.format.type, 'json_schema');
      assert.deepEqual(JSON.parse(body.input), brief);
      return { ok: true, json: async () => ({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(draft) }] }] }) };
    }
  });
  assert.equal(result.mode, 'ai');
  assert.deepEqual(result.draft, draft);
});
test('invalid or failed AI responses are rejected', async () => {
  assert.throws(() => extractDraft({ output: [] }));
  await assert.rejects(generateDraft(brief, { apiKey: 'test', fetcher: async () => ({ ok: false }) }));
});
