import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HealthFacility } from '../types/medora';

interface SerangMapProps {
  facilities: HealthFacility[];
  selectedFacilityId: string | null;
  onSelectFacility: (facility: HealthFacility) => void;
}

function createPinIcon(isSelected: boolean, type: HealthFacility['type']) {
  const fill = isSelected
    ? '#34465A'
    : type === 'Rumah Sakit'
    ? '#647D96'
    : '#8FA9C4';
  const size = isSelected ? 36 : 28;

  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="18" cy="18" r="15" fill="${fill}" stroke="#FFFFFF" stroke-width="3"/>
      <path d="M18 11.5V24.5M11.5 18H24.5" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'medora-map-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export function SerangMap({
  facilities,
  selectedFacilityId,
  onSelectFacility,
}: SerangMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-6.1214, 106.1702],
      zoom: 12,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    facilities.forEach((fac) => {
      const isSelected = fac.id === selectedFacilityId;
      const marker = L.marker([fac.lat, fac.lng], {
        icon: createPinIcon(isSelected, fac.type),
      });

      marker.bindPopup(
        `<div style="min-width:190px;font-family:Inter,sans-serif;color:#34465A;">
          <div style="font-size:11px;color:#647D96;margin-bottom:2px;">${fac.type} · ${fac.region}</div>
          <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${fac.name}</div>
          <div style="font-size:11px;color:#647D96;line-height:1.4;margin-bottom:8px;">${fac.address}</div>
          <a href="https://www.openstreetmap.org/directions?to=${fac.lat},${fac.lng}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-size:11px;font-weight:600;color:#34465A;text-decoration:underline;">Petunjuk Arah &rarr;</a>
        </div>`
      );

      marker.on('click', () => {
        onSelectFacility(fac);
      });

      marker.addTo(group);

      if (isSelected) {
        map.flyTo([fac.lat, fac.lng], 14, { duration: 0.65 });
        marker.openPopup();
      }
    });
  }, [facilities, selectedFacilityId, onSelectFacility]);

  return (
    <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[520px] rounded-[20px] overflow-hidden border border-[#AFC4D8]/45">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
