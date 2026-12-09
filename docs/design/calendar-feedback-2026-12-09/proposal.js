// Isolated design prototype. Fictional date/records; nothing is stored or sent.
const today = '2026-12-09';
const main = document.querySelector('#main');
const params = new URLSearchParams(location.search);
let screen = params.get('screen') || 'home';
let selected = today;
let month = '2026-12';
let archiveMonth = '2026-10';
let archiveView = 'month';
let rangeStart = '2026-11-26';
let rangeEnd = '2026-11-30';
const dailyFlows = new Map();
const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const parse = (day) => new Date(`${day}T12:00:00Z`);
const label = (day, options = { month: 'short', day: 'numeric' }) =>
  parse(day).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
const dayNumber = (day) => {
  if (day > today) return null;
  const start = ['2026-10-01', '2026-10-29', '2026-11-26'].filter((d) => d <= day).at(-1);
  return start ? Math.round((parse(day) - parse(start)) / 86400000) + 1 : null;
};
const dayText = (day) =>
  dayNumber(day) === null ? 'Cycle day unknown' : `Cycle day ${dayNumber(day)}`;
const options = ['Bleeding · level not set', 'Light', 'Medium', 'Heavy'];
function notice(title, text) {
  document.querySelector('#notice-title').textContent = title;
  document.querySelector('#notice-text').textContent = text;
  document.querySelector('#notice').showModal();
}
function navigate(next) {
  screen = next;
  render();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
function grid(key) {
  const [year, m] = key.split('-').map(Number);
  const first = new Date(Date.UTC(year, m - 1, 1));
  const total = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return `<div class="weekdays" aria-hidden="true">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => `<span>${x}</span>`).join('')}</div><div class="days">${'<span></span>'.repeat(first.getUTCDay())}${Array.from(
    { length: total },
    (_, i) => {
      const day = `${key}-${String(i + 1).padStart(2, '0')}`;
      const bleeding = day >= '2026-11-26' && day <= '2026-11-30';
      return `<button data-day="${day}" class="${day === today ? 'today ' : ''}${bleeding ? 'bleeding' : ''}" aria-pressed="${day === selected}" aria-label="${label(day, { month: 'long', day: 'numeric', year: 'numeric' })}${day === today ? ', today' : ''}, ${dayText(day)}">${i + 1}</button>`;
    },
  ).join('')}</div>`;
}
function legend() {
  return `<div class="legend"><span><i class="swatch" style="background:var(--rose)"></i>Bleeding</span><span><i class="swatch" style="background:var(--sand)"></i>Spotting</span><span><i class="swatch" style="background:var(--sage)"></i>No bleeding</span><span><i class="swatch"></i>Not logged</span></div>`;
}
function home() {
  return `<div class="home-grid"><div class="stack home-aside"><section class="card cycle-card" aria-label="Cycle days"><div class="counts"><div><p class="kicker">Today · Dec 9</p><strong>Cycle day 14</strong></div><div><p class="kicker">Selected · <span id="selected-date">${label(selected)}</span></p><strong id="selected-cycle">${dayText(selected)}</strong></div></div><p class="muted">Last period start: Nov 26, 2026</p><button class="guide" id="guide">Hormone guide <span aria-hidden="true">›</span></button></section></div><div class="stack"><div class="row between"><h1>Your calendar</h1><button class="quiet" id="today">Today</button></div><div class="actions"><button class="primary" id="add-period">Add period</button><button id="add-details">Add Details</button></div><div class="mode-row"><strong>Month</strong><button class="quiet" id="archive">Calendar history <span aria-hidden="true">›</span></button></div><section class="card"><div class="month-tabs" aria-label="Recent months">${[
    ['2026-11', 'Nov'],
    ['2026-12', 'Dec'],
    ['2027-01', 'Jan'],
  ]
    .map(
      ([key, name]) =>
        `<button data-month="${key}" aria-pressed="${month === key}">${name}${key === '2027-01' ? ' ’27' : ''}</button>`,
    )
    .join(
      '',
    )}</div><h2 class="month-title">${label(`${month}-01`, { month: 'long', year: 'numeric' })}</h2>${grid(month)}${legend()}<p class="selected-caption">Selected: <strong id="selected-caption">${label(selected)}</strong> · Use Add Details to open this day.</p></section><button class="explore" id="explore">Explore <span aria-hidden="true">›</span></button></div></div>`;
}
function rangeDays() {
  const last = rangeEnd || rangeStart;
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(rangeStart) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(last) ||
    rangeStart > last ||
    last > today
  )
    return [];
  const count = Math.round((parse(last) - parse(rangeStart)) / 86400000) + 1;
  if (!Number.isFinite(count) || count > 31) return [];
  return Array.from({ length: count }, (_, i) =>
    new Date(+parse(rangeStart) + i * 86400000).toISOString().slice(0, 10),
  );
}
function period() {
  const days = rangeDays();
  return `<div class="stack"><button class="quiet back" id="back">‹ Back to Calendar</button><h1>Add a period</h1><p class="muted">Choose dates, then add flow for each day if you know it.</p><div class="date-fields"><label><span class="field-label">First day</span><input id="range-start" type="date" max="${today}" value="${rangeStart}"></label><label><span class="field-label">Last day</span><input id="range-end" type="date" max="${today}" value="${rangeEnd}"></label></div><button class="quiet back" id="start-only">Only record the start</button><section class="card stack"><div><h2>Daily flow <span class="muted">· optional</span></h2><p class="muted">Leave a level unset if you don’t remember.</p></div><div id="flow-rows">${days.map((day, i) => `<label class="day-flow"><span><strong>${label(day)}</strong><small>${i === 0 ? 'First day' : i === days.length - 1 ? 'Last day' : label(day, { weekday: 'long' })}</small></span><select data-flow="${day}" aria-label="Flow on ${label(day)}">${options.map((x) => `<option ${dailyFlows.get(day) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`).join('') || '<p role="alert">Choose dates on or before today. This prototype shows up to 31 days.</p>'}</div></section><p class="muted">Other daily details stay as they are. Saving dates records bleeding; an unset level does not mean “No bleeding”.</p><div class="save-bar"><button id="save-period" class="primary" ${days.length ? '' : 'disabled'}>Save period${days.length ? ` · ${days.length} ${days.length === 1 ? 'day' : 'days'}` : ''}</button><button id="cancel-period">Cancel</button><p id="save-status" class="save-status" role="status"></p></div></div>`;
}
const points = [
  ['2026-11-26', null, 5],
  ['2026-10-29', 28, 6],
  ['2026-10-01', 28, 5],
  ['2026-09-02', 29, 4],
  ['2026-08-05', 28, 5],
  ['2026-07-08', 28, 5],
  ['2026-06-09', 29, 6],
  ['2026-05-12', 28, 5],
  ['2026-04-14', 28, 4],
  ['2026-03-17', 28, 5],
  ['2026-02-17', 28, 5],
  ['2026-01-20', 28, 6],
];
function chart(title, index) {
  const known = points.map((p) => p[index]).filter((x) => x !== null),
    max = Math.max(...known);
  const avg = Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 10) / 10;
  return `<section class="card chart-card ${index === 2 ? 'rose-bars' : ''}"><h2>${title}</h2><p class="muted">${index === 1 ? 'Days between recorded starts. The current cycle is incomplete.' : 'Days from recorded start to last bleeding day.'}</p><div class="stats"><span><strong>${avg}</strong> average</span><span><strong>${Math.min(...known)}–${max}</strong> day range</span></div><div class="chart-direction"><span>Newest</span><span>Older →</span></div><div class="chart-scroll" tabindex="0" role="region" aria-label="${title}, newest on the left, scroll right for older cycles"><div class="chart">${points
    .map(([day, ...v]) => {
      const value = v[index - 1];
      return `<div class="column" role="img" aria-label="Cycle starting ${label(day, { month: 'long', day: 'numeric', year: 'numeric' })}: ${value === null ? 'incomplete' : `${value} days`}"><div class="value">${value ?? '—'}</div><div class="bar-track"><div class="bar ${value === null ? 'empty' : ''}" ${value === null ? '' : `style="height:${(value / max) * 100}px"`}></div></div><div>${label(day)}</div><div class="year">${day.slice(0, 4)}</div></div>`;
    })
    .join(
      '',
    )}</div></div><p class="muted">${index === 1 ? '— Incomplete, not zero. ' : ''}Most recent 12 cycles.</p></section>`;
}
function history() {
  return `<div class="stack"><h1>Your history</h1><div class="charts-grid stack">${chart('Cycle length', 1)}${chart('Bleeding duration', 2)}</div><section class="card">${['Daily observations', 'Symptom history', 'Sleep history', 'Inside each cycle'].map((t) => `<details class="history-details"><summary>${t}</summary><p class="muted">This proposal preserves the existing detailed view. Its records remain newest first.</p></details>`).join('')}</section></div>`;
}
function archive() {
  const [year, m] = archiveMonth.split('-');
  return `<div class="stack"><button class="quiet back" id="back">‹ Back to Calendar</button><h1>Calendar history</h1><p class="muted">Choose any month or year. Your home calendar stays near today.</p><div class="row"><button data-archive-view="month" aria-pressed="${archiveView === 'month'}">Month</button><button data-archive-view="year" aria-pressed="${archiveView === 'year'}">Year</button></div><div class="archive-controls"><label><span class="field-label">Year</span><input id="archive-year" type="number" min="1900" max="2199" value="${year}"></label><label><span class="field-label">Month</span><select id="archive-month">${monthNames.map((n, i) => `<option value="${i + 1}" ${i + 1 === +m ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button id="view-date">Show ${archiveView}</button></div><section class="card archive-calendar">${archiveView === 'month' ? `<h2 class="month-title">${label(`${archiveMonth}-01`, { month: 'long', year: 'numeric' })}</h2>${grid(archiveMonth)}${legend()}` : `<h2 class="month-title">${year}</h2><div class="year-grid">${monthNames.map((n, i) => `<button data-archive-month="${year}-${String(i + 1).padStart(2, '0')}">${n.slice(0, 3)}</button>`).join('')}</div>`}</section><button id="archive-details">Add Details for ${label(selected)}</button></div>`;
}
function details() {
  notice(
    `Details for ${label(selected, { month: 'long', day: 'numeric', year: 'numeric' })}`,
    `${dayText(selected)}. In the app this opens the existing daily editor, including symptoms, medication, sleep, notes and flow. “No bleeding” means explicitly recorded absence of bleeding; “Not logged” means unknown. This prototype does not save records.`,
  );
}
function render() {
  if (!['home', 'period', 'history', 'archive'].includes(screen)) screen = 'home';
  document.querySelector('#preview').value = screen;
  main.innerHTML =
    screen === 'period'
      ? period()
      : screen === 'history'
        ? history()
        : screen === 'archive'
          ? archive()
          : home();
  for (const b of document.querySelectorAll('.tabs button')) {
    if ((screen === 'history' ? 'history' : 'home') === b.dataset.screen)
      b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  }
  const on = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);
  on('add-period', () => navigate('period'));
  on('back', () => navigate('home'));
  on('cancel-period', () => navigate('home'));
  on('archive', () => navigate('archive'));
  on('add-details', details);
  on('archive-details', details);
  on('today', () => {
    selected = today;
    month = today.slice(0, 7);
    render();
  });
  on('guide', () =>
    notice(
      'Hormone guide',
      'The existing educational guide stays available. This proposal adds no hormone forecast or new medical claim.',
    ),
  );
  on('explore', () =>
    notice('Explore', 'Existing cycle information, estimates and education remain available here.'),
  );
  on('save-period', () => {
    document.querySelector('#save-status').textContent =
      'Prototype only — no journal changed. Each daily flow choice would be saved separately.';
  });
  on('start-only', () => {
    rangeEnd = '';
    render();
  });
  for (const b of main.querySelectorAll('[data-month]'))
    b.onclick = () => {
      month = b.dataset.month;
      render();
    };
  for (const b of main.querySelectorAll('[data-day]'))
    b.onclick = () => {
      selected = b.dataset.day;
      render();
      main.querySelector(`[data-day="${selected}"]`)?.focus({ preventScroll: true });
    };
  for (const s of main.querySelectorAll('[data-flow]'))
    s.onchange = () => dailyFlows.set(s.dataset.flow, s.value);
  for (const id of ['range-start', 'range-end'])
    document.getElementById(id)?.addEventListener('change', (e) => {
      if (id === 'range-start') rangeStart = e.target.value;
      else rangeEnd = e.target.value;
      render();
    });
  for (const b of main.querySelectorAll('[data-archive-view]'))
    b.onclick = () => {
      archiveView = b.dataset.archiveView;
      render();
    };
  for (const b of main.querySelectorAll('[data-archive-month]'))
    b.onclick = () => {
      archiveMonth = b.dataset.archiveMonth;
      archiveView = 'month';
      render();
    };
  on('view-date', () => {
    const y = +document.querySelector('#archive-year').value,
      m = +document.querySelector('#archive-month').value;
    if (Number.isInteger(y) && y >= 1900 && y <= 2199) {
      archiveMonth = `${y}-${String(m).padStart(2, '0')}`;
      render();
    }
  });
}
document.querySelector('#home').onclick = () => navigate('home');
document.querySelector('#lock').onclick = () =>
  notice(
    'Prototype only',
    'Lock and authentication are unchanged in the app. No real journal is open here.',
  );
document.querySelector('#notice-close').onclick = () => document.querySelector('#notice').close();
document.querySelector('#preview').onchange = (e) => navigate(e.target.value);
document.querySelector('#dark').onchange = (e) =>
  document.body.classList.toggle('dark', e.target.checked);
document.querySelector('#large').onchange = (e) =>
  document.body.classList.toggle('large', e.target.checked);
for (const b of document.querySelectorAll('.tabs button'))
  b.onclick = () =>
    ['home', 'history'].includes(b.dataset.screen)
      ? navigate(b.dataset.screen)
      : notice('Existing screen', 'This proposal leaves Medications and Your data unchanged.');
if (params.has('capture')) document.body.classList.add('capture');
for (const setting of ['dark', 'large'])
  if (params.has(setting)) {
    document.body.classList.add(setting);
    document.querySelector(`#${setting}`).checked = true;
  }
render();
