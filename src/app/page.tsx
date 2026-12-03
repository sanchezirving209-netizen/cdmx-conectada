import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'CDMX Conectada — Datos abiertos de la Ciudad de México',
  description:
    'Plataforma integral con datos abiertos de la CDMX: WiFi gratuito (35,350 puntos), seguridad por alcaldía, movilidad Metro/Metrobús, negocios y transparencia fiscal.',
};

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-50 text-gray-900">
      <section className="max-w-5xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-bold tracking-tight mb-4">CDMX Conectada</h1>
          <p className="text-xl text-gray-600 mb-8">
            Plataforma integral con datos abiertos de la Ciudad de México: WiFi gratuito, seguridad por colonia,
            movilidad, negocios y transparencia fiscal.
          </p>
          <div className="flex flex-wrap gap-3 mb-10">
            <Link href="/mapa" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow">
              Explorar mapa WiFi
            </Link>
            <Link href="/colonia" className="inline-block px-6 py-3 bg-white text-blue-600 border border-blue-200 rounded-lg font-semibold hover:bg-blue-50 transition">
              Buscar mi colonia
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {[
            { n: '35,350', l: 'Puntos WiFi' },
            { n: '808k', l: 'Carpetas PGJ' },
            { n: '16', l: 'Alcaldías' },
            { n: '17k', l: 'Negocios DENUE' },
          ].map((s) => (
            <div key={s.l} className="bg-white rounded-xl shadow p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{s.n}</div>
              <div className="text-xs text-gray-500 mt-1">{s.l}</div>
            </div>
          ))}
        </div>
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Cómo funciona</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-white rounded-xl shadow p-5">
              <div className="text-2xl font-bold text-blue-600 mb-2">1. Datos abiertos</div>
              <p className="text-sm text-gray-600">Consumimos datasets públicos de datos.cdmx.gob.mx (CKAN, licencia CC-BY-4.0): WiFi, PGJ, DENUE, presupuesto y Metro.</p>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="text-2xl font-bold text-blue-600 mb-2">2. Procesamiento</div>
              <p className="text-sm text-gray-600">Normalizamos alcaldías, mojibake y líneas de Metro; agregamos por alcaldía, colonia y categoría para consultas rápidas.</p>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="text-2xl font-bold text-blue-600 mb-2">3. Visualización</div>
              <p className="text-sm text-gray-600">Mapas interactivos, rankings y reportes por alcaldía listos para explorar y descargar en PDF.</p>
            </div>
          </div>
        </section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/mapa" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Mapa WiFi gratuito</h2>
            <p className="text-gray-500">35,350 puntos de acceso geolocalizados en la CDMX.</p>
          </Link>
          <Link href="/seguridad" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Seguridad por alcaldía</h2>
            <p className="text-gray-500">Mapa de calor de carpetas PGJ (808k casos) + totales por alcaldía.</p>
          </Link>
          <Link href="/movilidad" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Movilidad · Metro</h2>
            <p className="text-gray-500">Afluencia diaria por línea, estaciones top, tendencia mensual.</p>
          </Link>
          <Link href="/movilidad-mbus" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Movilidad · Metrobús</h2>
            <p className="text-gray-500">Afluencia diaria por línea y tendencia mensual.</p>
          </Link>
          <Link href="/alertas" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Alertas por zona</h2>
            <p className="text-gray-500">Suscríbete a alertas de seguridad, movilidad y WiFi por alcaldía.</p>
          </Link>
          <Link href="/zonas" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Zonas de oportunidad</h2>
            <p className="text-gray-500">Ranking de alcaldías por conectividad vs seguridad.</p>
          </Link>
          <Link href="/negocios" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Negocios · Comercio mayor</h2>
            <p className="text-gray-500">DENUE: 17k unidades por alcaldía, categoría y colonia.</p>
          </Link>
          <Link href="/transparencia" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Transparencia · Presupuesto</h2>
            <p className="text-gray-500">Recursos transferidos a las 16 alcaldías por finalidad.</p>
          </Link>
          <Link href="/reporte" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Reporte por alcaldía</h2>
            <p className="text-gray-500">Análisis integral + descarga en PDF.</p>
          </Link>
          <Link href="/comparar" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Comparador de alcaldías</h2>
            <p className="text-gray-500">Compara dos alcaldías lado a lado.</p>
          </Link>
          <Link href="/colonia" className="block p-6 bg-white rounded-xl shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold mb-2">Buscador de colonias</h2>
            <p className="text-gray-500">Busca colonia o alcaldía y ve datos de seguridad y negocios.</p>
          </Link>
        </div>
        <footer className="mt-12 pt-6 border-t border-gray-200 text-sm text-gray-500 flex flex-wrap items-center justify-between gap-3">
          <span>Datos: <a href="https://datos.cdmx.gob.mx" className="underline hover:text-gray-700" target="_blank" rel="noopener noreferrer">datos.cdmx.gob.mx</a> · Licencia CC-BY-4.0</span>
          <span><a href="https://github.com/sanchezirving209-netizen/cdmx-conectada" className="underline hover:text-gray-700" target="_blank" rel="noopener noreferrer">Código en GitHub</a> · <Link href="/alertas" className="underline hover:text-gray-700">Suscríbete a alertas</Link></span>
        </footer>
      </section>
    </main>
  );
}
