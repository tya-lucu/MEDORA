import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, MapPin, Search, Star } from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { formatRupiah } from '../data/serangCatalog';
import { Doctor, SerangRegion } from '../types/medora';

interface DoctorsPageProps {
  onSelectDoctor: (doctor: Doctor) => void;
  onBookWithDoctor: (doctor: Doctor) => void;
}

export function DoctorsPage({ onSelectDoctor, onBookWithDoctor }: DoctorsPageProps) {
  const { doctors, schedules, catalogLoading } = useMedora();
  const [searchName, setSearchName] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('Semua');
  const [selectedRegion, setSelectedRegion] = useState<'Semua' | SerangRegion>('Semua');

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialty)));
    return ['Semua', ...unique];
  }, [doctors]);

  const scheduleSummaryMap = useMemo(() => {
    const map = new Map<string, string>();
    doctors.forEach((doc) => {
      const activeDays = schedules
        .filter((s) => s.doctorId === doc.id && s.isActive && s.timeSlots.length > 0)
        .map((s) => s.dayOfWeek);
      map.set(
        doc.id,
        activeDays.length > 0 ? activeDays.join(', ') : 'Jadwal fleksibel (lihat profil)'
      );
    });
    return map;
  }, [doctors, schedules]);

  const filteredDoctors = useMemo(() => {
    const q = searchName.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (selectedSpecialty !== 'Semua' && doc.specialty !== selectedSpecialty) return false;
      if (selectedRegion !== 'Semua' && doc.region !== selectedRegion) return false;
      if (q) {
        const matches =
          doc.name.toLowerCase().includes(q) ||
          doc.specialty.toLowerCase().includes(q) ||
          doc.facilityName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [doctors, searchName, selectedSpecialty, selectedRegion]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#34465A]">
          Daftar Dokter di Serang
        </h1>
        <p className="text-sm sm:text-base text-[#647D96] mt-2 leading-relaxed">
          Cari dokter umum dan spesialis yang melayani pasien di Kota Serang dan Kabupaten Serang,
          lengkap dengan informasi lokasi fasilitas dan jadwal praktik.
        </p>
      </div>

      {/* Pencarian & Filter */}
      <div className="glass-panel rounded-[22px] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="Cari nama dokter, spesialisasi, atau nama RS/klinik..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] placeholder:text-[#647D96]/70 focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
          />
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter spesialisasi dokter"
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
          >
            {specialties.map((sp) => (
              <option key={sp} value={sp}>
                {sp === 'Semua' ? 'Semua Spesialisasi' : sp}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter lokasi dokter"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value as 'Semua' | SerangRegion)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
          >
            <option value="Semua">Semua Wilayah Serang</option>
            <option value="Kota Serang">Kota Serang</option>
            <option value="Kabupaten Serang">Kabupaten Serang</option>
          </select>
        </div>
      </div>

      {catalogLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="soft-card rounded-[22px] p-6 h-56 animate-pulse bg-white/70" />
          ))}
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="soft-card rounded-[22px] p-12 text-center">
          <p className="text-base font-bold text-[#34465A]">Dokter tidak ditemukan</p>
          <p className="text-sm text-[#647D96] mt-1">
            Coba ubah kata kunci pencarian atau pilih spesialisasi serta wilayah lainnya.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchName('');
              setSelectedSpecialty('Semua');
              setSelectedRegion('Semua');
            }}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Tampilkan Semua Dokter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDoctors.map((doc, idx) => (
            <motion.article
              key={doc.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              whileHover={{ scale: 1.01 }}
              className="soft-card rounded-[22px] p-6 flex flex-col justify-between"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <DoctorAvatar
                  src={doc.photoUrl}
                  alt={doc.name}
                  className="w-20 h-20 rounded-2xl"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#647D96]">
                    {doc.specialty} · {doc.experienceYears} Tahun Pengalaman
                  </p>
                  <h2 className="text-lg font-bold text-[#34465A] mt-0.5">{doc.name}</h2>

                  <div className="mt-2.5 space-y-1.5 text-xs text-[#647D96]">
                    <p className="flex items-start gap-1.5 text-[#34465A] font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0 mt-0.5" />
                      <span>
                        {doc.facilityName} ({doc.region})
                      </span>
                    </p>
                    <p className="pl-5 leading-relaxed">{doc.address}</p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                      <span>Praktik: {scheduleSummaryMap.get(doc.id)}</span>
                    </p>
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                      <span>
                        Rating {doc.rating.toFixed(1)} ({doc.reviewCount} ulasan pasien)
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E8EDF2] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#647D96]">Biaya Konsultasi</p>
                  <p className="text-base font-bold text-[#34465A] tabular-nums">
                    {formatRupiah(doc.consultationFee)}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectDoctor(doc)}
                    className="px-4 py-2 rounded-xl border border-[#AFC4D8]/60 text-[#34465A] hover:bg-[#F4F6F8] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Lihat Profil
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookWithDoctor(doc)}
                    className="px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Booking
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
