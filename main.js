// ── CONVERSION DATA ──────────────────────────────────────────

// Length: base = meter
const LEN = {
  mm: 0.001,
  cm: 0.01,
  m:  1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344
};
const LEN_LABELS = { mm:'mm', cm:'cm', m:'m', km:'km', in:'in', ft:'ft', yd:'yd', mi:'mi' };

// Weight: base = gram
const WT = {
  mg: 0.001,
  g:  1,
  kg: 1000,
  oz: 28.349523,
  lb: 453.59237
};
const WT_LABELS = { mg:'mg', g:'g', kg:'kg', oz:'oz', lb:'lb' };

// Temperature: custom functions
function convertTemp(val, from, to) {
  if (from === to) return val;
  let celsius;
  if      (from === 'C') celsius = val;
  else if (from === 'F') celsius = (val - 32) * 5/9;
  else if (from === 'K') celsius = val - 273.15;

  if      (to === 'C') return celsius;
  else if (to === 'F') return celsius * 9/5 + 32;
  else if (to === 'K') return celsius + 273.15;
}
const TMP_LABELS = { C:'°C', F:'°F', K:'K' };

// ── UTILITIES ─────────────────────────────────────────────────

function fmt(n) {
  if (n === null || isNaN(n)) return '—';
  if (Math.abs(n) >= 1e9 || (Math.abs(n) < 1e-4 && n !== 0)) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  // Up to 8 significant digits
  const s = parseFloat(n.toPrecision(8));
  return s.toLocaleString('en-US', { maximumFractionDigits: 8 });
}

function swapUnits(fromId, toId) {
  const a = document.getElementById(fromId);
  const b = document.getElementById(toId);
  const tmp = a.value;
  a.value = b.value;
  b.value = tmp;
}

function showError(id, show) {
  document.getElementById(id).classList.toggle('visible', show);
}

function showResult(resultId, equationId, outputId, equation, value, unit) {
  document.getElementById(equationId).textContent = equation;
  document.getElementById(outputId).innerHTML = fmt(value) + ' <span>' + unit + '</span>';
  document.getElementById(resultId).classList.add('visible');
}

// ── CONVERTERS ────────────────────────────────────────────────

function convertLength() {
  const raw = document.getElementById('len-value').value;
  const val = parseFloat(raw);
  showError('len-error', false);
  if (raw === '' || isNaN(val)) { showError('len-error', true); return; }
  const from = document.getElementById('len-from').value;
  const to   = document.getElementById('len-to').value;
  const result = val * LEN[from] / LEN[to];
  showResult('len-result','len-equation','len-output',
    `${fmt(val)} ${LEN_LABELS[from]} =`, result, LEN_LABELS[to]);
}

function convertWeight() {
  const raw = document.getElementById('wt-value').value;
  const val = parseFloat(raw);
  showError('wt-error', false);
  if (raw === '' || isNaN(val)) { showError('wt-error', true); return; }
  const from = document.getElementById('wt-from').value;
  const to   = document.getElementById('wt-to').value;
  const result = val * WT[from] / WT[to];
  showResult('wt-result','wt-equation','wt-output',
    `${fmt(val)} ${WT_LABELS[from]} =`, result, WT_LABELS[to]);
}

function convertTemperature() {
  const raw = document.getElementById('tmp-value').value;
  const val = parseFloat(raw);
  showError('tmp-error', false);
  if (raw === '' || isNaN(val)) { showError('tmp-error', true); return; }
  const from = document.getElementById('tmp-from').value;
  const to   = document.getElementById('tmp-to').value;
  const result = convertTemp(val, from, to);
  showResult('tmp-result','tmp-equation','tmp-output',
    `${fmt(val)} ${TMP_LABELS[from]} =`, result, TMP_LABELS[to]);
}

// ── ENTER KEY SUPPORT ─────────────────────────────────────────

document.getElementById('len-value').addEventListener('keydown', e => { if(e.key==='Enter') convertLength(); });
document.getElementById('wt-value').addEventListener('keydown',  e => { if(e.key==='Enter') convertWeight(); });
document.getElementById('tmp-value').addEventListener('keydown', e => { if(e.key==='Enter') convertTemperature(); });

// ── TAB SWITCHING ─────────────────────────────────────────────

function switchTab(name, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  btn.classList.add('active');
}

// ── QUICK REFERENCE CARDS ─────────────────────────────────────

function makeRefCards(containerId, units, labelMap, convert, baseUnit) {
  const container = document.getElementById(containerId);
  units.forEach(u => {
    if (u === baseUnit) return;
    const val = 1;
    const res = convert(val, baseUnit, u);
    const card = document.createElement('div');
    card.className = 'ref-card';
    card.innerHTML = `<strong>1 ${labelMap[baseUnit]}</strong><span class="val">${fmt(res)} ${labelMap[u]}</span>`;
    container.appendChild(card);
  });
}

// Length ref (base = m)
makeRefCards('len-ref',
  ['mm','cm','km','in','ft','yd','mi'],
  LEN_LABELS,
  (v, f, t) => v * LEN[f] / LEN[t],
  'm'
);

// Weight ref (base = kg)
makeRefCards('wt-ref',
  ['mg','g','oz','lb'],
  WT_LABELS,
  (v, f, t) => v * WT[f] / WT[t],
  'kg'
);

// Temperature ref (base = C)
const tmpUnits = ['F','K'];
const tmpContainer = document.getElementById('tmp-ref');
const tmpPoints = [
  { label: 'Water freezes', C: 0 },
  { label: 'Body temp',     C: 37 },
  { label: 'Water boils',   C: 100 },
  { label: 'Absolute zero', C: -273.15 },
];
tmpPoints.forEach(pt => {
  const card = document.createElement('div');
  card.className = 'ref-card';
  card.innerHTML = `<strong>${pt.label}</strong>
    <span class="val">${fmt(pt.C)}°C</span> · ${fmt(convertTemp(pt.C,'C','F'))}°F · ${fmt(convertTemp(pt.C,'C','K'))}K`;
  tmpContainer.appendChild(card);
});