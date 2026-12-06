import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type MapPin = { id: string; name: string; lat: number; lng: number };

declare global {
  interface Window {
    __cafeMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

const AUTH_FAILED = "cafe-maps-auth-failed";
let loader: Promise<void> | null = null;
let authFailed = false;

/** Loads Google Maps once per page. Browser only: called from an effect. */
function loadMaps(): Promise<void> {
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    const key: unknown = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"];
    const channel: unknown = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"];
    if (typeof key !== "string" || key === "") {
      reject(new Error("Google Maps key missing"));
      return;
    }
    window.__cafeMapsReady = () => resolve();
    window.gm_authFailure = () => {
      authFailed = true;
      window.dispatchEvent(new Event(AUTH_FAILED));
    };
    const script = document.createElement("script");
    const params = new URLSearchParams({ key, loading: "async", callback: "__cafeMapsReady" });
    if (typeof channel === "string" && channel !== "") params.set("channel", channel);
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.async = true;
    script.onerror = () => reject(new Error("Google Maps did not load"));
    document.head.appendChild(script);
  });
  return loader;
}

/* Google Maps takes plain color strings, not CSS tokens: these mirror ink, surface and hairline. */
const INK = "#111311";
const SURFACE = "#FFFFFF";
const MAP_STYLES: google.maps.MapTypeStyle[] = [
  { stylers: [{ saturation: -100 }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
];

/**
 * A quiet grayscale Google map with one dot per café. With several pins a tap opens that café.
 * Always show the address as text next to it: the map is an extra, never the only way to a place.
 */
export function CafeMap({ pins, label, className }: { pins: MapPin[]; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(pins);
  latest.current = pins;
  const [failed, setFailed] = useState(false);
  const navigate = useNavigate();
  const pinKey = pins.map((p) => p.id).join(",");

  useEffect(() => {
    let cancelled = false;
    const markers: google.maps.Marker[] = [];
    const onAuthFailed = () => setFailed(true);
    window.addEventListener(AUTH_FAILED, onAuthFailed);

    loadMaps()
      .then(() => {
        const current = latest.current;
        const first = current[0];
        if (cancelled || !box.current || !first) return;
        if (authFailed) {
          setFailed(true);
          return;
        }
        const map = new google.maps.Map(box.current, {
          center: { lat: first.lat, lng: first.lng },
          zoom: 15,
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
          gestureHandling: "cooperative",
          styles: MAP_STYLES,
        });
        const several = current.length > 1;
        const bounds = new google.maps.LatLngBounds();
        for (const pin of current) {
          const marker = new google.maps.Marker({
            map,
            position: { lat: pin.lat, lng: pin.lng },
            title: pin.name,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: several ? 7 : 9,
              fillColor: INK,
              fillOpacity: 1,
              strokeColor: SURFACE,
              strokeWeight: 2,
            },
          });
          if (several) {
            marker.addListener("click", () => {
              void navigate({ to: "/cafe/$cafeId", params: { cafeId: pin.id } });
            });
          }
          markers.push(marker);
          bounds.extend({ lat: pin.lat, lng: pin.lng });
        }
        if (several) map.fitBounds(bounds, 32);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_FAILED, onAuthFailed);
      markers.forEach((m) => m.setMap(null));
    };
  }, [pinKey, navigate]);

  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-border bg-secondary", className)}>
      <div ref={box} role="region" aria-label={label} hidden={failed} className="size-full" />
      {failed && (
        <p className="grid size-full place-items-center px-6 text-center text-sm text-muted-foreground">
          The map did not load here. The address below still works.
        </p>
      )}
    </div>
  );
}
