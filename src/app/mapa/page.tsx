'use client';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });

export default function MapaPage() {
  return (
    <main className="h-screen w-full">
      <Map />
    </main>
  );
}
