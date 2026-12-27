const consent = document.getElementById('consent');
const preferenceKey = 'blox-analytics-consent';
let preference;
try { preference = localStorage.getItem(preferenceKey); } catch { preference = 'declined'; }
function record(name) {
  if (preference !== 'allowed') return;
  fetch('/api/events', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: name }), keepalive: true
  }).catch(() => {});
}
function view() {
  if (location.pathname === '/') record('home_view');
  if (location.pathname === '/blox') record('blox_view');
}
function choose(value) {
  const previous = preference;
  preference = value;
  try { localStorage.setItem(preferenceKey, value); } catch {}
  consent.hidden = true;
  if (value === 'allowed' && previous !== 'allowed') view();
}
consent.hidden = preference === 'allowed' || preference === 'declined';
document.getElementById('accept').addEventListener('click', () => choose('allowed'));
document.getElementById('decline').addEventListener('click', () => choose('declined'));
document.getElementById('privacy-settings').addEventListener('click', () => {
  consent.hidden = false;
  consent.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
document.querySelectorAll('[data-event]').forEach(link => {
  link.addEventListener('click', () => record(link.dataset.event));
});
view();
if (location.pathname === '/analytics') {
  const container = document.getElementById('stats');
  fetch('/api/analytics').then(response => {
    if (!response.ok) throw new Error();
    return response.json();
  }).then(counts => {
    for (const [key, label] of [
      ['home_view', 'Ecosystem views'], ['blox_view', 'BLOX page views'],
      ['platform_visit', 'Platform clicks'], ['blox_visit', 'BLOX link clicks']
    ]) {
      const box = document.createElement('div');
      box.className = 'stat';
      const number = document.createElement('strong');
      number.textContent = counts[key].toLocaleString();
      const caption = document.createElement('span');
      caption.textContent = label;
      box.append(number, caption);
      container.append(box);
    }
  }).catch(() => { container.textContent = 'Analytics are temporarily unavailable.'; });
}
