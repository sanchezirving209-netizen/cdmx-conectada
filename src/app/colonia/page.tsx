'use client';
import { useEffect, useState, useMemo } from 'react';
import PageTitle from '@/components/PageTitle';

type WifiPoint = { id: string; programa: string; lat: number; lng: number; alcaldia: string };
type Colonia = { colonia: string; alcaldia: string; total: number; top_delito: string };
type SegData = { alcaldias: Record<string, { total: number; categorias: Record<string, number> }>; top_colonias?: Colonia[] };
type NegData = { top_colonias?: { colonia: string; alcaldia: string; total: number }[] };

export default function ColoniaPage() {
  const [q, setQ] = useState('');
  const [wifi, setWifi] = useState<WifiPoint[]>([]);
  const [seg, setSeg] = useState<SegData | null>(null);
  const [neg, setNeg] = useState<NegData | null>(null);

  useEffect(() => {
    fetch('/data/wifi.json').then((r) => r.json()).then(setWifi).catch(() => {});
    fetch('/data/seguridad.json').then((r) => r.json()).then(setSeg).catch(() => {});
    fetch('/data/negocios.json').then((r) => r.json()).then(setNeg).catch(() => {});
  }, []);

  const term = q.trim().toLowerCase();

  const wifiMatches = useMemo(() => {
    if (!term) return [];
    return wifi.filter((p) => p.alcaldia.toLowerCase().includes(term));
  }, [wifi, term]);

  const segColonias = useMemo(() => {
    if (!term || !seg?.top_colonias) return [];
    return seg.top_colonias.filter((c) => c.colonia.toLowerCase().includes(term) || c.alcaldia.toLowerCase().includes(term));
  }, [seg, term]);

  const negColonias = useMemo(() => {
    if (!term || !neg?.top_colonias) return [];
    return neg.top_colonias.filter((c) => c.colonia.toLowerCase().includes(term) || c.alcaldia.toLowerCase().includes(term));
  }, [neg, term]);

  const hasResults = wifiMatches.length > 0 || segColonias.length > 0 || negColonias.length > 0;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Buscador de colonias" />
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Buscador de colonias</h1>
          <p className="text-gray-600 mb-4">Busca una colonia o alcaldía y ve datos de WiFi, seguridad y negocios.</p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Escribe colonia o alcaldía..."
            className="w-full border rounded-lg px-4 py-3 text-lg"
          />
        </div>

        {!term && <p className="text-gray-400 text-center py-8">Escribe para buscar...</p>}

        {term && !hasResults && <p className="text-gray-400 text-center py-8">Sin resultados. Prueba con otra colonia.</p>}

        {term && segColonias.length > 0 && (
          <section className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold mb-3">Seguridad (carpetas PGJ)</h2>
            <table className="w-full text-sm">
              <thead className="text-gray-500 border-b">
                <tr><th className="text-left py-1">Colonia</th><th className="text-left py-1">Alcaldía</th><th className="text-right py-1">Carpetas</th><th className="text-left py-1 pl-4">Delito principal</th></tr>
              </thead>
              <tbody>
                {segColonias.map((c) => (
                  <tr key={c.colonia} className="border-b last:border-0">
                    <td className="py-1">{c.colonia}</td>
                    <td className="py-1 text-gray-500">{c.alcaldia}</td>
                    <td className="py-1 text-right font-mono">{c.total.toLocaleString()}</td>
                    <td className="py-1 pl-4 text-xs text-gray-500">{c.top_delito}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {term && negColonias.length > 0 && (
          <section className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold mb-3">Negocios (comercio mayor)</h2>
            <table className="w-full text-sm">
              <thead className="text-gray-500 border-b">
                <tr><th className="text-left py-1">Colonia</th><th className="text-left py-1">Alcaldía</th><th className="text-right py-1">Unidades</th></tr>
              </thead>
              <tbody>
                {negColonias.map((c) => (
                  <tr key={c.colonia} className="border-b last:border-0">
                    <td className="py-1">{c.colonia}</td>
                    <td className="py-1 text-gray-500">{c.alcaldia}</td>
                    <td className="py-1 text-right font-mono">{c.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {term && wifiMatches.length > 0 && (
          <section className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold mb-3">WiFi gratuito en alcaldía</h2>
            <p className="text-sm text-gray-600">{wifiMatches.length} puntos de acceso WiFi en {q}</p>
          </section>
        )}
      </div>
    </main>
  );
}
