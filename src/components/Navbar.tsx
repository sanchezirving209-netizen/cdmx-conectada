import Link from 'next/link';

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/mapa', label: 'WiFi' },
  { href: '/seguridad', label: 'Seguridad' },
  { href: '/movilidad', label: 'Metro' },
  { href: '/movilidad-mbus', label: 'Metrobús' },
  { href: '/negocios', label: 'Negocios' },
  { href: '/transparencia', label: 'Presupuesto' },
  { href: '/zonas', label: 'Zonas' },
  { href: '/colonia', label: 'Colonias' },
  { href: '/reporte', label: 'Reporte' },
  { href: '/comparar', label: 'Comparar' },
  { href: '/alertas', label: 'Alertas' },
];

export default function Navbar() {
  return (
    <nav className="bg-white border-b sticky top-0 z-50 print:hidden">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-1 overflow-x-auto">
        <Link href="/" className="font-bold text-blue-600 mr-3 whitespace-nowrap">CDMX Conectada</Link>
        {links.slice(1).map((l) => (
          <Link key={l.href} href={l.href} className="text-sm px-3 py-1 rounded hover:bg-gray-100 whitespace-nowrap">
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
