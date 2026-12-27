import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Bike, Clock, Navigation, Pause, Play, RotateCcw } from 'lucide-react';
import type { Order } from '../types';
import {
  buildAddisRoute,
  getEstimatedMinutes,
  getStatusBaselineProgress,
  interpolateAlongRoute,
  resolveAddisCoords,
} from '../utils/addisMap';

interface AddisDeliveryMapProps {
  order: Order;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function AddisDeliveryMap({ order }: AddisDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const activeRouteLineRef = useRef<L.Polyline | null>(null);

  const [progress, setProgress] = useState(() => getStatusBaselineProgress(order.status));
  const initialProgressRef = useRef(progress);
  const [isSimulating, setIsSimulating] = useState(false);

  const pickup = useMemo(
    () => resolveAddisCoords(order.restaurant_address || order.restaurant_name, `r-${order.restaurant_id}`),
    [order.restaurant_address, order.restaurant_name, order.restaurant_id]
  );

  const dropoff = useMemo(
    () => resolveAddisCoords(order.delivery_address, `o-${order.id}`, pickup),
    [order.delivery_address, order.id, pickup]
  );

  const route = useMemo(() => buildAddisRoute(pickup, dropoff), [pickup, dropoff]);

  // Sync baseline progress when backend order status changes
  useEffect(() => {
    setProgress(getStatusBaselineProgress(order.status));
    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      setIsSimulating(false);
    }
  }, [order.status]);

  // Animate rider movement smoothly when simulation is active
  useEffect(() => {
    if (!isSimulating) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.025;
        if (next >= 1) {
          setIsSimulating(false);
          return 1;
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(timer);
  }, [isSimulating]);

  // Initialize Leaflet map once per order mount
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const routeLatLngs = route.map((pt) => [pt.lat, pt.lng] as [number, number]);

    // Background planned route
    L.polyline(routeLatLngs, {
      color: '#94a3b8',
      weight: 4,
      opacity: 0.65,
      dashArray: '8 8',
    }).addTo(map);

    // Active completed route segment
    activeRouteLineRef.current = L.polyline([routeLatLngs[0]], {
      color: '#ea580c',
      weight: 5,
      opacity: 0.9,
    }).addTo(map);

    const pickupIcon = L.divIcon({
      className: 'gebeta-map-pin',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:#0f172a;color:#fff;border:3px solid #fff;box-shadow:0 4px 10px rgba(15,23,42,0.35);font-size:15px;">🍲</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    const dropoffIcon = L.divIcon({
      className: 'gebeta-map-pin',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:#059669;color:#fff;border:3px solid #fff;box-shadow:0 4px 10px rgba(5,150,105,0.35);font-size:15px;">🏠</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    const riderIcon = L.divIcon({
      className: 'gebeta-rider-pin',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:9999px;background:#ea580c;color:#fff;border:3px solid #fff;box-shadow:0 0 0 6px rgba(234,88,12,0.22),0 6px 14px rgba(15,23,42,0.35);font-size:17px;">🛵</div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });

    L.marker([pickup.lat, pickup.lng], { icon: pickupIcon })
      .addTo(map)
      .bindPopup(`<strong>Pickup:</strong> ${escapeHtml(order.restaurant_name)}<br/>${escapeHtml(order.restaurant_address || 'Addis Ababa')}`);

    L.marker([dropoff.lat, dropoff.lng], { icon: dropoffIcon })
      .addTo(map)
      .bindPopup(`<strong>Drop-off:</strong><br/>${escapeHtml(order.delivery_address)}`);

    const initialPos = interpolateAlongRoute(route, initialProgressRef.current);
    riderMarkerRef.current = L.marker([initialPos.lat, initialPos.lng], {
      icon: riderIcon,
      zIndexOffset: 500,
    })
      .addTo(map)
      .bindPopup(`<strong>Gebeta Rider</strong><br/>En route in Addis Ababa`);

    const bounds = L.latLngBounds(routeLatLngs);
    map.fitBounds(bounds, { padding: [36, 36] });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      riderMarkerRef.current = null;
      activeRouteLineRef.current = null;
    };
  }, [dropoff.lat, dropoff.lng, order.delivery_address, order.restaurant_address, order.restaurant_name, pickup.lat, pickup.lng, route]);

  // Update rider marker position and highlighted route segment when progress changes
  useEffect(() => {
    const marker = riderMarkerRef.current;
    const activeLine = activeRouteLineRef.current;
    if (!marker || !activeLine) return;

    const riderPos = interpolateAlongRoute(route, progress);
    marker.setLatLng([riderPos.lat, riderPos.lng]);

    const segmentCount = route.length - 1;
    const reachedIdx = Math.min(segmentCount - 1, Math.floor(progress * segmentCount));
    const partialPoints = route
      .slice(0, reachedIdx + 1)
      .map((pt) => [pt.lat, pt.lng] as [number, number]);
    partialPoints.push([riderPos.lat, riderPos.lng]);
    activeLine.setLatLngs(partialPoints);
  }, [progress, route]);

  const etaMinutes = getEstimatedMinutes(order.status, progress);
  const progressPercent = Math.round(progress * 100);

  const handleToggleSimulation = () => {
    if (progress >= 1) {
      setProgress(0.05);
      setIsSimulating(true);
      return;
    }
    setIsSimulating((prev) => !prev);
  };

  const handleResetSimulation = () => {
    setIsSimulating(false);
    setProgress(getStatusBaselineProgress(order.status));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Navigation className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-slate-900">
              Live Addis Ababa GPS Tracking
            </p>
            <p className="text-[11px] text-slate-500">
              {order.restaurant_address || 'Addis Ababa'} → {order.delivery_address}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
            <Clock className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" />
            {order.status === 'Delivered' || progress >= 1
              ? 'Arrived'
              : order.status === 'Cancelled'
                ? 'Cancelled'
                : `ETA: ${etaMinutes} min (${progressPercent}%)`}
          </span>

          {order.status !== 'Cancelled' && (
            <>
              <button
                type="button"
                onClick={handleToggleSimulation}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                {isSimulating ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause Rider</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{progress >= 1 ? 'Replay Rider' : 'Simulate Rider Movement'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetSimulation}
                title="Reset rider to order status position"
                aria-label="Reset rider position"
                className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="relative">
        <div
          ref={containerRef}
          className="h-64 w-full z-0"
          aria-label={`Delivery map from ${order.restaurant_name} to ${order.delivery_address}`}
        />

        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur-sm">
            🍲 Pickup
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-700 shadow-sm backdrop-blur-sm">
            <Bike className="h-3 w-3" aria-hidden="true" /> Rider
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur-sm">
            🏠 Drop-off
          </span>
        </div>
      </div>
    </div>
  );
}
