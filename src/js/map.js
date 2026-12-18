const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function pathThrough(points) {
  return (
    "M " +
    points.map(([x, y]) => `${(x * 100).toFixed(2)} ${(y * 100).toFixed(2)}`).join(" L ") +
    " Z"
  );
}

const COLORS = {
  corner: "#ff7a1a",
  trap: "#2ea8ff",
};

export function createMap(track, { onSelect } = {}) {
  const svg = svgEl("svg", {
    viewBox: "-11 -11 122 122",
    class: "track-map",
    role: "img",
    "aria-label": `Mapa okruhu ${track.name}`,
  });

  const defs = svgEl("defs");
  for (const [name, color] of Object.entries(COLORS)) {
    const filter = svgEl("filter", {
      id: `glow-${name}-${track.id}`,
      x: "-80%",
      y: "-80%",
      width: "260%",
      height: "260%",
    });
    const blur = svgEl("feDropShadow", {
      dx: 0,
      dy: 0,
      stdDeviation: 2.4,
      "flood-color": color,
      "flood-opacity": 0.9,
    });
    filter.appendChild(blur);
    defs.appendChild(filter);
  }
  svg.appendChild(defs);

  const d = pathThrough(track.points);

  // red/white kerbs peeking out from under the asphalt
  svg.appendChild(svgEl("path", { d, fill: "none", stroke: "#e8362e", "stroke-width": 9.6, "stroke-linejoin": "round", "stroke-dasharray": "3 3" }));
  svg.appendChild(svgEl("path", { d, fill: "none", stroke: "#f2f2f2", "stroke-width": 9.6, "stroke-linejoin": "round", "stroke-dasharray": "3 3", "stroke-dashoffset": 3 }));
  // asphalt
  svg.appendChild(svgEl("path", { d, fill: "none", stroke: "#171a1f", "stroke-width": 7, "stroke-linejoin": "round" }));
  // subtle center line sheen
  svg.appendChild(svgEl("path", { d, fill: "none", stroke: "#2c313a", "stroke-width": 0.5, "stroke-linejoin": "round" }));

  // start line at the first speed trap
  const st1 = track.speedTraps[0];
  if (st1) {
    const pts = track.points;
    const [px, py] = pts[st1.point];
    const prev = pts[(st1.point - 1 + pts.length) % pts.length];
    const next = pts[(st1.point + 1) % pts.length];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const s = 5.5;
    svg.appendChild(
      svgEl("line", {
        x1: (px * 100 - nx * s).toFixed(2),
        y1: (py * 100 - ny * s).toFixed(2),
        x2: (px * 100 + nx * s).toFixed(2),
        y2: (py * 100 + ny * s).toFixed(2),
        stroke: "#ffffff",
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      })
    );
  }

  const markers = [];

  function addMarker(item, type) {
    const [nx, ny] = track.points[item.point];
    const x = nx * 100;
    const y = ny * 100;
    const g = svgEl("g", { class: "marker", tabindex: "0", role: "button", "aria-label": item.name });
    const hit = svgEl("circle", { cx: x, cy: y, r: 6.5, fill: "transparent" });
    const dot = svgEl("circle", { cx: x, cy: y, r: 2.6, class: "marker-dot" });
    const ring = svgEl("circle", { cx: x, cy: y, r: 3.6, class: "marker-ring" });
    const label = svgEl("text", { x, y: y - 5, class: "marker-label", "text-anchor": "middle" });
    label.textContent = item.id;
    const speed = svgEl("text", { x, y: y + 9.5, class: "marker-speed", "text-anchor": "middle" });
    g.appendChild(hit);
    g.appendChild(ring);
    g.appendChild(dot);
    g.appendChild(label);
    g.appendChild(speed);

    const activate = () => onSelect?.(item.id, type);
    g.addEventListener("click", activate);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
    svg.appendChild(g);
    markers.push({ item, type, g, dot, ring, speed });
  }

  for (const c of track.corners) addMarker(c, "corner");
  for (const t of track.speedTraps) addMarker(t, "trap");

  let selectedId = null;
  let lap = null;

  function refresh() {
    for (const m of markers) {
      const isSelected = m.item.id === selectedId;
      const color = COLORS[m.type];
      m.dot.setAttribute("fill", isSelected ? color : "#20242b");
      m.dot.setAttribute("stroke", isSelected ? color : "#4a5160");
      m.dot.setAttribute("stroke-width", "0.8");
      m.ring.setAttribute("fill", "none");
      m.ring.setAttribute("stroke", "transparent");
      if (isSelected) {
        m.ring.setAttribute("stroke", color);
        m.g.setAttribute("filter", `url(#glow-${m.type}-${track.id})`);
      } else {
        m.g.removeAttribute("filter");
      }
      if (lap) {
        const section = m.type === "corner" ? lap.corners : lap.speedTraps;
        const v = section?.find((s) => s.id === m.item.id);
        m.speed.textContent = v ? `${v.speed_kmh}` : "–";
        m.speed.classList.add("shown");
      } else {
        m.speed.textContent = "";
        m.speed.classList.remove("shown");
      }
    }
  }

  return {
    svg,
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
