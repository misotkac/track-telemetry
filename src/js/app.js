const TRACK_ID = "slovakia-ring-v4";

const els = {
  title: document.getElementById("track-title"),
  meta: document.getElementById("track-meta"),
  tbody: document.getElementById("laps-body"),
  table: document.getElementById("laps-table"),
};

const timeFmt = new Intl.NumberFormat("sk-SK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const SOURCE_LABELS = {
  youtube_ocr_derived: "YouTube OCR",
  official: "Oficiálny",
  manual: "Manuálny",
};

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${url}: HTTP ${res.status}`);
  }
  return res.json();
}

function renderTrack(track) {
  els.title.textContent = track.name ?? "Slovakia Ring";
  const length = track.length_m
    ? `${(track.length_m / 1000).toFixed(3)} km`
    : null;
  const corners = track.corners_count
    ? `${track.corners_count} zákrut`
    : null;
  els.meta.textContent = [track.location, length, corners]
    .filter(Boolean)
    .join("  ·  ");
}

function cornerRows(lap) {
  if (!lap.corners?.length) {
    return `<tr class="corner-row"><td colspan="5" class="corner-empty">Žiadne dáta o zákrutách</td></tr>`;
  }
  const maxSpeed = Math.max(...lap.corners.map((c) => c.speed_kmh ?? 0), 1);
  return lap.corners
    .map((c, i) => {
      const pct = Math.round(((c.speed_kmh ?? 0) / maxSpeed) * 100);
      return `
        <tr class="corner-row">
          <td></td>
          <td>
            <span class="corner-name">${c.corner}</span>
            <span class="corner-bar"><span class="corner-bar-fill" style="width:${pct}%"></span></span>
          </td>
          <td colspan="3">${c.speed_kmh ?? "–"} km/h</td>
        </tr>`;
    })
    .join("");
}

function renderLaps(laps) {
  const sorted = [...laps].sort((a, b) => (a.lap_time_s ?? 1e9) - (b.lap_time_s ?? 1e9));
  els.tbody.innerHTML = sorted
    .map((lap, i) => {
      const src = SOURCE_LABELS[lap.source_type] ?? lap.source_type;
      return `
      <tr class="lap-row" data-id="${lap.id}" tabindex="0" aria-expanded="false">
        <td class="pos">${i + 1}</td>
        <td class="car">${lap.car_label ?? "Neznáme auto"}</td>
        <td class="time">${timeFmt.format(lap.lap_time_s)}</td>
        <td class="g">${lap.max_g != null ? `${lap.max_g.toFixed(2)} G` : "–"}</td>
        <td class="src">
          <span class="badge ${lap.verified ? "badge-verified" : "badge-unverified"}">${src}</span>
          <span class="badge badge-confidence">${lap.confidence ?? "n/a"}</span>
        </td>
      </tr>
      ${cornerRows(lap)}`;
    })
    .join("");
}

function toggleRow(row) {
  const open = row.classList.toggle("open");
  row.setAttribute("aria-expanded", String(open));
  let node = row.nextElementSibling;
  while (node?.classList.contains("corner-row")) {
    node.classList.toggle("shown", open);
    node = node.nextElementSibling;
  }
}

els.tbody.addEventListener("click", (e) => {
  const row = e.target.closest("tr.lap-row");
  if (row) toggleRow(row);
});

els.tbody.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const row = e.target.closest("tr.lap-row");
  if (row) {
    e.preventDefault();
    toggleRow(row);
  }
});

async function init() {
  try {
    const [track, laps] = await Promise.all([
      fetchJson(`../data/laps/${TRACK_ID}/${TRACK_ID}.json`),
      fetchJson(`../data/laps/${TRACK_ID}/youtube-derived.json`),
    ]);
    renderTrack(track);
    renderLaps(laps);
    els.table.classList.remove("hidden");
  } catch (err) {
    console.error(err);
    els.title.textContent = "Chyba pri načítavaní dát";
    els.meta.textContent = "Rebríček sa nepodarilo načítať. Skús obnoviť stránku.";
  }
}

init();
