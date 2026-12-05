import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Baby,
  Brain,
  FlaskConical,
  HeartPulse,
  MapPin,
  Search,
  Smile,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { SERVICE_CATEGORIES, formatRupiah } from '../data/serangCatalog';
import { HealthService, SerangRegion, ServiceCategory } from '../types/medora';

interface ServicesPageProps {
  onBookWithService: (service: HealthService) => void;
}

function getIcon(name: string) {
  switch (name) {
    case 'Smile':
      return Smile;
    case 'Baby':
      return Baby;
    case 'Sparkles':
      return Sparkles;
    case 'HeartPulse':
      return HeartPulse;
    case 'Brain':
      return Brain;
    case 'FlaskConical':
      return FlaskConical;
    case 'Activity':
      return Activity;
    default:
      return Stethoscope;
  }
}

export function ServicesPage({ onBookWithService }: ServicesPageProps) {
  const { services, facilities, catalogLoading } = useMedora();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ServiceCategory>('Semua');
  const [selectedRegion, setSelectedRegion] = useState<'Semua' | SerangRegion>('Semua');
  const [priceSort, setPriceSort] = useState<'default' | 'asc' | 'desc'>('default');
  const [detailService, setDetailService] = useState<HealthService | null>(null);

  const facilityMap = useMemo(() => {
    const map = new Map(facilities.map((f) => [f.id, f]));
    return map;
  }, [facilities]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = services.filter((srv) => {
      if (selectedCategory !== 'Semua' && srv.category !== selectedCategory) return false;
      if (selectedRegion !== 'Semua') {
        const hasRegionFacility = srv.facilityIds.some(
          (fid) => facilityMap.get(fid)?.region === selectedRegion
        );
        if (!hasRegionFacility) return false;
      }
      if (q) {
        const matchesText =
          srv.name.toLowerCase().includes(q) ||
          srv.category.toLowerCase().includes(q) ||
          srv.description.toLowerCase().includes(q);
        if (!matchesText) return false;
      }
      return true;
    });

    if (priceSort === 'asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (priceSort === 'desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [services, selectedCategory, selectedRegion, searchQuery, priceSort, facilityMap]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSelectedRegion('Semua');
    setPriceSort('default');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#34465A]">
          Layanan Kesehatan Serang
        </h1>
        <p className="text-sm sm:text-base text-[#647D96] mt-2 leading-relaxed">
          Telusuri layanan medis mulai dari konsultasi umum hingga spesialis di Kota dan Kabupaten
          Serang beserta estimasi tarif konsultasi.
        </p>
      </div>

      {/* Pencarian, Filter Lokasi, Urutan Harga */}
      <div className="glass-panel rounded-[22px] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama layanan atau keluhan..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] placeholder:text-[#647D96]/70 focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Filter wilayah layanan"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value as 'Semua' | SerangRegion)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            >
              <option value="Semua">Semua Wilayah Serang</option>
              <option value="Kota Serang">Kota Serang</option>
              <option value="Kabupaten Serang">Kabupaten Serang</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Urutkan harga layanan"
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value as 'default' | 'asc' | 'desc')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            >
              <option value="default">Urutan Standar</option>
              <option value="asc">Harga Terendah</option>
              <option value="desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Filter Kategori */}
        <div className="flex flex-wrap gap-2">
          {(['Semua', ...SERVICE_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#34465A] text-white'
                    : 'bg-white/80 text-[#647D96] hover:text-[#34465A] border border-[#AFC4D8]/40'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Layanan */}
      {catalogLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="soft-card rounded-[22px] p-6 h-64 animate-pulse bg-white/70" />
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="soft-card rounded-[22px] p-12 text-center">
          <p className="text-base font-bold text-[#34465A]">Layanan tidak ditemukan</p>
          <p className="text-sm text-[#647D96] mt-1">
            Tidak ada layanan yang cocok dengan pencarian atau filter wilayah Anda.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Atur Ulang Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((srv, idx) => {
            const Icon = getIcon(srv.iconName);
            const linkedFacilities = srv.facilityIds
              .map((id) => facilityMap.get(id))
              .filter(Boolean);

            return (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                whileHover={{ scale: 1.015 }}
                className="soft-card rounded-[22px] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#E8EDF2] text-[#34465A] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-[#647D96]">{srv.category}</span>
                  </div>

                  <h2 className="text-lg font-bold text-[#34465A]">{srv.name}</h2>
                  <p className="text-sm text-[#647D96] mt-2 leading-relaxed">{srv.description}</p>

                  <div className="mt-4 pt-3 border-t border-[#E8EDF2]">
                    <p className="text-xs font-semibold text-[#34465A] mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8FA9C4]" />
                      Tersedia di {linkedFacilities.length} Fasilitas:
                    </p>
                    <p className="text-xs text-[#647D96] line-clamp-2">
                      {linkedFacilities.map((f) => f?.name).join(' · ') || 'Jaringan Faskes Serang'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E8EDF2] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#647D96]">Estimasi Konsultasi</span>
                    <span className="text-base font-bold text-[#34465A] tabular-nums">
                      {formatRupiah(srv.price)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDetailService(srv)}
                      className="px-3.5 py-2.5 rounded-xl border border-[#AFC4D8]/60 text-[#34465A] hover:bg-[#F4F6F8] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Lihat Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookWithService(srv)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Booking Sekarang
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Modal Detail Layanan */}
      <AnimatePresence>
        {detailService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#34465A]/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setDetailService(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="soft-card rounded-[24px] max-w-lg w-full p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#647D96]">
                    {detailService.category} · {detailService.facilityIds.length} Faskes
                  </p>
                  <h3 className="text-xl font-bold text-[#34465A] mt-1">{detailService.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailService(null)}
                  aria-label="Tutup detail layanan"
                  className="p-2 rounded-xl text-[#647D96] hover:bg-[#E8EDF2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-[#647D96] leading-relaxed">{detailService.description}</p>

              <div className="rounded-2xl bg-[#F4F6F8] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#34465A]">
                  Fasilitas Penyedia di Wilayah Serang:
                </p>
                <ul className="space-y-1.5 text-xs text-[#647D96]">
                  {detailService.facilityIds.map((fid) => {
                    const fac = facilityMap.get(fid);
                    if (!fac) return null;
                    return (
                      <li key={fid} className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#34465A]">{fac.name}</strong> ({fac.region})
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E8EDF2]">
                <div>
                  <p className="text-xs text-[#647D96]">Estimasi Tarif</p>
                  <p className="text-lg font-extrabold text-[#34465A] tabular-nums">
                    {formatRupiah(detailService.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailService;
                    setDetailService(null);
                    onBookWithService(target);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Booking Sekarang
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
