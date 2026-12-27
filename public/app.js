const $ = id => document.getElementById(id);
const channels = ['Instagram', 'LinkedIn', 'Email', 'Website', 'TikTok'];
const goals = ['Awareness', 'Engagement', 'Conversion', 'Launch'];
const samples = [
  { id: 'sample-1', name: 'Sample product A', description: 'Replace this example with a verified product description.', audience: '', sample: true },
  { id: 'sample-2', name: 'Sample product B', description: 'Add the features and benefits you can verify.', audience: '', sample: true }
];
function read(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}
let products = read('blox-products', samples);
let campaigns = read('blox-campaigns', []);
if (!Array.isArray(products)) products = samples;
if (!Array.isArray(campaigns)) campaigns = [];
let editing = null;
let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').style.display = 'none', 3000);
}
function persist() {
  try {
    localStorage.setItem('blox-products', JSON.stringify(products));
    localStorage.setItem('blox-campaigns', JSON.stringify(campaigns));
  } catch { toast('Browser storage is unavailable or full.'); }
}
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, action) {
  const node = el('button', text, 'secondary');
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
function option(value, label = value) {
  const node = el('option', label);
  node.value = value;
  return node;
}
channels.forEach(value => $('channel').append(option(value)));
goals.forEach(value => $('goal').append(option(value)));
function showPage(page) {
  document.querySelectorAll('.page').forEach(node => node.hidden = node.id !== page);
  document.querySelectorAll('.nav').forEach(node => node.classList.toggle('active', node.dataset.page === page));
  $('crumb').textContent = { studio: 'Campaign studio', catalog: 'Product catalog', library: 'Campaign library' }[page];
  if (page === 'catalog') renderCatalog();
  if (page === 'library') renderLibrary();
}
document.querySelectorAll('[data-page]').forEach(node => node.addEventListener('click', () => showPage(node.dataset.page)));
document.querySelectorAll('[data-go]').forEach(node => node.addEventListener('click', () => showPage(node.dataset.go)));
function renderProducts() {
  const selected = $('product').value;
  $('product').replaceChildren();
  if (products.length > 1) $('product').append(option('all', 'All products'));
  products.forEach(p => $('product').append(option(p.id, p.name + (p.sample ? ' · Sample' : ''))));
  if (!products.length) $('product').append(option('', 'Add a product first'));
  if ([...$('product').options].some(o => o.value === selected)) $('product').value = selected;
  $('generate').disabled = !products.length;
}
function resetProductForm() {
  editing = null;
  $('product-form').reset();
  $('product-form-title').textContent = 'Add a product';
  $('cancel-edit').hidden = true;
}
function renderCatalog() {
  const list = $('product-list');
  list.replaceChildren();
  if (!products.length) list.append(el('p', 'No products yet.', 'muted'));
  products.forEach(p => {
    const row = el('div', undefined, 'item');
    row.append(el('h4', p.name));
    if (p.sample) row.append(el('span', 'Sample', 'tag'));
    row.append(el('p', p.description));
    if (p.audience) row.append(el('p', 'Audience: ' + p.audience));
    const actions = el('div', undefined, 'actions');
    actions.append(button('Edit', () => {
      editing = p.id;
      $('product-name').value = p.name;
      $('product-description').value = p.description;
      $('product-audience').value = p.audience || '';
      $('product-form-title').textContent = 'Edit product';
      $('cancel-edit').hidden = false;
      $('product-name').focus();
    }), button('Delete', () => {
      if (!confirm('Delete this product from the catalog?')) return;
      products = products.filter(item => item.id !== p.id);
      if (editing === p.id) resetProductForm();
      persist(); renderProducts(); renderCatalog();
    }));
    row.append(actions); list.append(row);
  });
}
$('cancel-edit').addEventListener('click', resetProductForm);
$('product-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('product-name').value.trim();
  const description = $('product-description').value.trim();
  if (!name || !description) return toast('Enter a name and description.');
  const product = { id: editing || crypto.randomUUID(), name, description, audience: $('product-audience').value.trim(), sample: false };
  if (editing) products = products.map(p => p.id === editing ? product : p);
  else products.push(product);
  persist(); resetProductForm(); renderProducts(); renderCatalog(); toast('Product saved.');
});
let previews = [];
function draftCard(entry, saveable) {
  const card = el('div', undefined, 'draft');
  card.append(el('span', entry.productName, 'tag'), el('span', entry.channel, 'tag'), el('span', entry.mode === 'ai' ? 'AI draft' : 'Template', 'tag'));
  const headline = el('input');
  headline.value = entry.draft.headline;
  headline.maxLength = 300;
  headline.setAttribute('aria-label', 'Draft headline');
  const body = el('textarea');
  body.value = entry.draft.body;
  body.rows = 7;
  body.setAttribute('aria-label', 'Draft copy');
  const cta = el('input');
  cta.value = entry.draft.cta;
  cta.setAttribute('aria-label', 'Call to action');
  const tags = el('input');
  tags.value = entry.draft.hashtags.join(', ');
  tags.setAttribute('aria-label', 'Hashtags, comma separated');
  function sync() {
    entry.draft = { ...entry.draft, headline: headline.value, body: body.value, cta: cta.value,
      hashtags: tags.value.split(',').map(t => t.trim().replace(/^#/, '')).filter(Boolean) };
  }
  [headline, body, cta, tags].forEach(input => input.addEventListener('input', () => { sync(); if (!saveable) persist(); }));
  card.append(el('label', 'Headline'), headline, el('label', 'Copy'), body, el('label', 'Call to action'), cta,
    el('label', 'Hashtags · comma separated'), tags, el('p', entry.draft.rationale, 'muted'));
  const actions = el('div', undefined, 'actions');
  actions.append(button('Copy text', async () => {
    sync();
    const d = entry.draft;
    try { await navigator.clipboard.writeText([d.headline, d.body, d.cta, d.hashtags.map(t => '#' + t).join(' ')].filter(Boolean).join('\n\n')); toast('Copied to clipboard.'); }
    catch { toast('Clipboard unavailable. Select the text to copy it.'); }
  }));
  if (saveable) {
    const save = button('Save to library', () => {
      sync();
      campaigns.unshift({ ...structuredClone(entry), id: crypto.randomUUID(), created: new Date().toISOString() });
      persist(); save.disabled = true; save.textContent = 'Saved'; toast('Campaign saved.');
    });
    actions.append(save);
  } else actions.append(button('Delete', () => {
    if (!confirm('Delete this saved campaign?')) return;
    campaigns = campaigns.filter(c => c.id !== entry.id); persist(); renderLibrary();
  }));
  card.append(actions);
  return card;
}
function renderPreview() {
  const preview = $('preview');
  preview.className = '';
  preview.replaceChildren(...previews.map(entry => draftCard(entry, true)));
}
function renderLibrary() {
  const list = $('campaign-list');
  list.replaceChildren();
  if (!campaigns.length) list.append(el('p', 'No saved campaigns yet. Generate and save a draft in the campaign studio.', 'muted'));
  campaigns.forEach(entry => list.append(draftCard(entry, false)));
}
$('brief-form').addEventListener('submit', async event => {
  event.preventDefault();
  const chosen = $('product').value === 'all' ? products : products.filter(p => p.id === $('product').value);
  if (!chosen.length) return;
  if (chosen.some(p => p.sample)) {
    if (!confirm('This selection includes sample products. Generate sample drafts anyway?')) return;
  }
  const channel = $('channel').value, goal = $('goal').value, tone = $('tone').value, notes = $('notes').value;
  $('generate').disabled = true;
  previews = [];
  const failures = [];
  try {
    for (let i = 0; i < chosen.length; i++) {
      $('generate').textContent = 'Generating ' + (i + 1) + ' of ' + chosen.length + '…';
      const product = chosen[i];
      try {
        const response = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product, channel, goal, tone, notes }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Generation failed.');
        previews.push({ productName: product.name, channel, goal, mode: result.mode, draft: result.draft });
      } catch (error) { failures.push(product.name + ': ' + error.message); }
    }
    if (previews.length) renderPreview();
    if (failures.length) {
      if (!previews.length) {
        $('preview').className = 'error';
        $('preview').replaceChildren(el('p', 'No drafts were generated.'));
      }
      $('preview').append(el('p', failures.join('\n'), 'error'));
    }
  } finally {
    $('generate').disabled = !products.length;
    $('generate').textContent = '✦  Generate campaign';
  }
});
renderProducts();
fetch('/api/status').then(r => r.json()).then(result => {
  $('status').replaceChildren(el('span', undefined, 'dot'), document.createTextNode(result.mode === 'ai' ? 'AI connected' : 'Template mode'));
  $('form-hint').textContent = result.mode === 'ai' ? 'AI drafts need review before publishing.' : 'Template mode · Configure an API key for AI generation.';
}).catch(() => { $('status').textContent = 'Connection unavailable'; });
