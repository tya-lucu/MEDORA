import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Clock,
  GraduationCap,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { formatRupiah, stripDemoLabels } from '../data/serangCatalog';
import { Doctor } from '../types/medora';

interface DoctorDetailPageProps {
  doctor: Doctor;
  onBack: () => void;
  onBookWithDoctor: (doctor: Doctor) => void;
}

export function DoctorDetailPage({
  doctor,
  onBack,
  onBookWithDoctor,
}: DoctorDetailPageProps) {
  const { schedules, facilities, reviews } = useMedora();

  const facility = useMemo(
    () => facilities.find((f) => f.id === doctor.facilityId),
    [facilities, doctor.facilityId]
  );

  const doctorSchedules = useMemo(
    () => schedules.filter((s) => s.doctorId === doctor.id && s.isActive),
    [schedules, doctor.id]
  );

  const doctorReviews = useMemo(
    () => reviews.filter((r) => r.doctorId === doctor.id),
    [reviews, doctor.id]
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#647D96] hover:text-[#34465A] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Daftar Dokter
      </button>

      {/* Kartu Profil Utama */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-card rounded-[24px] p-6 sm:p-8"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <DoctorAvatar
              src={doctor.photoUrl}
              alt={doctor.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-[22px]"
            />
            <div>
              <p className="text-xs font-semibold text-[#647D96]">
                {doctor.specialty} · {doctor.region}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34465A] mt-1">
                {doctor.name}
              </h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#647D96] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-[#8FA9C4]" />
                  {doctor.rating.toFixed(1)} ({doctor.reviewCount} ulasan)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#8FA9C4]" />
                  {doctor.experienceYears} Tahun Pengalaman
                </span>
              </div>
            </div>
          </div>

          <div className="md:text-right border-t md:border-t-0 pt-4 md:pt-0 border-[#E8EDF2]">
            <p className="text-xs text-[#647D96]">Biaya Konsultasi</p>
            <p className="text-2xl font-extrabold text-[#34465A] tabular-nums mt-0.5">
              {formatRupiah(doctor.consultationFee)}
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onBookWithDoctor(doctor)}
              className="mt-3 w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              Booking Konsultasi
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Grid Informasi Lengkap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="soft-card rounded-[22px] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#34465A]">Profil &amp; Pengalaman Kerja</h2>
            <p className="text-sm text-[#647D96] leading-relaxed">{doctor.bio}</p>

            <div className="pt-4 border-t border-[#E8EDF2] space-y-3">
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-[#8FA9C4] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#34465A]">Pendidikan</p>
                  <p className="text-sm text-[#647D96] mt-0.5">
                    {stripDemoLabels(doctor.education)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Award className="w-5 h-5 text-[#8FA9C4] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#34465A]">Pengalaman Praktik</p>
                  <p className="text-sm text-[#647D96] mt-0.5">
                    {doctor.experienceYears} tahun menangani pasien {doctor.specialty.toLowerCase()} di
                    wilayah {doctor.region}.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="soft-card rounded-[22px] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#34465A]">Tempat Praktik</h2>
            <div className="space-y-2 text-sm text-[#647D96]">
              <p className="font-bold text-[#34465A]">{doctor.facilityName}</p>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#8FA9C4] shrink-0 mt-0.5" />
                <span>{facility?.address || doctor.address}</span>
              </p>
              {facility?.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#8FA9C4] shrink-0" />
                  <span>{facility.phone}</span>
                </p>
              )}
              {facility && (
                <div className="pt-2">
                  <a
                    href={`https://www.openstreetmap.org/directions?to=${facility.lat},${facility.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34465A] hover:text-[#647D96]"
                  >
                    Buka Petunjuk Arah Lokasi &rarr;
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Jadwal Praktik & Ulasan */}
        <div className="lg:col-span-5 space-y-6">
          <div className="soft-card rounded-[22px] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#34465A]">Jadwal Praktik</h2>
              <Clock className="w-4 h-4 text-[#8FA9C4]" />
            </div>

            {doctorSchedules.length === 0 ? (
              <p className="text-sm text-[#647D96]">
                Belum ada jadwal praktik aktif. Silakan hubungi admin fasilitas.
              </p>
            ) : (
              <div className="space-y-3">
                {doctorSchedules.map((sch) => (
                  <div
                    key={sch.id}
                    className="pb-3 border-b border-[#E8EDF2] last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-[#34465A]">{sch.dayOfWeek}</p>
                    <p className="text-xs text-[#647D96] mt-1 tabular-nums">
                      {sch.timeSlots.join(' WIB · ')} WIB
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="soft-card rounded-[22px] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#34465A]">Ulasan Pasien</h2>
            {doctorReviews.length === 0 ? (
              <p className="text-xs text-[#647D96]">
                Belum ada ulasan tertulis untuk dokter ini.
              </p>
            ) : (
              <div className="space-y-3">
                {doctorReviews.map((rv) => (
                  <div key={rv.id} className="pb-3 border-b border-[#E8EDF2] last:border-b-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#34465A]">{rv.patientName}</p>
                      <span className="text-xs text-[#647D96] tabular-nums">
                        {rv.rating}/5
                      </span>
                    </div>
                    <p className="text-xs text-[#647D96] mt-1 leading-relaxed">
                      “{rv.comment}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
