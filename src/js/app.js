import { createTrackMap } from "./map.js";

const TRACKS = ["slovakia-ring-v4", "most", "brno"];
const FLAGS = { SK: "🇸🇰", CZ: "🇨🇿" };

const els = {
  cards: document.getElementById("cards"),
  detail: document.getElementById("detail"),
  detailInner: document.getElementById("detail-inner"),
};

const timeFmt = new Intl.NumberFormat("sk-SK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const state = { track: null, laps: [], map: null, selectedId: null, selectedLapId: null };

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

function loadTrackList() {
  els.cards.innerHTML = TRACKS.map((id, i) => `
    <button class="card" data-track="${id}" style="--i:${i}" aria-haspopup="true">
      <div class="card-map"><span class="card-fallback">${id}</span></div>
      <div class="card-body">
        <h3 data-name="${id}"></h3>
        <p class="card-loc" data-loc="${id}"></p>
        <div class="card-stats" data-stats="${id}"></div>
      </div>
      <span class="card-flag" data-flag="${id}"></span>
    </button>
  `).join("");

  els.cards.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (card) openTrack(card.dataset.track, card);
  });
  els.cards.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".card");
    if (card) {
      e.preventDefault();
      openTrack(card.dataset.track, card);
    }
  });

  return Promise.all(
    TRACKS.map(async (id) => {
      try {
        const t = await fetchJson(`../data/tracks/${id}.json`);
        const card = els.cards.querySelector(`[data-track="${id}"]`);
        if (!card) return;
        card.querySelector("h3").textContent = t.name;
        card.querySelector("[data-flag]").textContent = FLAGS[t.country] ?? t.country;
        card.querySelector("[data-loc]").textContent = `${t.location}`;
        const stats = [
          `${(t.length_m / 1000).toFixed(3)} km`,
          `${t.corners_count} zákrut`,
          `${t.speed_traps_count} Speed Trapy`,
        ];
        card.querySelector("[data-stats]").innerHTML = stats.map((s) => `<span>${s}</span>`).join("");
        const holder = card.querySelector(".card-map");
        if (t.mapImage) {
          const img = document.createElement("img");
          img.alt = "";
          img.loading = "lazy";
          img.src = t.mapImage;
          img.addEventListener("load", () => holder.querySelector(".card-fallback")?.remove());
          img.addEventListener("error", () => img.remove());
          holder.prepend(img);
        }
        card.classList.add("ready");
      } catch (err) {
        console.error(err);
        const card = els.cards.querySelector(`[data-track="${id}"]`);
        if (card) {
          card.disabled = true;
          card.querySelector("h3").textContent = "Nepodarilo sa načítať";
        }
      }
    })
  );
}

function detailTitle(item, track) {
  if (item.kind === "trap") {
    return `DETAIL: Speed Trap ${item.index + 1} (${item.name}) — Maximálna rýchlosť`;
  }
  return `DETAIL: Zákruta ${item.id} — Prejazdové rýchlosti & G-sily`;
}

function detailRows(item) {
  const rows = state.laps.map((lap, i) => {
    const pos = i + 1;
    const car = lap.car_label;
    const lapTime = timeFmt.format(lap.lap_time_s);
    if (item.kind === "trap") {
      const v = lap.speedTraps?.find((s) => s.id === item.id);
      return `<tr data-lap="${lap.id}" class="detail-row">
        <td>${pos}</td><td>${car}</td><td>${lapTime}</td>
        <td>${v ? v.speed_kmh : "–"} km/h</td>
      </tr>`;
    }
    const v = lap.corners?.find((c) => c.id === item.id);
    return `<tr data-lap="${lap.id}" class="detail-row">
      <td>${pos}</td><td>${car}</td><td>${lapTime}</td>
      <td>${v ? v.speed_kmh : "–"} km/h</td>
      <td>${v && v.g != null ? `${v.g.toFixed(1)} G` : "–"}</td>
    </tr>`;
  });
  const head =
    item.kind === "trap"
      ? "<tr><th>#</th><th>Auto</th><th>Čas kola</th><th>Max. rýchlosť km/h</th></tr>"
      : "<tr><th>#</th><th>Auto</th><th>Čas kola</th><th>Rýchlosť km/h</th><th>Odhadované bočné preťaženie G</th></tr>";
  return `<table class="detail-table"><thead>${head}</thead><tbody>${rows.join("")}</tbody></table>`;
}

function renderDetail(item) {
  const box = document.getElementById("section-detail");
  box.innerHTML = `<h3>${detailTitle(item, state.track)}</h3>${detailRows(item)}`;
  box.classList.add("visible");
}

function renderLeaderboard() {
  const badges = (lap) => {
    const cls = lap.verified ? "badge-verified" : "badge-unverified";
    const src = lap.source_type === "youtube_ocr_derived" ? "YouTube OCR" : lap.source_type;
    return `<span class="badge ${cls}">${src}</span><span class="badge badge-confidence">${lap.confidence}</span>`;
  };
  const sorted = [...state.laps].sort((a, b) => a.lap_time_s - b.lap_time_s);
  document.getElementById("leader-body").innerHTML = sorted
    .map((lap, i) => `
      <tr class="lap-row" data-lap="${lap.id}" tabindex="0" aria-expanded="false">
        <td class="pos">${i + 1}</td>
        <td class="car">${lap.car_label}</td>
        <td class="time">${timeFmt.format(lap.lap_time_s)}</td>
        <td class="src">${badges(lap)}</td>
      </tr>`)
    .join("");
}

function clearDetail() {
  const box = document.getElementById("section-detail");
  box.classList.remove("visible");
  box.innerHTML = "";
}

async function openTrack(id, cardEl) {
  if (state.track?.id === id) return;
  try {
    const [track, laps] = await Promise.all([
      fetchJson(`../data/tracks/${id}.json`),
      fetchJson(`../data/laps/${id}/youtube-derived.json`),
    ]);
    state.track = track;
    state.laps = laps;
    state.selectedId = null;
    state.selectedLapId = null;

    document.querySelectorAll(".card").forEach((c) => c.classList.remove("active"));
    cardEl?.classList.add("active");

    const flag = FLAGS[track.country] ?? track.country;
    els.detailInner.innerHTML = `
      <div class="detail-head">
        <div>
          <h2>${track.name} ${track.variant ? `<span class="variant">${track.variant}</span>` : ""}</h2>
          <p class="meta">${flag} ${track.location} · ${(track.length_m / 1000).toFixed(3)} km · ${track.corners_count} zákrut · ${track.speed_traps_count} Speed Trapy</p>
        </div>
        <button class="btn-back" id="btn-back">Zavrieť</button>
      </div>
      <div class="map-panel"><div id="map-holder"></div></div>
      <div id="section-detail" class="section-detail"></div>
      <section class="leaderboard">
        <h3>Hlavný rebríček — ${track.name}</h3>
        <table class="leader-table">
          <thead><tr><th>#</th><th>Auto</th><th>Čas kola</th><th>Zdroj</th></tr></thead>
          <tbody id="leader-body"></tbody>
        </table>
      </section>`;

    const mapApi = createTrackMap(track, {
      onSelect: (itemId, type) => {
        const list = type === "trap" ? track.speedTraps : track.corners;
        const idx = list.findIndex((c) => c.id === itemId);
        if (idx < 0) return;
        const item = { ...list[idx], kind: type, index: idx };
        const alreadySelected = state.selectedId === itemId;
        state.selectedId = alreadySelected ? null : itemId;
        state.selectedLapId = null;
        state.map.setSelected(state.selectedId);
        state.map.setLap(null);
        if (alreadySelected) {
          clearDetail();
        } else {
          renderDetail(item);
        }
        document.querySelectorAll("#leader-body .lap-row").forEach((r) => r.classList.remove("selected"));
      },
    });
    document.getElementById("map-holder").appendChild(mapApi.el);
    state.map = mapApi;

    renderLeaderboard();

    document.getElementById("leader-body").addEventListener("click", (e) => {
      const row = e.target.closest("tr.lap-row");
      if (row) selectLap(row.dataset.lap);
    });
    document.getElementById("leader-body").addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const row = e.target.closest("tr.lap-row");
      if (row) {
        e.preventDefault();
        selectLap(row.dataset.lap);
      }
    });

    document.getElementById("btn-back").addEventListener("click", () => closeTrack());

    els.detail.classList.add("open");
    els.detail.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error(err);
    alert("Nepodarilo sa načítať dáta okruhu. Skús to prosím znova.");
  }
}

function selectLap(lapId) {
  const lap = state.laps.find((l) => l.id === lapId);
  if (!lap) return;
  state.selectedLapId = lapId;
  state.map.setLap(lap);
  document.querySelectorAll("#leader-body .lap-row").forEach((r) => {
    r.classList.toggle("selected", r.dataset.lap === lapId);
  });
}

function closeTrack() {
  state.track = null;
  state.map = null;
  els.detail.classList.remove("open");
  els.detailInner.innerHTML = "";
  clearDetail();
  document.querySelectorAll(".card").forEach((c) => c.classList.remove("active"));
}

loadTrackList();
