/* Interactive design only: no vault, report-export or persistence APIs. */
const $ = (selector) => document.querySelector(selector);
const query = new URLSearchParams(location.search);
const state = {
  scenario: query.get('state') || 'ready',
  selected: 0,
  expanded: innerWidth > 820,
  pages: {},
  excluded: new Set(),
};
const perPage = 20;
const glyphs = ['◷', '≋', '◇', '✦', '♡', '☾', '⌁', '⊕', '✓', '▤'];
const titles = [
  'Cycle & bleeding spans',
  'Flow observations',
  'Period products',
  'Symptoms & severity',
  'Mood & mind',
  'Sleep',
  'Daily observations',
  'Medication schedules',
  'Recorded doses',
  'Journal notes',
];
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const report = () => window.PROPOSAL_REPORTS[state.scenario] || window.PROPOSAL_REPORTS.ready;
const included = () =>
  report()
    .sections.map((section, index) => ({
      ...(state.excluded.has(9) && state.scenario !== 'empty'
        ? window.PROPOSAL_REPORTS.withoutNotes.sections.find((s) => s.title === section.title) ||
          section
        : section),
      index,
    }))
    .filter((section) => !state.excluded.has(section.index));
const needsAttention = () =>
  included().some((section) =>
    section.blocks.some((block) => block.paragraphs.some((p) => p.includes('🦄'))),
  );
const itemLabel = (number) => `${number} ${number === 1 ? 'item' : 'items'}`;

document.body.classList.toggle('capture', query.get('capture') === '1');
document.body.dataset.theme = query.get('theme') === 'dark' ? 'dark' : 'light';
document.body.classList.toggle('large', query.get('large') === '1');
$('#scenario').value = state.scenario;
$('#theme').setAttribute('aria-pressed', String(document.body.dataset.theme === 'dark'));
$('#large').setAttribute('aria-pressed', String(document.body.classList.contains('large')));

function prototypeMessage(message) {
  $('#demo-status').hidden = false;
  $('#demo-status').textContent = `Prototype only: ${message}`;
  clearTimeout(prototypeMessage.timer);
  prototypeMessage.timer = setTimeout(() => {
    $('#demo-status').hidden = true;
  }, 5000);
}

function sectionBody(section) {
  const current = state.pages[section.index] || 0;
  const start = current * perPage;
  const blocks = section.blocks.slice(start, start + perPage);
  return (
    `<p class="explanation">${escapeHtml(section.explanation)}</p>` +
    (blocks.length
      ? blocks
          .map((block, offset) => {
            const issue = block.paragraphs.some((p) => p.includes('🦄'));
            return `<article class="record${issue ? ' issue' : ''}" ${issue ? 'id="affected-record" tabindex="-1"' : ''} data-record-index="${start + offset}">${issue ? '<div class="record-note">Needs attention before PDF export</div>' : ''}<h3>${escapeHtml(block.heading)}</h3>${block.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}${issue ? '<p class="record-note">Unsupported character: 🦄 · U+1F984</p>' : ''}</article>`;
          })
          .join('')
      : '<div class="empty-section">No selected records in this date range.</div>') +
    (section.blocks.length > perPage
      ? `<div class="pager"><span>${start + 1}–${Math.min(start + perPage, section.blocks.length)} of ${section.blocks.length} items</span><div class="pager-controls"><button data-page="previous" data-section="${section.index}" ${current === 0 ? 'disabled' : ''} aria-label="Previous 20 items in ${escapeHtml(section.title)}">← Previous</button><button data-page="next" data-section="${section.index}" ${start + perPage >= section.blocks.length ? 'disabled' : ''} aria-label="Next 20 items in ${escapeHtml(section.title)}">Next →</button></div><p class="pdf-count">The PDF includes all ${section.blocks.length} items in this section.</p></div>`
      : '')
  );
}

function render() {
  const sections = included();
  if (!sections.some((s) => s.index === state.selected)) state.selected = sections[0]?.index ?? 0;
  const attention = needsAttention();
  $('#scope-count').textContent = `${sections.length} sections`;
  $('#count').textContent = sections.length;
  const excluded = report()
    .sections.filter((_, i) => state.excluded.has(i))
    .map((s) => (s.title === 'Journal notes' ? 'Notes and context' : s.title));
  $('#scope-body').innerHTML =
    `<p><strong>Included:</strong> ${sections.map((s) => escapeHtml(s.title)).join('; ')}.</p><p><strong>Excluded:</strong> ${[...excluded, 'Test and fertility observations', 'Medical records and doctor questions', 'Sexual-health fields', 'Attachment contents'].map(escapeHtml).join('; ')}.</p><p>Names, labels and any selected notes can contain sensitive information. Collapsing a section only changes this preview.</p>`;
  $('#index').innerHTML = sections
    .map(
      (s) =>
        `<button class="index-button${s.index === state.selected ? ' selected' : ''}" data-jump="${s.index}" aria-controls="section-${s.index}" ${s.index === state.selected ? 'aria-current="true"' : ''}><span>${titles[s.index]}</span><span class="number">${s.blocks.length}</span></button>`,
    )
    .join('');
  $('#sections').innerHTML = sections
    .map((section) => {
      const active = section.index === state.selected;
      const expanded = active && state.expanded;
      const desktop = innerWidth > 820;
      const tag = desktop ? 'div' : 'button';
      const attributes = desktop
        ? 'tabindex="-1"'
        : `aria-expanded="${expanded}" aria-controls="body-${section.index}" data-expand="${section.index}"`;
      return `<section id="section-${section.index}" class="section-card${active ? ' active' : ''}"><h2 style="margin:0"><${tag} class="section-head" id="section-button-${section.index}" ${attributes}><span class="section-glyph" aria-hidden="true">${glyphs[section.index]}</span><span class="section-heading"><strong>${titles[section.index]}</strong><span>${section.blocks.length ? itemLabel(section.blocks.length) : 'No records in this range'}</span></span><span class="chevron" aria-hidden="true">${expanded ? '⌃' : '⌄'}</span></${tag}></h2><div class="section-body" id="body-${section.index}" ${expanded || (active && desktop) ? '' : 'hidden'}>${active ? sectionBody(section) : ''}</div></section>`;
    })
    .join('');
  $('#collapse').hidden = !state.expanded;
  $('#warning').hidden = !attention && state.scenario !== 'empty';
  $('#warning').setAttribute('role', attention ? 'alert' : 'status');
  $('#warning').innerHTML = attention
    ? `<h2><span aria-hidden="true">⚠</span>One note needs attention</h2><p>Journal notes · 6 Dec 2026<br>The PDF cannot display “🦄” (U+1F984).</p><div class="actions"><button id="view-note">View affected note</button><button id="warning-choices">Change report choices</button></div><p class="small">Turn off Notes and context, or edit the original entry. CSV preserves the original text.</p>`
    : state.scenario === 'empty'
      ? `<h2>No records in this selection</h2><p>Choose another range or set of sections. You can also export a summary showing that no records were selected.</p><button id="warning-choices">Change report choices</button>`
      : '';
  $('#export').disabled = attention;
  $('#export-status').textContent = attention
    ? 'Resolve note to export'
    : state.scenario === 'empty'
      ? 'No recorded items'
      : 'Ready to export';
  $('#export-status').style.color = attention ? 'var(--error)' : 'var(--ink)';
}

function jump(index, focus = true) {
  state.selected = index;
  state.expanded = true;
  render();
  requestAnimationFrame(() => {
    const target = $(`#section-${index}`);
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (focus) $(`#section-button-${index}`).focus({ preventScroll: true });
  });
}

function showChoices() {
  $('#choice-error').hidden = true;
  $('#choice-list').innerHTML = report()
    .sections.map(
      (section, index) =>
        `<label class="choice"><input type="checkbox" name="section" value="${index}" ${state.excluded.has(index) ? '' : 'checked'} /><span>${escapeHtml(section.title === 'Journal notes' ? 'Notes and context' : section.title)}</span><em>${itemLabel(section.blocks.length)}</em></label>`,
    )
    .join('');
  $('#choices-dialog').showModal();
}
$('#choices').onclick = showChoices;
$('#cancel').onclick = $('#cancel-bottom').onclick = () => $('#choices-dialog').close();
$('#choices-form').onsubmit = (event) => {
  event.preventDefault();
  const checked = new Set(
    [...document.querySelectorAll('#choice-list input:checked')].map((input) =>
      Number(input.value),
    ),
  );
  if (!checked.size) {
    $('#choice-error').hidden = false;
    return;
  }
  state.excluded = new Set(
    report()
      .sections.map((_, index) => index)
      .filter((index) => !checked.has(index)),
  );
  $('#choices-dialog').close();
  render();
  $('#scroll').scrollTo({ top: 0, behavior: 'instant' });
  $('#choices').focus();
};
document.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.dataset.outside)
    prototypeMessage(`${target.dataset.outside} is outside this report-review proposal.`);
  if (target.dataset.jump !== undefined) jump(Number(target.dataset.jump));
  if (target.dataset.expand !== undefined) {
    const index = Number(target.dataset.expand);
    if (innerWidth > 820) return;
    if (state.selected === index && state.expanded) {
      state.expanded = false;
      render();
      $(`#section-button-${index}`).focus();
    } else jump(index);
  }
  if (target.dataset.page) {
    const index = Number(target.dataset.section);
    state.pages[index] = (state.pages[index] || 0) + (target.dataset.page === 'next' ? 1 : -1);
    jump(index);
  }
  if (target.id === 'view-note') {
    const section = included().find((s) =>
      s.blocks.some((b) => b.paragraphs.some((p) => p.includes('🦄'))),
    );
    const item = section.blocks.findIndex((b) => b.paragraphs.some((p) => p.includes('🦄')));
    state.pages[section.index] = Math.floor(item / perPage);
    state.selected = section.index;
    state.expanded = true;
    render();
    requestAnimationFrame(() => {
      $('#affected-record').scrollIntoView({ block: 'center', behavior: 'instant' });
      $('#affected-record').focus({ preventScroll: true });
    });
  }
  if (target.id === 'warning-choices') showChoices();
});
$('#collapse').onclick = () => {
  state.expanded = false;
  render();
  $('#scroll').scrollTo({ top: 0, behavior: 'instant' });
  $('#choices').focus();
};
$('#scenario').onchange = () => {
  state.scenario = $('#scenario').value;
  state.excluded.clear();
  state.selected = 0;
  state.pages = {};
  state.expanded = innerWidth > 820;
  render();
  $('#scroll').scrollTo({ top: 0, behavior: 'instant' });
};
$('#theme').onclick = () => {
  document.body.dataset.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  $('#theme').setAttribute('aria-pressed', String(document.body.dataset.theme === 'dark'));
};
$('#large').onclick = () => {
  document.body.classList.toggle('large');
  $('#large').setAttribute('aria-pressed', String(document.body.classList.contains('large')));
};
$('#back').onclick = () =>
  prototypeMessage('Return to Your data. No journal data or report settings are changed.');
$('#export').onclick = () =>
  prototypeMessage(
    'This would open PDF export and the save/share destination. Nothing is exported by this mockup.',
  );
window.addEventListener('resize', () => render());
render();
