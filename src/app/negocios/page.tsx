'use client';
import { useEffect, useState, useMemo } from 'react';
import PageTitle from '@/components/PageTitle';

type NegData = {
  total: number;
  by_alcaldia: Record<string, number>;
  by_categoria: Record<string, number>;
  by_alcaldia_categoria: Record<string, Record<string, number>>;
  top_colonias: { colonia: string; alcaldia: string; total: number }[];
};

export default function NegociosPage() {
  const [data, setData] = useState<NegData | null>(null);
  const [alc, setAlc] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    fetch('/data/negocios.json').then((r) => r.json()).then(setData).catch(() => setData(null));
  }, []);

  const colonias = useMemo(() => {
    if (!data) return [];
    let list = data.top_colonias;
    if (alc) list = list.filter((c) => c.alcaldia === alc);
    if (q.trim()) {
      const t = q.trim().toLowerCase();
      list = list.filter((c) => c.colonia.toLowerCase().includes(t));
    }
    return list;
  }, [data, alc, q]);

  if (!data) return <main className="p-6">Cargando...</main>;

  const alcaldias = Object.entries(data.by_alcaldia).sort((a, b) => b[1] - a[1]);
  const maxAlc = alcaldias[0]?.[1] || 1;

  const categorias = Object.entries(data.by_categoria).sort((a, b) => b[1] - a[1]);
  const maxCat = categorias[0]?.[1] || 1;

  const catForAlc = alc ? Object.entries(data.by_alcaldia_categoria[alc] || {}).sort((a, b) => b[1] - a[1]) : [];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Negocios comercio mayor" />
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Negocios · Comercio al por mayor</h1>
          <p className="text-gray-600">DENUE CDMX · {data.total.toLocaleString()} unidades económicas registradas</p>
        </div>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Unidades por alcaldía</h2>
          <div className="space-y-2">
            {alcaldias.map(([a, v]) => (
              <div key={a} className="flex items-center gap-3">
                <span className="w-40 text-sm truncate">{a}</span>
                <div className="flex-1 bg-gray-100 rounded h-5 overflow-hidden">
                  <div className="bg-purple-500 h-5" style={{ width: `${(v / maxAlc) * 100}%` }} />
                </div>
                <span className="w-16 text-right text-xs font-mono">{v.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Por categoría de actividad</h2>
          <div className="space-y-2">
            {categorias.map(([c, v]) => (
              <div key={c} className="flex items-center gap-3">
                <span className="w-48 text-sm truncate">{c}</span>
                <div className="flex-1 bg-gray-100 rounded h-5 overflow-hidden">
                  <div className="bg-indigo-500 h-5" style={{ width: `${(v / maxCat) * 100}%` }} />
                </div>
                <span className="w-16 text-right text-xs font-mono">{v.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </section>

        {alc && catForAlc.length > 0 && (
          <section className="bg-white rounded-xl shadow p-4">
            <h2 className="font-semibold mb-3">Categorías en {alc}</h2>
            <div className="space-y-2">
              {catForAlc.map(([c, v]) => (
                <div key={c} className="flex items-center gap-3">
                  <span className="w-48 text-sm truncate">{c}</span>
                  <span className="text-xs font-mono">{v.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
            <h2 className="font-semibold">Top colonias por unidades económicas</h2>
            <div className="flex gap-2">
              <select value={alc} onChange={(e) => setAlc(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm">
                <option value="">Todas las alcaldías</option>
                {alcaldias.map(([a]) => <option key={a} value={a}>{a}</option>)}
              </select>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar colonia..." className="border rounded-lg px-3 py-1.5 text-sm" />
            </div>
          </div>
          <div className="overflow-auto max-h-[50vh]">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-1">Colonia</th>
                  <th className="py-1">Alcaldía</th>
                  <th className="py-1 text-right">Unidades</th>
                </tr>
              </thead>
              <tbody>
                {colonias.map((c) => (
                  <tr key={c.colonia} className="border-b last:border-0">
                    <td className="py-1">{c.colonia}</td>
                    <td className="py-1 text-gray-500">{c.alcaldia}</td>
                    <td className="py-1 text-right font-mono">{c.total.toLocaleString()}</td>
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
