'use client';
import { useState } from 'react';
import PageTitle from '@/components/PageTitle';

const WA_NUMBER = process.env.NEXT_PUBLIC_WA_NUMBER || '';
const WA_CONFIGURED = Boolean(WA_NUMBER) && WA_NUMBER !== '5215555555555';

export default function AlertasPage() {
  const [nombre, setNombre] = useState('');
  const [zona, setZona] = useState('');
  const [temas, setTemas] = useState<string[]>([]);

  const toggleTema = (t: string) =>
    setTemas((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!WA_CONFIGURED) return;
    const msg = `Hola, quiero suscribirme a alertas de CDMX Conectada.\nNombre: ${nombre}\nZona: ${zona}\nTemas: ${temas.join(', ') || 'todos'}`;
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const alcaldias = ['Álvaro Obregón','Azcapotzalco','Benito Juárez','Coyoacán','Cuajimalpa','Cuauhtémoc','Gustavo A. Madero','Iztacalco','Iztapalapa','Magdalena Contreras','Miguel Hidalgo','Milpa Alta','Tláhuac','Tlalpan','Venustiano Carranza','Xochimilco'];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <PageTitle title="Alertas por zona" />
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-3xl font-bold mb-2">Alertas por zona</h1>
        <p className="text-gray-600 mb-6">Recibe alertas de seguridad, movilidad y WiFi en tu zona. Te contactamos por WhatsApp.</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required
              className="w-full border rounded-lg px-3 py-2" placeholder="Tu nombre" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Alcaldía / zona</label>
            <select value={zona} onChange={(e) => setZona(e.target.value)} required className="w-full border rounded-lg px-3 py-2">
              <option value="">Selecciona</option>
              {alcaldias.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Temas de interés</label>
            <div className="flex flex-wrap gap-2">
              {['Seguridad','Movilidad','WiFi','Transparencia'].map((t) => (
                <button type="button" key={t} onClick={() => toggleTema(t)}
                  className={`px-3 py-1 rounded-full text-sm border ${temas.includes(t) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={!WA_CONFIGURED} className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
            Enviarme WhatsApp para suscribirme
          </button>
        </form>
        {!WA_CONFIGURED && (
          <p className="mt-4 text-xs text-amber-600">Configura NEXT_PUBLIC_WA_NUMBER en Vercel para habilitar el envío.</p>
        )}
        <p className="mt-4 text-xs text-gray-400">Al enviar, se abrirá WhatsApp con un mensaje prellenado. El servicio es por suscripción mensual.</p>
      </div>
    </main>
  );
}
