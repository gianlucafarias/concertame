import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Polyline, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type LatLng = [number, number];
type Phase = "request" | "budget" | "approved" | "enroute" | "completed";

/* ─── Activity definitions ─── */
interface ActivityDef {
  id: string;
  clientPos: LatLng;
  proPos: LatLng;
  labels: Record<Phase, { clientLabel: string; clientSub: string; proLabel: string; proSub: string; clientIcon: string; proIcon: string }>;
}

const activityDefs: ActivityDef[] = [
  {
    id: "elec",
    clientPos: [41.428, 2.098],
    proPos: [41.378, 2.188],
    labels: {
      request: { clientLabel: "Busco electricista urgente", clientSub: "Gràcia · Hace 1 min", proLabel: "", proSub: "", clientIcon: "⚡", proIcon: "" },
      budget: { clientLabel: "Busco electricista urgente", clientSub: "Gràcia · 1 presupuesto", proLabel: "Presupuesto: €72", proSub: "Laura Costa · ★ 4.8", clientIcon: "⚡", proIcon: "📋" },
      approved: { clientLabel: "Presupuesto aprobado ✓", clientSub: "Laura Costa · €72", proLabel: "¡Aceptado!", proSub: "Preparando material", clientIcon: "✓", proIcon: "👍" },
      enroute: { clientLabel: "Esperando a Laura…", clientSub: "Profesional en camino", proLabel: "Laura · En ruta", proSub: "Llegando en ~12 min", clientIcon: "⏳", proIcon: "🚗" },
      completed: { clientLabel: "★ 4.8 · Servicio cerrado", clientSub: "€72 · Electricidad", proLabel: "Trabajo terminado", proSub: "+€72 ganados", clientIcon: "★", proIcon: "✓" },
    },
  },
  {
    id: "font",
    clientPos: [41.346, 2.1],
    proPos: [41.414, 2.206],
    labels: {
      request: { clientLabel: "Necesito fontanero hoy", clientSub: "Eixample · Fuga bajo el fregadero", proLabel: "", proSub: "", clientIcon: "🔧", proIcon: "" },
      budget: { clientLabel: "Necesito fontanero hoy", clientSub: "Eixample · 2 presupuestos", proLabel: "Presupuesto: €65", proSub: "Sergio Ferrer · ★ 4.9", clientIcon: "🔧", proIcon: "📋" },
      approved: { clientLabel: "Presupuesto aprobado ✓", clientSub: "Sergio Ferrer · €65", proLabel: "¡Cliente aceptó!", proSub: "Preparando herramientas", clientIcon: "✓", proIcon: "👍" },
      enroute: { clientLabel: "Esperando a Sergio…", clientSub: "Profesional en camino", proLabel: "Sergio · En ruta", proSub: "Llegando en ~8 min", clientIcon: "⏳", proIcon: "🚗" },
      completed: { clientLabel: "★ 4.9 · Fuga resuelta", clientSub: "€65 · Fontanería", proLabel: "Servicio cerrado", proSub: "+€65 ganados", clientIcon: "★", proIcon: "✓" },
    },
  },
  {
    id: "clima",
    clientPos: [41.424, 2.228],
    proPos: [41.364, 2.122],
    labels: {
      request: { clientLabel: "Técnica de climatización", clientSub: "Sant Martí · El aire no enfría", proLabel: "", proSub: "", clientIcon: "❄️", proIcon: "" },
      budget: { clientLabel: "Técnica de climatización", clientSub: "Sant Martí · 1 presupuesto", proLabel: "Presupuesto: €79", proSub: "Nuria Soler · ★ 4.7", clientIcon: "❄️", proIcon: "📋" },
      approved: { clientLabel: "Presupuesto aprobado ✓", clientSub: "Nuria Soler · €79", proLabel: "¡Aceptado!", proSub: "Salida inmediata", clientIcon: "✓", proIcon: "👍" },
      enroute: { clientLabel: "Esperando a Nuria…", clientSub: "Profesional en camino", proLabel: "Nuria · En ruta", proSub: "Llegando en ~15 min", clientIcon: "⏳", proIcon: "🚗" },
      completed: { clientLabel: "★ 4.7 · Problema resuelto", clientSub: "€79 · Climatización", proLabel: "Servicio finalizado", proSub: "+€79 ganados", clientIcon: "★", proIcon: "✓" },
    },
  },
];

const phaseOrder: Phase[] = ["request", "budget", "approved", "enroute", "completed"];
const phaseDurations: Record<Phase, number> = {
  request: 2800,
  budget: 2500,
  approved: 2200,
  enroute: 3500,
  completed: 2500,
};

const phaseColors: Record<Phase, { bg: string; soft: string; border: string }> = {
  request: { bg: "hsl(var(--primary))", soft: "hsl(var(--primary) / 0.14)", border: "hsl(var(--primary) / 0.55)" },
  budget: { bg: "hsl(var(--warning))", soft: "hsl(var(--warning) / 0.16)", border: "hsl(var(--warning) / 0.55)" },
  approved: { bg: "hsl(var(--success))", soft: "hsl(var(--success) / 0.16)", border: "hsl(var(--success) / 0.55)" },
  enroute: { bg: "hsl(var(--warning))", soft: "hsl(var(--warning) / 0.18)", border: "hsl(var(--warning) / 0.55)" },
  completed: { bg: "hsl(var(--success))", soft: "hsl(var(--success) / 0.16)", border: "hsl(var(--success) / 0.55)" },
};

/* ─── OSRM route fetch ─── */
const fetchStreetRoute = async (from: LatLng, to: LatLng, signal?: AbortSignal): Promise<LatLng[] | null> => {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson&steps=false`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const json = await res.json();
    const coords = json?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined;
    if (!coords || coords.length < 2) return null;
    return coords.map(([lng, lat]) => [lat, lng]);
  } catch {
    return null;
  }
};

/* ─── Bubble builder ─── */
const buildBubbleIcon = (
  label: string, sub: string, phase: Phase, icon: string,
  side: "left" | "right", opacity: number, showProgress = false
) => {
  const c = phaseColors[phase];
  const transform = side === "left"
    ? "translateX(-100%) translateX(-8px) translateY(-50%)"
    : "translateX(8px) translateY(-50%)";

  return L.divIcon({
    className: "activity-bubble",
    html: `<div style="
      position:absolute; ${side}:0; top:50%; transform:${transform};
      width:178px; background:hsl(var(--card)); border:1.5px solid ${c.border};
      border-radius:11px; padding:6px 8px;
      box-shadow:0 4px 14px hsl(var(--foreground) / 0.08);
      font-family:var(--font-body); pointer-events:none;
      opacity:${opacity}; 
      transform:${transform} translateY(${opacity === 0 ? "12px" : "0px"});
      transition:opacity 0.8s cubic-bezier(0.4,0,0.2,1), transform 0.8s cubic-bezier(0.4,0,0.2,1);
    ">
      <div style="display:flex;align-items:center;gap:6px;">
        <div style="width:22px;height:22px;border-radius:7px;background:${c.soft};display:flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0;">${icon}</div>
        <div style="min-width:0;">
          <div style="font-size:10px;font-weight:700;color:hsl(var(--foreground));line-height:1.3;">${label}</div>
          <div style="font-size:8px;color:hsl(var(--muted-foreground));line-height:1.3;margin-top:1px;">${sub}</div>
        </div>
      </div>
      ${showProgress ? `<div style="margin-top:5px;height:2.5px;border-radius:999px;background:hsl(var(--muted));overflow:hidden;"><div style="height:100%;width:0%;background:${c.bg};border-radius:999px;animation:progress-fill 3s linear forwards;"></div></div>` : ""}
      ${phase === "completed" ? `<div style="display:flex;gap:1px;margin-top:3px;">${"★★★★★".split("").map(() => `<span style="color:hsl(var(--warning));font-size:8px;">★</span>`).join("")}</div>` : ""}
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

/* ─── Staggered schedule: which activities are visible at any time ─── */
// Each activity has a start delay and runs through all 5 phases then disappears,
// then re-appears after a gap. We show 2-3 at a time.
interface ActiveActivity {
  defIdx: number;
  phase: Phase;
  phaseProgress: number;
  opacity: number;
  proOpacity: number; // separate opacity for pro bubble
}

/* ─── Energy pulse polyline via SVG overlay ─── */
const EnergyRoute = ({ route, phase }: { route: LatLng[]; phase: Phase }) => {
  const map = useMap();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const glowRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (route.length < 2) return;

    // Create SVG overlay
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.style.position = "absolute";
    svg.style.top = "0";
    svg.style.left = "0";
    svg.style.width = "100%";
    svg.style.height = "100%";
    svg.style.pointerEvents = "none";
    svg.style.zIndex = "450";
    svg.style.overflow = "visible";

    const pane = map.getPane("overlayPane");
    if (!pane) return;
    pane.appendChild(svg);
    svgRef.current = svg;

    // Base path (faint)
    const basePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    basePath.setAttribute("fill", "none");
    basePath.style.stroke = "hsl(var(--primary))";
    basePath.style.strokeOpacity = "0.22";
    basePath.style.strokeWidth = "2.2";
    basePath.style.strokeDasharray = "6 6";
    svg.appendChild(basePath);

    // Energy glow path
    const glow = document.createElementNS("http://www.w3.org/2000/svg", "path");
    glow.setAttribute("fill", "none");
    const color = phase === "completed" ? "hsl(var(--success))" : "hsl(var(--primary))";
    glow.style.stroke = color;
    glow.style.strokeOpacity = "0.95";
    glow.style.strokeWidth = "5";
    glow.setAttribute("stroke-linecap", "round");
    glow.setAttribute("filter", "url(#energyGlow)");
    svg.appendChild(glow);
    glowRef.current = glow;

    // Energy pulse path
    const energyPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    energyPath.setAttribute("fill", "none");
    energyPath.style.stroke = color;
    energyPath.style.strokeOpacity = "1";
    energyPath.style.strokeWidth = "3.2";
    energyPath.setAttribute("stroke-linecap", "round");
    svg.appendChild(energyPath);
    pathRef.current = energyPath;

    // SVG filter for glow
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    defs.innerHTML = `<filter id="energyGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    svg.appendChild(defs);

    const updatePath = () => {
      const points = route.map(([lat, lng]) => map.latLngToLayerPoint(L.latLng(lat, lng)));
      const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
      basePath.setAttribute("d", d);
      energyPath.setAttribute("d", d);
      glow.setAttribute("d", d);

      const len = energyPath.getTotalLength();
      // Energy pulse: short bright segment that slides along repeatedly
      const segLen = len * 0.24;
      energyPath.setAttribute("stroke-dasharray", `${segLen} ${len - segLen}`);
      energyPath.style.animation = `energy-slide ${0.9}s linear infinite`;
      energyPath.style.setProperty("--path-len", `${len}`);

      glow.setAttribute("stroke-dasharray", `${segLen * 0.65} ${len - segLen * 0.65}`);
      glow.style.animation = `energy-slide ${0.9}s linear infinite`;
      glow.style.setProperty("--path-len", `${len}`);
    };

    updatePath();
    map.on("move zoom viewreset", updatePath);

    return () => {
      map.off("move zoom viewreset", updatePath);
      if (svgRef.current && pane.contains(svgRef.current)) {
        pane.removeChild(svgRef.current);
      }
    };
  }, [map, route, phase]);

  return null;
};

/* ─── Bubble markers as DOM overlay ─── */
const BubbleOverlay = ({ pos, label, sub, phase, icon, side, opacity, showProgress }: {
  pos: LatLng; label: string; sub: string; phase: Phase; icon: string;
  side: "left" | "right"; opacity: number; showProgress?: boolean;
}) => {
  const map = useMap();
  const markerRef = useRef<L.Marker | null>(null);

  // Create marker once
  useEffect(() => {
    const wrapper = document.createElement("div");
    wrapper.className = "bubble-motion-wrapper";
    wrapper.style.transition = "opacity 0.8s cubic-bezier(0.4,0,0.2,1), transform 0.8s cubic-bezier(0.4,0,0.2,1)";
    wrapper.style.opacity = "0";
    wrapper.style.transform = "translateY(16px)";

    const divIcon = L.divIcon({
      className: "activity-bubble",
      html: wrapper.outerHTML,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    const marker = L.marker(pos, { icon: divIcon, interactive: false });
    marker.addTo(map);
    markerRef.current = marker;

    return () => { marker.remove(); };
  }, [map, pos]);

  // Update content and opacity/transform
  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;

    const el = marker.getElement();
    if (!el) return;

    const c = phaseColors[phase];
    const transformBubble = side === "left"
      ? "translateX(-100%) translateX(-8px) translateY(-50%)"
      : "translateX(8px) translateY(-50%)";

    const inner = `
      <div style="
        position:absolute; ${side}:0; top:50%; transform:${transformBubble};
        width:178px; background:hsl(var(--card)); border:1.5px solid ${c.border};
        border-radius:11px; padding:6px 8px;
        box-shadow:0 4px 14px hsl(var(--foreground) / 0.08);
        font-family:var(--font-body); pointer-events:none;
      ">
        <div style="display:flex;align-items:center;gap:6px;">
          <div style="width:22px;height:22px;border-radius:7px;background:${c.soft};display:flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0;">${icon}</div>
          <div style="min-width:0;">
            <div style="font-size:10px;font-weight:700;color:hsl(var(--foreground));line-height:1.3;">${label}</div>
            <div style="font-size:8px;color:hsl(var(--muted-foreground));line-height:1.3;margin-top:1px;">${sub}</div>
          </div>
        </div>
        ${showProgress ? `<div style="margin-top:5px;height:2.5px;border-radius:999px;background:hsl(var(--muted));overflow:hidden;"><div style="height:100%;width:0%;background:${c.bg};border-radius:999px;animation:progress-fill 3s linear forwards;"></div></div>` : ""}
        ${phase === "completed" ? `<div style="display:flex;gap:1px;margin-top:3px;">${"★★★★★".split("").map(() => `<span style="color:hsl(var(--warning));font-size:8px;">★</span>`).join("")}</div>` : ""}
      </div>
    `;

    const motionWrapper = el.querySelector(".bubble-motion-wrapper") as HTMLElement | null;
    if (!motionWrapper) return;

    motionWrapper.innerHTML = inner;
    requestAnimationFrame(() => {
      motionWrapper.style.opacity = String(opacity);
      motionWrapper.style.transform = opacity === 0 ? "translateY(16px)" : "translateY(0px)";
    });
  }, [label, sub, phase, icon, side, opacity, showProgress]);

  return null;
};

/* ─── Main component ─── */
const LiveActivityHero = () => {
  const [streetRoutes, setStreetRoutes] = useState<Record<string, LatLng[]>>({});
  const [visibleActivities, setVisibleActivities] = useState<ActiveActivity[]>([]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Fetch routes
  useEffect(() => {
    const ac = new AbortController();
    Promise.all(
      activityDefs.map(async (a) => {
        const route = await fetchStreetRoute(a.proPos, a.clientPos, ac.signal);
        return { id: a.id, route };
      })
    ).then((results) => {
      const map: Record<string, LatLng[]> = {};
      results.forEach(({ id, route }) => {
        if (route && route.length > 1) map[id] = route;
      });
      setStreetRoutes(map);
    });
    return () => ac.abort();
  }, []);

  // Orchestrate: stagger activities appearing/disappearing
  const scheduleActivity = useCallback((defIdx: number, delay: number) => {
    const timer = setTimeout(() => {
      // Fade in client bubble first
      setVisibleActivities(prev => [
        ...prev.filter(a => a.defIdx !== defIdx),
        { defIdx, phase: "request", phaseProgress: 0, opacity: 0, proOpacity: 0 }
      ]);

      // Client opacity to 1
      setTimeout(() => {
        setVisibleActivities(prev =>
          prev.map(a => a.defIdx === defIdx ? { ...a, opacity: 1 } : a)
        );
      }, 50);

      // Cycle through phases with staggered pro bubble
      let elapsed = 0;
      phaseOrder.forEach((phase) => {
        const dur = phaseDurations[phase];

        // Set phase + hide pro initially
        const phaseTimer = setTimeout(() => {
          setVisibleActivities(prev =>
            prev.map(a => a.defIdx === defIdx ? { ...a, phase, phaseProgress: 0, proOpacity: 0 } : a)
          );
        }, elapsed);
        timersRef.current.push(phaseTimer);

        // Show pro bubble after 800ms delay (if phase has pro label)
        if (phase !== "request") {
          const proTimer = setTimeout(() => {
            setVisibleActivities(prev =>
              prev.map(a => a.defIdx === defIdx ? { ...a, proOpacity: 1 } : a)
            );
          }, elapsed + 800);
          timersRef.current.push(proTimer);
        }

        elapsed += dur;
      });

      // Fade out after all phases
      const fadeTimer = setTimeout(() => {
        setVisibleActivities(prev =>
          prev.map(a => a.defIdx === defIdx ? { ...a, opacity: 0, proOpacity: 0 } : a)
        );
      }, elapsed - 400);
      timersRef.current.push(fadeTimer);

      // Remove and reschedule
      const removeTimer = setTimeout(() => {
        setVisibleActivities(prev => prev.filter(a => a.defIdx !== defIdx));
        scheduleActivity(defIdx, 2000 + Math.random() * 3000);
      }, elapsed + 600);
      timersRef.current.push(removeTimer);

    }, delay);
    timersRef.current.push(timer);
  }, []);

  useEffect(() => {
    // Stagger initial appearances: 0s, 2s, 4.5s, 7s, 9.5s
    const delays = [0, 2000, 4500, 7000, 9500];
    activityDefs.forEach((_, idx) => {
      scheduleActivity(idx, delays[idx]);
    });

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [scheduleActivity]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <style>{`
        .activity-bubble { background: none !important; border: none !important; }
        .leaflet-container { z-index: 1 !important; }
        .leaflet-control-attribution { display: none !important; }
        @keyframes progress-fill { from { width: 0%; } to { width: 92%; } }
        @keyframes energy-slide {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: calc(-1 * var(--path-len, 500)); }
        }
      `}</style>

      <div className="absolute inset-0 opacity-[0.52] saturate-[0.55] contrast-[1.05]">
        <MapContainer
          center={[41.402, 2.145]}
          zoom={12}
          zoomControl={false}
          dragging={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          touchZoom={false}
          keyboard={false}
          attributionControl={false}
          style={{ width: "100%", height: "100%", cursor: "default" }}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />

          {visibleActivities.map((a) => {
            const def = activityDefs[a.defIdx];
            const labels = def.labels[a.phase];
            const route = streetRoutes[def.id] || [];
            const showRoute = ["budget", "approved", "enroute", "completed"].includes(a.phase) && route.length > 1;

            return (
              <ActivityGroup
                key={def.id}
                def={def}
                labels={labels}
                phase={a.phase}
                opacity={a.opacity}
                proOpacity={a.proOpacity}
                route={route}
                showRoute={showRoute}
              />
            );
          })}
        </MapContainer>
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-background/45 via-background/20 to-background" style={{ zIndex: 2 }} />
    </div>
  );
};

/* ─── Per-activity group ─── */
const ActivityGroup = ({ def, labels, phase, opacity, proOpacity, route, showRoute }: {
  def: ActivityDef;
  labels: { clientLabel: string; clientSub: string; proLabel: string; proSub: string; clientIcon: string; proIcon: string };
  phase: Phase;
  opacity: number;
  proOpacity: number;
  route: LatLng[];
  showRoute: boolean;
}) => {
  return (
    <>
      <BubbleOverlay
        pos={def.clientPos}
        label={labels.clientLabel}
        sub={labels.clientSub}
        phase={phase}
        icon={labels.clientIcon}
        side="left"
        opacity={opacity}
      />

      {labels.proLabel && (
        <BubbleOverlay
          pos={def.proPos}
          label={labels.proLabel}
          sub={labels.proSub}
          phase={phase}
          icon={labels.proIcon}
          side="right"
          opacity={proOpacity}
          showProgress={phase === "enroute"}
        />
      )}

      {showRoute && proOpacity > 0 && <EnergyRoute route={route} phase={phase} />}
    </>
  );
};

export default LiveActivityHero;
