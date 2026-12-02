'use client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';

type AlcaldiaData = { total: number; categorias: Record<string, number> };
type SegData = { alcaldias: Record<string, AlcaldiaData>; heatmap_2019: [number, number, number][] };

function HeatmapLayer({ points }: { points: [number, number, number][] }) {
  const map = useMap();
  const layerRef = useRef<L.Layer | null>(null);
  useEffect(() => {
    import('leaflet.heat').then(() => {
      if (layerRef.current) map.removeLayer(layerRef.current);
       const heat = (L as unknown as { heatLayer: (pts: [number, number, number][], opts: { radius: number; blur: number; maxZoom: number }) => L.Layer }).heatLayer(points, { radius: 18, blur: 20, maxZoom: 17 });
      heat.addTo(map);
      layerRef.current = heat;
    }).catch(() => {});
    return () => {
      if (layerRef.current) map.removeLayer(layerRef.current);
    };
  }, [map, points]);
  return null;
}

export default function SeguridadMap({ data }: { data: SegData | null }) {
  const points = data?.heatmap_2019 ?? [];
  return (
    <MapContainer center={[19.4326, -99.1332]} zoom={11} style={{ height: '100%', width: '100%' }}>
      <TileLayer attribution='&copy; OpenStreetMap contributors' url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
      <HeatmapLayer points={points} />
    </MapContainer>
  );
}
