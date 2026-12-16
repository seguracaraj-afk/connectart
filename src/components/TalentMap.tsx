'use client';
// Mapa con Leaflet + teselas de OpenStreetMap (requiere conexión para las teselas).
// Las ubicaciones de particulares son SIEMPRE aproximadas y solo aparecen si la persona lo permite.
import { useCallback, useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { useRouter } from 'next/navigation';

export interface MapPoint { id: string; lat: number; lng: number; title: string; sub: string; href: string; color: string; approximate?: boolean }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export default function TalentMap({ points, center = [36.8381, -2.4597], zoom = 12, height = 460 }: { points: MapPoint[]; center?: [number, number]; zoom?: number; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<import('leaflet').Map | null>(null);
  const layer = useRef<import('leaflet').LayerGroup | null>(null);
  const router = useRouter();

  const draw = useCallback((L: typeof import('leaflet')) => {
    if (!layer.current) return;
    layer.current.clearLayers();
    for (const p of points) {
      const m = p.approximate
        ? L.circle([p.lat, p.lng], { radius: 450, color: p.color, weight: 2, fillColor: p.color, fillOpacity: 0.35 })
        : L.circleMarker([p.lat, p.lng], { radius: 9, color: '#180D12', weight: 2, fillColor: p.color, fillOpacity: 1 });
      m.bindPopup(`<b style="font-family:var(--font-display)">${esc(p.title)}</b><br><span>${esc(p.sub)}</span><br><a href="#" data-href="${esc(p.href)}" style="font-weight:600">Ver ficha →</a>${p.approximate ? '<br><small>Zona aproximada</small>' : ''}`);
      m.on('popupopen', (e) => {
        const a = (e.popup.getElement() as HTMLElement | undefined)?.querySelector('a[data-href]');
        a?.addEventListener('click', (ev) => { ev.preventDefault(); router.push(p.href); });
      });
      m.addTo(layer.current);
    }
  }, [points, router]);

  useEffect(() => {
    let cancelled = false;
    import('leaflet').then((L) => {
      if (cancelled || !el.current || map.current) return;
      map.current = L.map(el.current, { zoomControl: true, attributionControl: true }).setView(center, zoom);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 16, attribution: '© OpenStreetMap' }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      draw(L);
    });
    return () => { cancelled = true; map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { import('leaflet').then((L) => draw(L)); }, [draw]);

  return <div ref={el} style={{ height }} className="w-full overflow-hidden rounded-[22px] border border-line" role="application" aria-label="Mapa de talento y espacios creativos" />;
}
