"use client";

import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { GOOGLE_MAPS_JS_API, BRATISLAVA_CENTER } from "@/lib/google-maps-loader";
import { useCallback, useEffect, useRef } from "react";

export type FleetDriver = {
  id: string;
  fullName: string;
  isOnline?: boolean;
  isOnTrip?: boolean;
  currentLat?: number | null;
  currentLng?: number | null;
  vehicleType?: string | null;
  vehiclePlate?: string | null;
  phone?: string | null;
};

function carSvg(color: string) {
  return (
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
        <circle cx="18" cy="18" r="16" fill="${color}" stroke="white" stroke-width="3"/>
        <text x="18" y="23" text-anchor="middle" font-size="14">🚗</text>
      </svg>`
    )
  );
}

export default function AdminFleetMap({
  drivers,
  selectedId,
  onSelect,
}: {
  drivers: FleetDriver[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const { isLoaded } = useJsApiLoader(GOOGLE_MAPS_JS_API);
  const mapRef = useRef<google.maps.Map | null>(null);

  const withCoords = drivers.filter(
    (d) => d.currentLat != null && d.currentLng != null
  );

  const fit = useCallback(() => {
    if (!mapRef.current || withCoords.length === 0) return;
    const bounds = new google.maps.LatLngBounds();
    withCoords.forEach((d) => bounds.extend({ lat: d.currentLat!, lng: d.currentLng! }));
    mapRef.current.fitBounds(bounds, 64);
    if (withCoords.length === 1) mapRef.current.setZoom(14);
  }, [withCoords]);

  useEffect(() => {
    if (isLoaded) fit();
  }, [isLoaded, fit]);

  if (!GOOGLE_MAPS_JS_API.googleMapsApiKey) {
    return (
      <div className="h-full min-h-[320px] bg-slate-800 rounded-2xl flex items-center justify-center text-white text-sm p-6 text-center">
        Google Maps kľúč chýba — GPS súradnice vodičov sú v zozname vpravo.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="h-full min-h-[320px] bg-slate-100 rounded-2xl flex items-center justify-center text-sm text-gray-500">
        Načítavam mapu…
      </div>
    );
  }

  return (
    <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-gray-200">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%", minHeight: 320 }}
        center={BRATISLAVA_CENTER}
        zoom={12}
        options={{
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: true,
        }}
        onLoad={(map) => {
          mapRef.current = map;
          fit();
        }}
      >
        {withCoords.map((d) => (
          <Marker
            key={d.id}
            position={{ lat: d.currentLat!, lng: d.currentLng! }}
            title={`${d.fullName}${d.isOnTrip ? " (on trip)" : d.isOnline ? " (online)" : ""}`}
            icon={{
              url: carSvg(d.isOnTrip ? "#d97706" : d.isOnline ? "#16a34a" : "#6b7280"),
              scaledSize: new google.maps.Size(36, 36),
              anchor: new google.maps.Point(18, 18),
            }}
            zIndex={selectedId === d.id ? 10 : 1}
            onClick={() => onSelect?.(d.id)}
          />
        ))}
      </GoogleMap>
    </div>
  );
}
