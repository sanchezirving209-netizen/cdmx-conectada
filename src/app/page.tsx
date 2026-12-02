import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-4">CDMX Conectada</h1>
        <p className="text-lg text-gray-600 mb-8">
          Plataforma integral con datos abiertos de la Ciudad de México: WiFi gratuito, seguridad por colonia,
          movilidad, negocios y transparencia fiscal.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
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
        <p className="mt-10 text-sm text-gray-400">
          Datos: datos.cdmx.gob.mx · Licencia CC-BY-4.0 · Código en GitHub
        </p>
      </section>
    </main>
  );
}
