import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { SerangMap } from '../components/SerangMap';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { FACILITY_IMAGE_URL } from '../data/serangCatalog';
import { FacilityType, HealthFacility, SerangRegion } from '../types/medora';

interface LocationsPageProps {
  initialFacilityId?: string | null;
  onBookWithFacility: (facility: HealthFacility) => void;
}

type TypeFilter = 'Semua' | 'Rumah Sakit' | 'Klinik' | 'Puskesmas' | 'Laboratorium';

export function LocationsPage({
  initialFacilityId = null,
  onBookWithFacility,
}: LocationsPageProps) {
  const { facilities, doctors } = useMedora();
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState<'Semua' | SerangRegion>('Semua');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('Semua');
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(
    initialFacilityId
  );
  const [detailFacility, setDetailFacility] = useState<HealthFacility | null>(null);

  const filteredFacilities = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return facilities.filter((fac) => {
      if (regionFilter !== 'Semua' && fac.region !== regionFilter) return false;
      if (typeFilter !== 'Semua') {
        if (typeFilter === 'Klinik') {
          if (fac.type !== 'Klinik Umum' && fac.type !== 'Klinik Gigi') return false;
        } else if (fac.type !== (typeFilter as FacilityType)) {
          return false;
        }
      }
      if (q) {
        const matches =
          fac.name.toLowerCase().includes(q) ||
          fac.district.toLowerCase().includes(q) ||
          fac.address.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [facilities, searchTerm, regionFilter, typeFilter]);

  const getFacilityDoctors = (facilityId: string) =>
    doctors.filter((d) => d.facilityId === facilityId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#34465A]">
          Lokasi Fasilitas Kesehatan di Serang
        </h1>
        <p className="text-sm sm:text-base text-[#647D96] mt-2 leading-relaxed">
          Peta interaktif rumah sakit, puskesmas, klinik umum, klinik gigi, dan laboratorium di
          Kota Serang serta Kabupaten Serang, Banten. Data fasilitas merujuk pada direktori resmi
          wilayah Serang.
        </p>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="glass-panel rounded-[22px] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama rumah sakit, klinik, atau kecamatan (mis. Cipocok Jaya, Ciruas)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] placeholder:text-[#647D96]/70 focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center gap-2">
            {(['Semua', 'Kota Serang', 'Kabupaten Serang'] as const).map((reg) => {
              const active = regionFilter === reg;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionFilter(reg)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#34465A] text-white'
                      : 'bg-white text-[#647D96] hover:text-[#34465A] border border-[#AFC4D8]/45'
                  }`}
                >
                  {reg === 'Semua' ? 'Semua Wilayah' : reg}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['Semua', 'Rumah Sakit', 'Klinik', 'Puskesmas', 'Laboratorium'] as TypeFilter[]).map(
            (type) => {
              const active = typeFilter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#8FA9C4] text-white'
                      : 'bg-white/80 text-[#647D96] hover:text-[#34465A] border border-[#AFC4D8]/40'
                  }`}
                >
                  {type === 'Semua' ? 'Semua Jenis Fasilitas' : type}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Peta + Daftar Fasilitas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 glass-card rounded-[24px] p-3">
          <SerangMap
            facilities={filteredFacilities}
            selectedFacilityId={selectedFacilityId}
            onSelectFacility={(fac) => setSelectedFacilityId(fac.id)}
          />
          <p className="text-xs text-[#647D96] px-2 pt-2.5">
            Menampilkan <strong className="text-[#34465A] tabular-nums">{filteredFacilities.length}</strong>{' '}
            fasilitas kesehatan di peta OpenStreetMap. Klik marker atau kartu untuk fokus lokasi.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-3.5 max-h-[580px] overflow-y-auto pr-1">
          {filteredFacilities.length === 0 ? (
            <div className="soft-card rounded-[22px] p-10 text-center">
              <p className="text-base font-bold text-[#34465A]">Fasilitas tidak ditemukan</p>
              <p className="text-xs text-[#647D96] mt-1">
                Coba ubah nama kecamatan atau filter jenis fasilitas.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setRegionFilter('Semua');
                  setTypeFilter('Semua');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-[#8FA9C4] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            filteredFacilities.map((fac) => {
              const isSelected = fac.id === selectedFacilityId;
              const facDoctors = getFacilityDoctors(fac.id);
              return (
                <motion.article
                  key={fac.id}
                  layout
                  onClick={() => setSelectedFacilityId(fac.id)}
                  className={`soft-card rounded-[20px] p-5 transition-all cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#8FA9C4] bg-white' : 'hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#647D96]">
                        {fac.type} · {fac.region} · Kec. {fac.district}
                      </p>
                      <h2 className="text-base font-bold text-[#34465A] mt-0.5">{fac.name}</h2>
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1 text-xs text-[#647D96]">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0 mt-0.5" />
                      <span>{fac.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                      <span>{fac.phone}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                      <span>{fac.hours}</span>
                    </p>
                  </div>

                  <p className="text-xs text-[#647D96] mt-3">
                    Layanan: {fac.serviceCategories.slice(0, 3).join(', ')}
                    {fac.serviceCategories.length > 3 ? ` +${fac.serviceCategories.length - 3}` : ''}
                    {facDoctors.length > 0 ? ` · ${facDoctors.length} Dokter` : ''}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#E8EDF2] flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailFacility(fac);
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#AFC4D8]/60 text-[#34465A] hover:bg-[#F4F6F8] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Lihat Detail
                    </button>
                    <a
                      href={`https://www.openstreetmap.org/directions?to=${fac.lat},${fac.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8EDF2] hover:bg-[#AFC4D8]/60 text-[#34465A] text-xs font-semibold transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Petunjuk Arah
                    </a>
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      </div>

      {/* Modal Detail Fasilitas */}
      <AnimatePresence>
        {detailFacility && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#34465A]/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setDetailFacility(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="soft-card rounded-[24px] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#647D96]">
                    {detailFacility.type} · {detailFacility.region} · Kec. {detailFacility.district}
                  </p>
                  <h3 className="text-xl font-bold text-[#34465A] mt-1">{detailFacility.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailFacility(null)}
                  aria-label="Tutup detail fasilitas"
                  className="p-2 rounded-xl text-[#647D96] hover:bg-[#E8EDF2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {detailFacility.imageUrl && (
                <img
                  src={detailFacility.imageUrl || FACILITY_IMAGE_URL}
                  alt={detailFacility.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 object-cover rounded-[18px] bg-[#E8EDF2]"
                />
              )}

              <div className="space-y-2 text-sm text-[#647D96]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#8FA9C4] shrink-0 mt-0.5" />
                  <span>{detailFacility.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#8FA9C4] shrink-0" />
                  <span>{detailFacility.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#8FA9C4] shrink-0" />
                  <span>{detailFacility.hours}</span>
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#34465A] mb-2">Daftar Layanan Tersedia</p>
                <p className="text-sm text-[#647D96]">
                  {detailFacility.serviceCategories.join(' · ')}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#34465A] mb-2">
                  Dokter Praktik
                </p>
                {getFacilityDoctors(detailFacility.id).length === 0 ? (
                  <p className="text-xs text-[#647D96] flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-[#8FA9C4]" />
                    Belum ada jadwal dokter yang tertaut langsung pada fasilitas ini; Anda tetap
                    dapat memilih fasilitas ini saat booking.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {getFacilityDoctors(detailFacility.id).map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F6F8]"
                      >
                        <DoctorAvatar
                          src={doc.photoUrl}
                          alt={doc.name}
                          className="w-10 h-10 rounded-xl"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#34465A] truncate">{doc.name}</p>
                          <p className="text-xs text-[#647D96]">{doc.specialty}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E8EDF2] flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${detailFacility.lat},${detailFacility.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#AFC4D8]/60 text-[#34465A] text-xs font-semibold hover:bg-[#F4F6F8] transition-colors"
                >
                  Petunjuk Arah
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailFacility;
                    setDetailFacility(null);
                    onBookWithFacility(target);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Booking di Fasilitas Ini
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
