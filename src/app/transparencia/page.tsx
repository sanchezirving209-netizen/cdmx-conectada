'use client';
import { useEffect, useState } from 'react';
import { normAlc } from '@/lib/alcaldias';
import PageTitle from '@/components/PageTitle';

type PresupData = {
  ciclos: number[];
  periodos: string[];
  by_alcaldia: Record<string, Record<string, number>>;
  by_finalidad: Record<string, number>;
  total_aprobado: number;
};

export default function TransparenciaPage() {
  const [data, setData] = useState<PresupData | null>(null);
  const [alc, setAlc] = useState('');

  useEffect(() => {
    fetch('/data/presupuesto.json').then((r) => r.json()).then((d) => setData({ ...d, by_alcaldia: Object.fromEntries(Object.entries(d.by_alcaldia).map(([k, v]) => [normAlc(k), v])) })).catch(() => setData(null));
  }, []);

  if (!data) return <main className="p-6">Cargando...</main>;

  const alcaldias = Object.entries(data.by_alcaldia)
    .map(([a, v]) => ({ alc: a, total: Object.values(v).reduce((s, x) => s + x, 0) }))
    .sort((a, b) => b.total - a.total);
  const maxAlc = alcaldias[0]?.total || 1;

  const finalidades = Object.entries(data.by_finalidad).sort((a, b) => b[1] - a[1]);
  const maxFin = finalidades[0]?.[1] || 1;

  const selected = alc ? data.by_alcaldia[alc] : null;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Transparencia presupuesto" />
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Transparencia · Presupuesto a alcaldías</h1>
          <p className="text-gray-600">
            Recursos de la Ciudad transferidos a las Alcaldías · ciclos {data.ciclos[0]}-{data.ciclos[data.ciclos.length - 1]} · Total aprobado: ${data.total_aprobado.toLocaleString()}
          </p>
        </div>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Recursos por alcaldía (monto aprobado)</h2>
          <div className="space-y-2">
            {alcaldias.map(({ alc: a, total }) => (
              <div key={a} className="flex items-center gap-3">
                <span className="w-44 text-sm truncate">{a}</span>
                <div className="flex-1 bg-gray-100 rounded h-5 overflow-hidden">
                  <div className="bg-teal-500 h-5" style={{ width: `${(total / maxAlc) * 100}%` }} />
                </div>
                <span className="w-28 text-right text-xs font-mono">${Math.round(total).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Por finalidad</h2>
          <div className="space-y-2">
            {finalidades.map(([f, v]) => (
              <div key={f} className="flex items-center gap-3">
                <span className="w-44 text-sm truncate">{f}</span>
                <div className="flex-1 bg-gray-100 rounded h-5 overflow-hidden">
                  <div className="bg-cyan-500 h-5" style={{ width: `${(v / maxFin) * 100}%` }} />
                </div>
                <span className="w-28 text-right text-xs font-mono">${Math.round(v).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <h2 className="font-semibold">Detalle por alcaldía</h2>
            <select value={alc} onChange={(e) => setAlc(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm">
              <option value="">Selecciona alcaldía</option>
              {alcaldias.map(({ alc: a }) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          {selected && (
            <div className="space-y-2">
              {Object.entries(selected).sort((a, b) => b[1] - a[1]).map(([f, v]) => (
                <div key={f} className="flex items-center justify-between border-b py-1">
                  <span className="text-sm">{f}</span>
                  <span className="text-xs font-mono">${Math.round(v).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex items-center justify-between font-semibold pt-2">
                <span>Total</span>
                <span className="text-xs font-mono">${Math.round(Object.values(selected).reduce((s, x) => s + x, 0)).toLocaleString()}</span>
              </div>
            </div>
          )}
          {!selected && <p className="text-gray-400 text-sm">Selecciona una alcaldía para ver el desglose.</p>}
        </section>
      </div>
    </main>
  );
}
