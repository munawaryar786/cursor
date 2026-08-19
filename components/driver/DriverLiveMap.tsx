"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Circle,
  DirectionsRenderer,
  GoogleMap,
  Marker,
  TrafficLayer,
  useJsApiLoader,
} from "@react-google-maps/api";
import { GOOGLE_MAPS_JS_API, BRATISLAVA_CENTER } from "@/lib/google-maps-loader";
import { haversineMeters, headingBetween, mapsDir, stripHtml } from "@/lib/geo";
import type { TripPhase } from "@/components/driver/types";

export type GpsFix = {
  lat: number;
  lng: number;
  heading?: number | null;
  speed?: number | null;
};

export type RouteMeta = {
  distanceKm: number;
  durationMin: number;
  nextInstruction: string | null;
  nextDistanceM: number | null;
};

const mapOptions: google.maps.MapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  clickableIcons: false,
  gestureHandling: "greedy",
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  zoom: 15,
  styles: [
    { featureType: "poi", stylers: [{ visibility: "off" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] },
    { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  ],
};

function pinSvg(fill: string) {
  return (
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg width="40" height="52" viewBox="0 0 40 52" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 0C9 0 0 9 0 20c0 14 20 32 20 32s20-18 20-32C40 9 31 0 20 0z" fill="${fill}"/>
        <circle cx="20" cy="20" r="8" fill="white"/>
      </svg>`
    )
  );
}

export default function DriverLiveMap({
  gps,
  pickupAddress,
  dropoffAddress,
  phase,
  follow,
  onFollowChange,
  onRouteMeta,
}: {
  gps: GpsFix | null;
  pickupAddress: string | null;
  dropoffAddress: string | null;
  phase: TripPhase;
  follow: boolean;
  onFollowChange: (v: boolean) => void;
  onRouteMeta?: (meta: RouteMeta | null) => void;
}) {
  const { isLoaded, loadError } = useJsApiLoader(GOOGLE_MAPS_JS_API);
  const mapRef = useRef<google.maps.Map | null>(null);
  const [pickup, setPickup] = useState<google.maps.LatLngLiteral | null>(null);
  const [dropoff, setDropoff] = useState<google.maps.LatLngLiteral | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const lastRoute = useRef<{ origin: GpsFix; destKey: string; at: number } | null>(null);
  const lastGps = useRef<GpsFix | null>(null);
  const onRouteMetaRef = useRef(onRouteMeta);
  onRouteMetaRef.current = onRouteMeta;

  const destKey =
    phase === "to_dropoff" || phase === "at_pickup"
      ? dropoffAddress || ""
      : pickupAddress || "";

  const targetCoords =
    phase === "to_dropoff" ? dropoff : phase === "idle" || phase === "done" ? null : pickup;

  const geocode = useCallback((address: string, kind: "pickup" | "dropoff") => {
    if (!isLoaded || !address) return;
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address, region: "sk" }, (results, status) => {
      if (status === "OK" && results?.[0]) {
        const loc = results[0].geometry.location;
        const coords = { lat: loc.lat(), lng: loc.lng() };
        if (kind === "pickup") setPickup(coords);
        else setDropoff(coords);
      }
    });
  }, [isLoaded]);

  useEffect(() => {
    if (pickupAddress) geocode(pickupAddress, "pickup");
    else setPickup(null);
  }, [pickupAddress, geocode]);

  useEffect(() => {
    if (dropoffAddress) geocode(dropoffAddress, "dropoff");
    else setDropoff(null);
  }, [dropoffAddress, geocode]);

  useEffect(() => {
    if (!isLoaded) return;
    const origin = gps;
    const dest = targetCoords;
    if (!origin || !dest) {
      setDirections(null);
      onRouteMetaRef.current?.(null);
      return;
    }

    const destKeyNow = `${dest.lat.toFixed(5)},${dest.lng.toFixed(5)}`;
    const prev = lastRoute.current;
    const moved = prev ? haversineMeters(prev.origin, origin) : 9999;
    if (prev && prev.destKey === destKeyNow && moved < 70 && Date.now() - prev.at < 18000) {
      return;
    }

    const service = new google.maps.DirectionsService();
    const requestRoute = (withTraffic: boolean) => {
      service.route(
        {
          origin,
          destination: dest,
          travelMode: google.maps.TravelMode.DRIVING,
          ...(withTraffic
            ? {
                drivingOptions: {
                  departureTime: new Date(),
                  trafficModel: google.maps.TrafficModel.BEST_GUESS,
                },
              }
            : {}),
        },
        (result, status) => {
          if (status !== "OK" || !result) {
            if (withTraffic) requestRoute(false);
            return;
          }
          setDirections(result);
          lastRoute.current = { origin, destKey: destKeyNow, at: Date.now() };
          const step = result.routes[0]?.legs[0]?.steps[0];
          const leg = result.routes[0]?.legs[0];
          onRouteMetaRef.current?.({
            distanceKm: Math.round(((leg?.distance?.value || 0) / 1000) * 10) / 10,
            durationMin: Math.round(
              ((leg as { duration_in_traffic?: google.maps.Duration })?.duration_in_traffic?.value ||
                leg?.duration?.value ||
                0) / 60
            ),
            nextInstruction: step?.instructions ? stripHtml(step.instructions) : null,
            nextDistanceM: step?.distance?.value ?? null,
          });
        }
      );
    };
    requestRoute(true);
  }, [gps, targetCoords, isLoaded, destKey, phase]);

  useEffect(() => {
    if (!mapRef.current || !gps || !follow) return;
    mapRef.current.panTo(gps);
  }, [gps, follow]);

  useEffect(() => {
    if (gps) lastGps.current = gps;
  }, [gps]);

  const heading =
    gps?.heading && gps.heading >= 0
      ? gps.heading
      : gps && lastGps.current && haversineMeters(lastGps.current, gps) > 8
        ? headingBetween(lastGps.current, gps)
        : gps?.heading || 0;

  const recenter = () => {
    onFollowChange(true);
    if (mapRef.current && gps) {
      mapRef.current.panTo(gps);
      mapRef.current.setZoom(16);
    }
  };

  const navTarget =
    phase === "to_dropoff" ? dropoffAddress : pickupAddress;

  if (loadError || !GOOGLE_MAPS_JS_API.googleMapsApiKey) {
    return (
      <div className="absolute inset-0 bg-slate-800 flex items-end justify-center pb-40">
        <div className="text-center text-white px-6">
          <p className="text-lg font-bold mb-1">Mapa nie je dostupná</p>
          <p className="text-sm text-white/70 mb-4">
            Chýba Google Maps kľúč, alebo mapa sa nenačítala.
          </p>
          {navTarget && (
            <a
              href={mapsDir(navTarget, gps)}
              className="inline-block px-4 py-2 bg-white text-slate-900 rounded-xl text-sm font-semibold"
            >
              Otvoriť Google Maps
            </a>
          )}
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
        <p className="text-sm text-slate-500">Načítavam mapu…</p>
      </div>
    );
  }

  const center = gps || pickup || BRATISLAVA_CENTER;

  return (
    <div className="absolute inset-0">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={center}
        zoom={15}
        options={mapOptions}
        onLoad={(map) => {
          mapRef.current = map;
        }}
        onDragStart={() => onFollowChange(false)}
      >
        <TrafficLayer />

        {pickup && (phase === "to_pickup" || phase === "at_pickup" || phase === "to_dropoff") && (
          <>
            <Circle
              center={pickup}
              radius={45}
              options={{
                fillColor: "#34D186",
                fillOpacity: 0.18,
                strokeColor: "#2BB974",
                strokeWeight: 2,
              }}
            />
            <Marker
              position={pickup}
              title={pickupAddress || "Pickup"}
              icon={{
                url: pinSvg("#22c55e"),
                scaledSize: new google.maps.Size(40, 52),
                anchor: new google.maps.Point(20, 52),
              }}
            />
          </>
        )}

        {dropoff && (phase === "at_pickup" || phase === "to_dropoff") && (
          <Marker
            position={dropoff}
            title={dropoffAddress || "Cieľ"}
            icon={{
              url: pinSvg("#ef4444"),
              scaledSize: new google.maps.Size(40, 52),
              anchor: new google.maps.Point(20, 52),
            }}
          />
        )}

        {gps && (
          <Marker
            position={gps}
            icon={{
              path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
              scale: 7,
              rotation: heading || 0,
              fillColor: "#111827",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            }}
            zIndex={999}
          />
        )}

        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              preserveViewport: true,
              polylineOptions: {
                strokeColor: "#111827",
                strokeWeight: 6,
                strokeOpacity: 0.9,
              },
            }}
          />
        )}
      </GoogleMap>

      <button
        type="button"
        onClick={recenter}
        className="absolute right-3 bottom-52 z-10 w-12 h-12 rounded-full bg-white shadow-lg text-xl flex items-center justify-center"
        title="Moja poloha"
      >
        {follow ? "◎" : "⌖"}
      </button>

      {navTarget && (
        <a
          href={mapsDir(navTarget, gps)}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 bottom-36 z-10 h-12 px-3 rounded-full bg-white shadow-lg text-xs font-bold flex items-center"
        >
          Navigácia
        </a>
      )}
    </div>
  );
}
