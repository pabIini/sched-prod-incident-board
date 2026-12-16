import { ack, fetchIncidents } from './api.js';

const list = document.querySelector('[data-testid="incident-list"]');
const loader = document.querySelector('[data-testid="loader"]');
const empty = document.querySelector('[data-testid="empty"]');
const status = document.querySelector('[data-testid="status"]');
const panel = document.querySelector('[data-testid="incident-panel"]');
const panelContent = panel.querySelector('[data-testid="panel-content"]');
const incidents = new Map();
const acked = new Set();
const inFlight = new Set();
const rowElements = new Map();
const rowVersions = new Map();
let selectedId = null;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatTime(openedAt) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(new Date(openedAt));
}

function sortedIncidents() {
  return [...incidents.values()].sort(
    (left, right) => new Date(right.openedAt) - new Date(left.openedAt),
  );
}

function renderPanel() {
  const incident = incidents.get(selectedId);
  if (!incident) {
    if (panel.open) panel.close();
    selectedId = null;
    return;
  }

  panelContent.innerHTML = `<h2 id="panel-title">${escapeHtml(incident.id)}</h2>
    <p class="panel-summary">${escapeHtml(incident.service)} · ${escapeHtml(incident.region)} · ${escapeHtml(incident.summary)}</p>
    <dl class="details">
      <div><dt>Severity</dt><dd>sev${escapeHtml(incident.severity)}</dd></div>
      <div><dt>Opened</dt><dd><time datetime="${escapeHtml(incident.openedAt)}">${escapeHtml(formatTime(incident.openedAt))}</time></dd></div>
    </dl>
    <div class="panel-actions">${acked.has(incident.id)
      ? '<span data-testid="acked" class="acked" role="status">Acked</span>'
      : `<button data-testid="panel-ack" type="button" data-id="${escapeHtml(incident.id)}" ${inFlight.has(incident.id) ? 'disabled' : ''}>${inFlight.has(incident.id) ? 'Acknowledging…' : 'Ack'}</button>`}
    </div>`;
  panel.setAttribute('aria-labelledby', 'panel-title');
  if (!panel.open) panel.showModal();
}

function render() {
  const current = sortedIncidents();
  empty.hidden = current.length !== 0;
  let next = list.firstElementChild;
  for (const i of current) {
    let row = rowElements.get(i.id);
    if (!row) {
      row = document.createElement('li');
      row.dataset.testid = 'incident-row';
      row.dataset.id = i.id;
      rowElements.set(i.id, row);
    }
    const version = JSON.stringify([i, acked.has(i.id)]);
    if (rowVersions.get(i.id) !== version) {
      row.innerHTML = `<button type="button" class="row sev${escapeHtml(i.severity)}" data-id="${escapeHtml(i.id)}" aria-haspopup="dialog" aria-label="Open ${escapeHtml(i.id)}: ${escapeHtml(i.summary)}">
        <span class="id">${escapeHtml(i.id)}</span>
        <span class="sev">sev${escapeHtml(i.severity)}</span>
        <span class="what">${escapeHtml(i.service)} · ${escapeHtml(i.region)} · ${escapeHtml(i.summary)}</span>
        <time datetime="${escapeHtml(i.openedAt)}">${escapeHtml(formatTime(i.openedAt))}</time>
        ${acked.has(i.id) ? '<span data-testid="acked" class="acked">Acked</span>' : '<span class="open-hint">Details</span>'}
      </button>`;
      rowVersions.set(i.id, version);
    }
    if (row === next) next = next.nextElementSibling;
    else list.insertBefore(row, next);
  }
  if (selectedId) renderPanel();
}

function updateIncidents(page) {
  for (const incident of page.incidents) incidents.set(incident.id, incident);
  render();
}

async function refresh() {
  try {
    const page = await fetchIncidents();
    updateIncidents(page);
    status.textContent = '';
    loader.hidden = true;
    return true;
  } catch (error) {
    status.textContent = 'Could not refresh incidents. Retrying…';
    console.error(error);
    return false;
  }
}

list.addEventListener('click', (event) => {
  const row = event.target.closest('[data-testid="incident-row"]');
  if (!row) return;
  selectedId = row.dataset.id;
  renderPanel();
});

panel.addEventListener('click', async (event) => {
  if (event.target.closest('[data-testid="panel-close"]')) {
    panel.close();
    return;
  }
  const button = event.target.closest('[data-testid="panel-ack"]');
  if (!button) return;

  const id = button.dataset.id;
  inFlight.add(id);
  renderPanel();
  try {
    await ack(id);
    acked.add(id);
    status.textContent = '';
    render();
  } catch (error) {
    status.textContent = 'Could not acknowledge this incident. Try again.';
    console.error(error);
  } finally {
    inFlight.delete(id);
    if (selectedId) renderPanel();
  }
});

panel.addEventListener('close', () => { selectedId = null; });
panel.addEventListener('click', (event) => {
  if (event.target === panel) panel.close();
});

await refresh();
setInterval(refresh, 2000);
