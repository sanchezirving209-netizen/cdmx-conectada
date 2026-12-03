'use client';
import { useEffect, useState } from 'react';
import { normLine, fixText } from '@/lib/alcaldias';
import PageTitle from '@/components/PageTitle';

type MovData = {
  total_by_linea: Record<string, number>;
  by_year: Record<string, Record<string, number>>;
  top_estaciones: { estacion: string; linea: string; afluencia: number }[];
  trend_mensual: { mes: string; afluencia: number }[];
};

export default function MovilidadPage() {
  const [data, setData] = useState<MovData | null>(null);
  useEffect(() => {
    fetch('/data/movilidad.json').then((r) => r.json()).then((d) => {
      const merged: Record<string, number> = {};
      for (const [k, v] of Object.entries(d.total_by_linea || {})) {
        const key = normLine(k);
        merged[key] = (merged[key] || 0) + (v as number);
      }
      const estaciones = (d.top_estaciones || []).map((e: { estacion: string; linea: string; afluencia: number }) => ({
        estacion: fixText(e.estacion),
        linea: normLine(e.linea),
        afluencia: e.afluencia,
      }));
      setData({ ...d, total_by_linea: merged, top_estaciones: estaciones });
    }).catch(() => setData(null));
  }, []);

  if (!data) return <main className="p-6">Cargando...</main>;

  const lineas = Object.entries(data.total_by_linea).sort((a, b) => b[1] - a[1]);
  const maxLinea = lineas[0]?.[1] || 1;
  const maxTrend = Math.max(...data.trend_mensual.map((t) => t.afluencia)) || 1;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Movilidad Metro CDMX" />
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Movilidad · Metro CDMX</h1>
          <p className="text-gray-600">Afluencia diaria 2021-2026 · 24 líneas/ramales</p>
        </div>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Afluencia total por línea</h2>
          <div className="space-y-2">
            {lineas.map(([linea, val]) => (
              <div key={linea} className="flex items-center gap-3">
                <span className="w-32 text-sm truncate">{linea}</span>
                <div className="flex-1 bg-gray-100 rounded h-5 overflow-hidden">
                  <div className="bg-blue-500 h-5" style={{ width: `${(val / maxLinea) * 100}%` }} />
                </div>
                <span className="w-24 text-right text-xs font-mono">{val.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Tendencia mensual (últimos 12 meses)</h2>
          <div className="flex items-end gap-1 h-40">
            {data.trend_mensual.map((t) => (
              <div key={t.mes} className="flex-1 flex flex-col items-center justify-end">
                <div className="w-full bg-green-500 rounded-t" style={{ height: `${(t.afluencia / maxTrend) * 100}%` }} />
                <span className="text-[9px] mt-1 rotate-[-45deg] origin-top-left whitespace-nowrap">{t.mes}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Top 15 estaciones</h2>
          <table className="w-full text-sm">
            <thead className="text-gray-500 border-b">
              <tr><th className="text-left py-1">Estación</th><th className="text-left py-1">Línea</th><th className="text-right py-1">Afluencia</th></tr>
            </thead>
            <tbody>
              {data.top_estaciones.map((e) => (
                <tr key={e.estacion + e.linea} className="border-b last:border-0">
                  <td className="py-1">{e.estacion}</td>
                  <td className="py-1 text-gray-500">{e.linea}</td>
                  <td className="py-1 text-right font-mono">{e.afluencia.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
