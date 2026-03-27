import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Star, Shield, Clock, Navigation } from "lucide-react";
import { motion } from "framer-motion";
import type { MarketplaceProfessional } from "@/lib/marketplace";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const createProIcon = (specialty: string, isSelected: boolean, rating: number) => {
  const colors: Record<string, string> = {
    "Fontanería": "#2563eb",
    "Electricidad": "#f59e0b",
    "Climatización": "#06b6d4",
  };
  const color = colors[specialty] || "#2563eb";
  const size = isSelected ? 44 : 36;
  const border = isSelected ? 4 : 2;

  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${isSelected ? color : 'white'};
      border:${border}px solid ${color};
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 4px 12px rgba(0,0,0,0.2);
      transition:all 0.2s;
      color:${isSelected ? 'white' : color};
      font-weight:700;font-size:${isSelected ? 13 : 11}px;
      font-family:system-ui;
      gap:1px;
    "><span style="font-size:${isSelected ? 10 : 8}px;line-height:1;">★</span>${rating}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const createUserIcon = () =>
  L.divIcon({
    className: "user-marker",
    html: `<div style="position:relative">
      <div style="width:16px;height:16px;border-radius:50%;background:#2563eb;border:3px solid white;box-shadow:0 2px 8px rgba(37,99,235,0.5)"></div>
      <div style="position:absolute;inset:-8px;border-radius:50%;background:rgba(37,99,235,0.15);animation:pulse 2s infinite"></div>
    </div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

interface MapViewProps {
  professionals: MarketplaceProfessional[];
  selectedPro: MarketplaceProfessional | null;
  onSelectPro: (pro: MarketplaceProfessional) => void;
  userLocation: [number, number] | null;
  onLocateUser: () => void;
  trackingPro?: MarketplaceProfessional | null;
}

// Component to fly to selected marker
const FlyTo = ({ position, zoom }: { position: [number, number]; zoom?: number }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(position, zoom || map.getZoom(), { duration: 0.8 });
  }, [map, position, zoom]);
  return null;
};

const FitMapToMarkers = ({ points }: { points: [number, number][] }) => {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) {
      return;
    }
    if (points.length === 1) {
      map.setView(points[0], Math.max(map.getZoom(), 13));
      return;
    }

    map.fitBounds(L.latLngBounds(points), {
      padding: [32, 32],
      maxZoom: 14,
      animate: false,
    });
  }, [map, points]);

  return null;
};

const ProfessionalMapView = ({ professionals, selectedPro, onSelectPro, userLocation, onLocateUser, trackingPro }: MapViewProps) => {
  const defaultCenter: [number, number] =
    userLocation ||
    (selectedPro ? [selectedPro.lat, selectedPro.lng] : null) ||
    (trackingPro ? [trackingPro.lat, trackingPro.lng] : null) ||
    (professionals[0] ? [professionals[0].lat, professionals[0].lng] : [41.3874, 2.1686]);
  const mapPoints: [number, number][] = [
    ...(userLocation ? [userLocation] : []),
    ...professionals.map((professional) => [professional.lat, professional.lng] as [number, number]),
  ];
  
  return (
    <div className="relative w-full h-full">
      <style>{`
        .custom-marker, .user-marker { background: none !important; border: none !important; }
        @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 0.4; } 50% { transform: scale(1.8); opacity: 0; } }
        .leaflet-control-attribution { font-size: 9px !important; opacity: 0.6; }
        .leaflet-container { z-index: 1 !important; }
      `}</style>
      
      <MapContainer
        center={defaultCenter}
        zoom={14}
        style={{ width: "100%", height: "100%" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {selectedPro ? <FlyTo position={[selectedPro.lat, selectedPro.lng]} /> : <FitMapToMarkers points={mapPoints} />}

        {/* User location */}
        {userLocation && (
          <>
            <Marker position={userLocation} icon={createUserIcon()} />
            <Circle center={userLocation} radius={800} pathOptions={{ color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.05, weight: 1 }} />
          </>
        )}

        {/* Professional markers */}
        {professionals.map((pro) => (
          <Marker
            key={pro.id}
            position={[pro.lat, pro.lng]}
            icon={createProIcon(pro.specialty, selectedPro?.id === pro.id, pro.rating)}
            eventHandlers={{ click: () => onSelectPro(pro) }}
          >
            <Popup className="pro-popup" closeButton={false}>
              <div className="p-1 min-w-[180px]">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                    {pro.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                      {pro.name}
                      {pro.verified && <Shield className="w-3 h-3 text-green-500" />}
                    </p>
                    <p className="text-[10px] text-gray-500">{pro.specialty}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-gray-500 mt-1">
                  <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-400 fill-amber-400" />{pro.rating}</span>
                  <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" />{pro.available}</span>
                  <span className="font-semibold text-blue-600">{pro.rate}€</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Tracking simulation */}
        {trackingPro && (
          <Marker
            position={[trackingPro.lat + 0.003, trackingPro.lng - 0.002]}
            icon={L.divIcon({
              className: "custom-marker",
              html: `<div style="width:32px;height:32px;border-radius:50%;background:#16a34a;border:3px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(22,163,74,0.4);color:white;font-size:14px;">🚗</div>`,
              iconSize: [32, 32],
              iconAnchor: [16, 16],
            })}
          />
        )}
      </MapContainer>

      {/* Locate me button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onLocateUser}
        className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-card border border-border shadow-elegant flex items-center justify-center hover:bg-secondary transition-colors"
        title="Mi ubicación"
      >
        <Navigation className="w-4 h-4 text-primary" />
      </motion.button>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-card/90 backdrop-blur-sm rounded-xl border border-border p-2.5 shadow-sm">
        <div className="space-y-1.5">
          {[
            { color: "#2563eb", label: "Fontanería" },
            { color: "#f59e0b", label: "Electricidad" },
            { color: "#06b6d4", label: "Climatización" },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
              <span className="text-[10px] text-muted-foreground font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfessionalMapView;
