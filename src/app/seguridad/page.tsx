'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import PageTitle from '@/components/PageTitle';

const SeguridadMap = dynamic(() => import('@/components/SeguridadMap'), { ssr: false });

type AlcaldiaData = { total: number; categorias: Record<string, number> };
type Colonia = { colonia: string; alcaldia: string; total: number; top_delito: string };
type SegData = { alcaldias: Record<string, AlcaldiaData>; heatmap_2019: [number, number, number][]; top_colonias?: Colonia[] };

export default function SeguridadPage() {
  const [data, setData] = useState<SegData | null>(null);
  const [q, setQ] = useState('');
  useEffect(() => {
    fetch('/data/seguridad.json').then((r) => r.json()).then(setData).catch(() => setData(null));
  }, []);

  const sorted = data
    ? Object.entries(data.alcaldias).sort((a, b) => b[1].total - a[1].total)
    : [];

  const colonias = !data?.top_colonias
    ? []
    : q.trim()
      ? data.top_colonias.filter((c) => c.colonia.toLowerCase().includes(q.trim().toLowerCase()) || c.alcaldia.toLowerCase().includes(q.trim().toLowerCase()))
      : data.top_colonias;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Seguridad por alcaldía" />
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Seguridad por alcaldía</h1>
        <p className="text-gray-600 mb-6">Carpetas de investigación PGJ (2016-2019) · Mapa de calor 2019 · Top 60 colonias</p>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[70vh] bg-white rounded-xl shadow overflow-hidden">
            <SeguridadMap data={data} />
          </div>
          <div className="bg-white rounded-xl shadow p-4 overflow-auto h-[70vh]">
            <h2 className="font-semibold mb-3">Total por alcaldía</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-1">Alcaldía</th>
                  <th className="py-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(([alc, d]) => (
                  <tr key={alc} className="border-b last:border-0">
                    <td className="py-1">{alc}</td>
                    <td className="py-1 text-right font-mono">{d.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <section className="mt-6 bg-white rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <h2 className="font-semibold">Top colonias por carpetas de investigación</h2>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar colonia o alcaldía..."
              className="border rounded-lg px-3 py-1.5 text-sm w-64"
            />
          </div>
          <div className="overflow-auto max-h-[50vh]">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-1">Colonia</th>
                  <th className="py-1">Alcaldía</th>
                  <th className="py-1 text-right">Carpetas</th>
                  <th className="py-1">Delito principal</th>
                </tr>
              </thead>
              <tbody>
                {colonias.map((c) => (
                  <tr key={c.colonia} className="border-b last:border-0">
                    <td className="py-1">{c.colonia}</td>
                    <td className="py-1 text-gray-500">{c.alcaldia}</td>
                    <td className="py-1 text-right font-mono">{c.total.toLocaleString()}</td>
                    <td className="py-1 text-xs text-gray-500">{c.top_delito}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
