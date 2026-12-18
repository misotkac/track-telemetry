export function createTrackMap(track, { onSelect } = {}) {
  const el = document.createElement("div");
  el.className = "track-map-wrap";

  const fallback = document.createElement("div");
  fallback.className = "map-fallback";
  fallback.textContent = track.id;
  el.appendChild(fallback);

  if (track.mapImage) {
    const img = document.createElement("img");
    img.className = "track-map-img";
    img.alt = `Mapa okruhu ${track.name}`;
    img.src = track.mapImage;
    img.addEventListener("load", () => fallback.remove());
    img.addEventListener("error", () => img.remove());
    el.appendChild(img);
  }

  const labels = [];

  function addLabel(item, type, point) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `point-label point-${type}`;
    btn.style.left = `${point[0] * 100}%`;
    btn.style.top = `${point[1] * 100}%`;
    btn.setAttribute("aria-label", item.name);

    const name = document.createElement("span");
    name.className = "point-name";
    name.textContent = item.id;
    const speed = document.createElement("span");
    speed.className = "point-speed";

    btn.appendChild(name);
    btn.appendChild(speed);

    btn.addEventListener("click", () => onSelect?.(item.id, type));
    el.appendChild(btn);
    labels.push({ item, type, btn, speed });
  }

  for (const c of track.corners) {
    addLabel(c, "corner", track.points[c.point]);
  }
  for (const t of track.speedTraps) {
    addLabel(t, "trap", track.points[t.point]);
  }

  let selectedId = null;
  let lap = null;

  function refresh() {
    for (const l of labels) {
      l.btn.classList.toggle("selected", l.item.id === selectedId);
      const section = l.type === "corner" ? lap?.corners : lap?.speedTraps;
      const v = section?.find((s) => s.id === l.item.id);
      l.speed.textContent = v ? `${v.speed_kmh} km/h` : "";
      l.speed.classList.toggle("shown", Boolean(v));
    }
  }

  return {
    el,
    setSelected(id) {
      selectedId = id;
      refresh();
    },
    setLap(l) {
      lap = l;
      refresh();
    },
  };
}
