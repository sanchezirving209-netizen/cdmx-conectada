import type { Metadata } from 'next';
import MapLoader from '@/components/MapLoader';

export const metadata: Metadata = {
  title: 'Mapa WiFi gratuito - CDMX Conectada',
  description:
    '35,350 puntos de acceso WiFi gratuito geolocalizados en la CDMX. Filtra por programa y alcaldia, localiza el WiFi mas cercano a ti.',
};

export default function MapaPage() {
  return (
    <main className="flex-1 min-h-0 w-full">
      <MapLoader />
    </main>
  );
}
