const samples = {
  tap: { name: 'Tap water', ph: 7.2, turbidity: 1.4, ec: 482, temp: 26.0 },
  borewell: { name: 'Borewell', ph: 7.7, turbidity: 3.2, ec: 1280, temp: 27.4 },
  lake: { name: 'Lake water', ph: 6.3, turbidity: 14.8, ec: 720, temp: 28.6 }
};
const history = [
  { ...samples.tap, date: 'Demo 01' },
  { ...samples.borewell, date: 'Demo 02' },
  { ...samples.lake, date: 'Demo 03' }
];
const $ = (id) => document.getElementById(id);
const fields = ['ph', 'turbidity', 'ec', 'temp'];

const subjectData = {
  bee: { kicker: 'BEE · BASIC ELECTRICAL ENGINEERING', title: 'A safe electrical path for every measurement.', copy: 'The system uses a regulated power supply to energise sensors. Sensors convert water conditions into electrical signals that the controller reads and sends to the display.', logicLabel: 'SIGNAL PATH', logic: ['REGULATED 5V → SENSOR', 'ANALOG SIGNAL → CONTROLLER', 'COMMON GROUND → DISPLAY'], details: [['Voltage & current', 'Provide stable power for the controller and sensors.'], ['Resistance', 'Limits current and supports safe circuit design.'], ['Grounding', 'Uses a common ground reference for stable signals and electrical safety.']] },
  pps: { kicker: 'PPS · PROGRAMMING FOR PROBLEM SOLVING', title: 'Sensor values become understandable decisions.', copy: 'The program reads raw sensor data, converts it into usable values, compares each value with a reference range and then displays results or an alert.', logicLabel: 'SCREENING LOGIC', logic: ['readSensors();', 'values = convertRawData();', 'if (outsideDemoBand) showReview();', 'else showScreeningResult();'], details: [['Variables & input/output', 'Variables store readings while input and output move data through the program.'], ['Conditions', 'If-else conditions compare a reading against set limits.'], ['Loops & functions', 'Loops read values repeatedly; functions keep each task organised.']] },
  chem: { kicker: 'ENGINEERING CHEMISTRY', title: 'Chemistry explains what the sensors are sensing.', copy: 'pH relates to hydrogen-ion activity, with pH 7 neutral at about 25°C. Conductivity changes with dissolved salts and ions. Turbidity rises when suspended particles scatter light through water.', logicLabel: 'CHEMISTRY MAP', logic: ['pH → hydrogen-ion activity', 'EC → dissolved ion response', 'NTU → suspended particles'], details: [['pH', 'Shows the acidic or alkaline nature of water.'], ['Dissolved salts', 'Ions in water influence electrical conductivity.'], ['Water variation', 'Source, treatment and environmental conditions can change measurements.']] },
  it: { kicker: 'IT WORKSHOP', title: 'Organised data makes comparisons useful.', copy: 'A structured sheet or dashboard can preserve sample ID, date, pH, turbidity, EC and temperature. Tables and charts help users compare sources over time.', logicLabel: 'DATA RECORD', logic: ['SAMPLE ID | DATE | pH', 'TURBIDITY | EC | TEMP', 'TABLE → CHART → BACKUP'], details: [['Data management', 'Save, label and back up readings with sample names and dates.'], ['Spreadsheets', 'Organise values in clear rows and columns.'], ['Dashboard', 'Use tables and charts to show patterns quickly.']] }
};

function setOutput(field) {
  const value = $(field + '-input').value;
  $(field + '-number').value = field === 'temp' ? Number(value).toFixed(1) : value;
}

function statusFor(key, value) {
  if (key === 'ph') return value >= 6.5 && value <= 8.5 ? ['Within demo band', 'good'] : ['Demo flag: review', 'review'];
  if (key === 'turbidity') return value <= 5 ? ['Within demo band', 'good'] : ['Demo flag: review', 'review'];
  if (key === 'ec') return ['Compare with source baseline', 'good'];
  return ['Context recorded', 'good'];
}

function currentReading() {
  return { name: $('sample-name').value.trim() || 'New sample', ph: Number($('ph-input').value), turbidity: Number($('turbidity-input').value), ec: Number($('ec-input').value), temp: Number($('temp-input').value) };
}

function displayResults(reading) {
  const meta = [
    ['pH', reading.ph.toFixed(1), 'pH'],
    ['Turbidity', reading.turbidity.toFixed(1), 'NTU'],
    ['Conductivity', reading.ec.toFixed(0), 'µS/cm'],
    ['Temperature', reading.temp.toFixed(1), '°C']
  ];
  $('result-grid').innerHTML = meta.map(([name, value, unit]) => {
    const key = name === 'Conductivity' ? 'ec' : name.toLowerCase();
    const [label, type] = statusFor(key, reading[key]);
    return `<article class="result-card ${type}"><small>${name.toUpperCase()}</small><strong>${value} <small>${unit}</small></strong><p>${label}</p></article>`;
  }).join('');
  const review = fields.some((key) => statusFor(key, reading[key])[1] === 'review');
  $('overall-status').textContent = review ? 'Demo flag: review advised' : 'No demo flags';
  $('screening-mark').textContent = review ? '!' : '✓';
  $('screening-banner').classList.toggle('review', review);
}

function renderTable() {
  $('history-table').innerHTML = history.map((item) => {
    const review = fields.some((key) => statusFor(key, item[key])[1] === 'review');
    return `<tr><td>${escapeHtml(item.name)}</td><td>${item.date}</td><td>${item.ph.toFixed(1)}</td><td>${item.turbidity.toFixed(1)} NTU</td><td>${item.ec} µS/cm</td><td>${item.temp.toFixed(1)} °C</td><td><span class="status-pill ${review ? 'review' : ''}">${review ? 'REVIEW' : 'IN RANGE'}</span></td></tr>`;
  }).join('');
  $('history-summary').textContent = `${history.length} simulated samples are shown below.`;
}

function escapeHtml(text) { return text.replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c])); }

function makePath(values, max, left = 42, top = 12, width = 630, height = 155) {
  const points = values.map((value, i) => [left + i * (width / Math.max(values.length - 1, 1)), top + height - (Math.min(value, max) / max * height)]);
  return { path: points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), points };
}

function renderChart() {
  const svg = $('history-chart');
  const rows = [
    { values: history.map(x => x.ph), max: 14, color: '#5be6d7' },
    { values: history.map(x => x.turbidity), max: 30, color: '#ffc274' },
    { values: history.map(x => x.ec / 100), max: 30, color: '#8798ff' }
  ];
  let content = '<g stroke="#60808b44" stroke-width="1">';
  [12, 63, 115, 167].forEach(y => content += `<line x1="42" x2="672" y1="${y}" y2="${y}"/>`);
  content += '</g><g fill="#89aab5" font-family="DM Mono, monospace" font-size="9">';
  history.forEach((x, i) => { content += `<text x="${42 + i * (630 / Math.max(history.length - 1, 1))}" y="199" text-anchor="middle">${x.date}</text>`; });
  content += '</g>';
  rows.forEach(row => { const line = makePath(row.values, row.max); content += `<path d="${line.path}" fill="none" stroke="${row.color}" stroke-width="2.2"/>`; content += line.points.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${row.color}"/>`).join(''); });
  svg.innerHTML = content;
}

function analyse() {
  const reading = currentReading();
  displayResults(reading);
  history.push({ ...reading, date: `Demo ${String(history.length + 1).padStart(2, '0')}` });
  if (history.length > 7) history.splice(0, history.length - 7);
  renderTable(); renderChart();
  $('screening-banner').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

fields.forEach((field) => {
  $(field + '-input').addEventListener('input', () => setOutput(field));
  $(field + '-number').addEventListener('input', () => {
    const input = $(field + '-number');
    const value = Number(input.value);
    if (Number.isFinite(value)) $(field + '-input').value = Math.min(Number(input.max), Math.max(Number(input.min), value));
  });
});
document.querySelectorAll('[data-sample]').forEach(button => button.addEventListener('click', () => {
  const sample = samples[button.dataset.sample];
  $('sample-name').value = sample.name;
  fields.forEach(key => { $(key + '-input').value = sample[key]; setOutput(key); });
  displayResults(sample);
}));
$('analyse-button').addEventListener('click', analyse);
$('download-button').addEventListener('click', () => {
  const head = 'Sample,Date,pH,Turbidity (NTU),EC (uS/cm),Temperature (C)';
  const rows = history.map(x => `"${x.name.replace(/"/g, '""')}",${x.date},${x.ph},${x.turbidity},${x.ec},${x.temp}`);
  const url = URL.createObjectURL(new Blob([[head, ...rows].join('\n')], { type: 'text/csv' }));
  const link = document.createElement('a'); link.href = url; link.download = 'water-quality-sample-history.csv'; link.click(); URL.revokeObjectURL(url);
});
document.querySelectorAll('.subject-tab').forEach(button => button.addEventListener('click', () => {
  const data = subjectData[button.dataset.subject];
  document.querySelectorAll('.subject-tab').forEach(tab => { tab.classList.toggle('active', tab === button); tab.setAttribute('aria-selected', tab === button); });
  $('subject-kicker').textContent = data.kicker; $('subject-title').textContent = data.title; $('subject-copy').textContent = data.copy;
  $('logic-label').textContent = data.logicLabel; $('logic-code').textContent = data.logic.join('\n');
  $('subject-details').innerHTML = data.details.map(([title, copy]) => `<div><strong>${title}</strong><p>${copy}</p></div>`).join('');
}));
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Presentation controls keep the website usable from a classroom projector.
const presentationSections = [...document.querySelectorAll('main > .section')];
let presentationIndex = 0;
function updatePresentation(index) {
  presentationIndex = Math.max(0, Math.min(presentationSections.length - 1, index));
  const number = String(presentationIndex + 1).padStart(2, '0');
  $('presentation-index').textContent = `${number} / ${String(presentationSections.length).padStart(2, '0')}`;
  $('presentation-meter').style.width = `${((presentationIndex + 1) / presentationSections.length) * 100}%`;
}
function goToPresentation(index) { updatePresentation(index); presentationSections[presentationIndex].scrollIntoView({ behavior: 'smooth', block: 'start' }); }
$('previous-section').addEventListener('click', () => goToPresentation(presentationIndex - 1));
$('next-section').addEventListener('click', () => goToPresentation(presentationIndex + 1));
$('fullscreen-button').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
document.addEventListener('keydown', event => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); goToPresentation(presentationIndex + 1); }
  if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); goToPresentation(presentationIndex - 1); }
  if (event.key.toLowerCase() === 'f') $('fullscreen-button').click();
});
const presentationObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) updatePresentation(presentationSections.indexOf(entry.target)); }), { threshold: .56 });
presentationSections.forEach(section => presentationObserver.observe(section));
updatePresentation(0);
displayResults(samples.tap); renderTable(); renderChart();
