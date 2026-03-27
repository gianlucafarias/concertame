import { useEffect, useMemo } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { AlertTriangle, Clock3, MapPin, Users } from "lucide-react";

export interface DemandZoneSummary {
  categoryBreakdown: Array<{ count: number; label: string }>;
  center: [number, number];
  dominantCategory: string;
  id: string;
  label: string;
  radiusMeters: number;
  requestCount: number;
  urgentCount: number;
}

interface ProfessionalDemandMapViewProps {
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string | null) => void;
  zones: DemandZoneSummary[];
}

const categoryColors: Record<string, string> = {
  Fontanería: "#2563eb",
  Electricidad: "#f59e0b",
  Climatización: "#06b6d4",
};

const createDemandIcon = (zone: DemandZoneSummary, isSelected: boolean) => {
  const baseColor = zone.urgentCount > 0 ? "#dc2626" : categoryColors[zone.dominantCategory] ?? "#2563eb";
  const size = Math.min(64, 40 + zone.requestCount * 4);
  const shadow = zone.urgentCount > 0 ? "0 14px 36px rgba(220,38,38,0.28)" : "0 14px 36px rgba(37,99,235,0.22)";

  return L.divIcon({
    className: "demand-zone-marker",
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:999px;
      background:${isSelected ? baseColor : "rgba(255,255,255,0.96)"};
      color:${isSelected ? "#ffffff" : baseColor};
      border:${isSelected ? 0 : 2}px solid ${baseColor};
      box-shadow:${shadow};
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      font-family:system-ui;
      font-weight:700;
      line-height:1;
    ">
      <span style="font-size:15px;">${zone.requestCount}</span>
      <span style="font-size:9px;opacity:${isSelected ? 0.9 : 0.72};letter-spacing:0.08em;text-transform:uppercase;margin-top:2px;">${zone.urgentCount > 0 ? "urgent" : "zona"}</span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const FitToDemand = ({ centers }: { centers: [number, number][] }) => {
  const map = useMap();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      map.invalidateSize(false);
    });

    if (centers.length === 0) {
      return () => window.cancelAnimationFrame(frame);
    }
    if (centers.length === 1) {
      map.setView(centers[0], 13);
      return () => window.cancelAnimationFrame(frame);
    }

    map.fitBounds(L.latLngBounds(centers), {
      padding: [56, 56],
      maxZoom: 13,
      animate: false,
    });

    return () => window.cancelAnimationFrame(frame);
  }, [centers, map]);

  return null;
};

const ProfessionalDemandMapView = ({
  selectedZoneId,
  onSelectZone,
  zones,
}: ProfessionalDemandMapViewProps) => {
  const mapCenters = useMemo(() => zones.map((zone) => zone.center), [zones]);
  const defaultCenter: [number, number] = zones[0]?.center ?? [41.3874, 2.1686];

  return (
    <div className="relative h-full min-h-full w-full overflow-hidden">
      <style>{`
        .demand-zone-marker { background: none !important; border: none !important; }
        .leaflet-control-attribution { font-size: 9px !important; opacity: 0.6; }
        .leaflet-container { z-index: 1 !important; }
      `}</style>

      <MapContainer
        center={defaultCenter}
        zoom={12}
        style={{ width: "100%", height: "100%" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <FitToDemand centers={mapCenters} />

        {zones.map((zone) => {
          const baseColor = zone.urgentCount > 0 ? "#dc2626" : categoryColors[zone.dominantCategory] ?? "#2563eb";
          const isSelected = zone.id === selectedZoneId;

          return (
            <div key={zone.id}>
              <Circle
                center={zone.center}
                radius={zone.radiusMeters}
                pathOptions={{
                  color: baseColor,
                  fillColor: baseColor,
                  fillOpacity: isSelected ? 0.14 : 0.08,
                  weight: isSelected ? 2 : 1,
                  opacity: isSelected ? 0.9 : 0.45,
                }}
                eventHandlers={{ click: () => onSelectZone(isSelected ? null : zone.id) }}
              />
              <Marker
                position={zone.center}
                icon={createDemandIcon(zone, isSelected)}
                eventHandlers={{ click: () => onSelectZone(isSelected ? null : zone.id) }}
              >
                <Popup closeButton={false}>
                  <div className="min-w-[200px] p-1">
                    <p className="flex items-center gap-1 text-sm font-semibold text-gray-900">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      {zone.label}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-gray-600">
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {zone.requestCount} solicitudes
                      </span>
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {zone.urgentCount} urgentes
                      </span>
                    </div>
                    <div className="mt-2 space-y-1 text-[11px] text-gray-600">
                      {zone.categoryBreakdown.map((item) => (
                        <p key={item.label}>
                          {item.label}: {item.count}
                        </p>
                      ))}
                    </div>
                    <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-blue-600">
                      <Clock3 className="h-3.5 w-3.5" />
                      Ubicación aproximada por zona
                    </p>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default ProfessionalDemandMapView;
