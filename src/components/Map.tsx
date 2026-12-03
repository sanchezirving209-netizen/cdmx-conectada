'use client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState, useMemo, useRef, useCallback } from 'react';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };

const renderer = L.canvas({ padding: 0.5 });

function esc(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function distM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function WifiMarkers({
  points,
  onReady,
}: {
  points: WifiPoint[];
  onReady: () => void;
}) {
  const map = useMap();
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  useEffect(() => {
    if (!points.length) {
      readyRef.current();
      return;
    }
    const group = L.layerGroup();
    map.addLayer(group);
    let i = 0;
    const chunk = 2000;
    let cancelled = false;
    const addChunk = () => {
      if (cancelled) return;
      const end = Math.min(i + chunk, points.length);
      for (; i < end; i++) {
        const p = points[i];
        const m = L.circleMarker([p.lat, p.lng], {
          renderer,
          radius: 3,
          color: '#2563eb',
          fillColor: '#2563eb',
          fillOpacity: 0.6,
          weight: 0,
        });
        m.bindPopup(
          `<b>${esc(p.programa)}</b><br/>${esc(p.alcaldia)}<br/><small>${esc(p.id)}</small>`
        );
        group.addLayer(m);
      }
      if (i < points.length) {
        window.setTimeout(addChunk, 0);
      } else {
        readyRef.current();
      }
    };
    addChunk();
    return () => {
      cancelled = true;
      map.removeLayer(group);
    };
  }, [map, points]);
  return null;
}

function FlyTo({ target }: { target: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 15, { duration: 0.8 });
  }, [map, target]);
  return null;
}

function UserMarker({ pos }: { pos: [number, number] | null }) {
  const map = useMap();
  const layerRef = useRef<L.CircleMarker | null>(null);
  useEffect(() => {
    if (!pos) {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
      return;
    }
    if (layerRef.current) map.removeLayer(layerRef.current);
    const m = L.circleMarker(pos, {
      radius: 7,
      color: '#dc2626',
      fillColor: '#dc2626',
      fillOpacity: 0.9,
      weight: 2,
    });
    m.bindPopup('Tu ubicacion');
    m.addTo(map);
    layerRef.current = m;
    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
    };
  }, [map, pos]);
  return null;
}

export default function Map() {
  const [points, setPoints] = useState<WifiPoint[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [programa, setPrograma] = useState('Todos');
  const [alcaldia, setAlcaldia] = useState('Todas');
  const [drawing, setDrawing] = useState(false);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const load = useCallback(() => {
    fetch('/data/wifi.json')
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then((d: WifiPoint[]) => {
        setPoints(Array.isArray(d) ? d : []);
        setStatus('ready');
      })
      .catch((e) => {
        setPoints([]);
        setErrorMsg(String(e?.message ?? e));
        setStatus('error');
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const programas = useMemo(
    () => ['Todos', ...Array.from(new Set(points.map((p) => p.programa))).sort()],
    [points]
  );
  const alcaldias = useMemo(
    () => ['Todas', ...Array.from(new Set(points.map((p) => p.alcaldia))).sort()],
    [points]
  );

  const filtered = useMemo(() => {
    return points.filter(
      (p) =>
        (programa === 'Todos' || p.programa === programa) &&
        (alcaldia === 'Todas' || p.alcaldia === alcaldia)
    );
  }, [points, programa, alcaldia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (filtered.length > 0) setDrawing(true);
    else setDrawing(false);
  }, [filtered]);

  const onReady = useCallback(() => setDrawing(false), []);

  const userStats = useMemo(() => {
    if (!userPos || !filtered.length) return null;
    let nearest = Infinity;
    let within500 = 0;
    for (const p of filtered) {
      const d = distM(userPos[0], userPos[1], p.lat, p.lng);
      if (d < nearest) nearest = d;
      if (d <= 500) within500++;
    }
    return { nearest: Math.round(nearest), within500 };
  }, [userPos, filtered]);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setLocError('Geolocalizacion no disponible');
      return;
    }
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
      },
      (err) => {
        setLocError(err.message || 'No se pudo obtener ubicacion');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const resetFilters = useCallback(() => {
    setPrograma('Todos');
    setAlcaldia('Todas');
  }, []);

  const hasFilter = programa !== 'Todos' || alcaldia !== 'Todas';

  return (
    <div className="relative h-full w-full">
      <div className="absolute z-[1000] top-3 left-3 bg-white/95 backdrop-blur rounded-lg shadow-md px-3 py-2 text-sm flex flex-wrap items-center gap-2 max-w-[calc(100%-24px)]">
        <label htmlFor="prog" className="font-semibold whitespace-nowrap">
          Programa:
        </label>
        <select
          id="prog"
          value={programa}
          onChange={(e) => setPrograma(e.target.value)}
          aria-label="Filtrar por programa WiFi"
          className="border border-gray-300 rounded px-2 py-1 bg-white text-gray-900 text-sm max-w-[220px]"
        >
          {programas.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <label htmlFor="alc" className="font-semibold whitespace-nowrap">
          Alcaldia:
        </label>
        <select
          id="alc"
          value={alcaldia}
          onChange={(e) => setAlcaldia(e.target.value)}
          aria-label="Filtrar por alcaldia"
          className="border border-gray-300 rounded px-2 py-1 bg-white text-gray-900 text-sm max-w-[180px]"
        >
          {alcaldias.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <span className="text-gray-600 whitespace-nowrap font-mono">
          {filtered.length.toLocaleString()} puntos
        </span>
        {hasFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 whitespace-nowrap"
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="absolute z-[1000] top-3 right-3 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          aria-label="Centrar en mi ubicacion"
          className="bg-white/95 backdrop-blur rounded-lg shadow-md px-3 py-2 text-sm font-medium text-gray-800 hover:bg-white disabled:opacity-60 whitespace-nowrap"
        >
          {locating ? 'Localizando...' : 'Mi ubicacion'}
        </button>
        {locError && (
          <div className="bg-red-50 text-red-700 text-xs rounded px-2 py-1 shadow">
            {locError}
          </div>
        )}
        {userStats && (
          <div className="bg-white/95 backdrop-blur rounded-lg shadow-md px-3 py-2 text-xs text-gray-700 space-y-0.5">
            <div>
              WiFi a 500 m o menos: <b>{userStats.within500}</b>
            </div>
            <div>Mas cercano: {userStats.nearest} m</div>
          </div>
        )}
      </div>

      {(status === 'loading' || drawing) && (
        <div
          role="status"
          aria-live="polite"
          className="absolute z-[1000] bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur rounded-lg shadow-md px-4 py-2 text-sm text-gray-800"
        >
          {status === 'loading' ? 'Cargando datos WiFi...' : 'Dibujando puntos...'}
        </div>
      )}

      {status === 'error' && (
        <div className="absolute z-[1000] inset-0 flex items-center justify-center bg-gray-50/80">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm text-center">
            <p className="font-semibold text-red-600 mb-2">No se pudieron cargar los datos</p>
            <p className="text-xs text-gray-500 mb-4 break-all">{errorMsg}</p>
            <button
              type="button"
              onClick={load}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      <MapContainer
        center={[19.4326, -99.1332]}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyTo target={userPos} />
        <UserMarker pos={userPos} />
        {filtered.length > 0 && <WifiMarkers points={filtered} onReady={onReady} />}
      </MapContainer>
    </div>
  );
}
