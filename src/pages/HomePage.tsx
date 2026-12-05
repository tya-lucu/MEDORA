import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Baby,
  Brain,
  CalendarCheck,
  ChevronDown,
  FlaskConical,
  HeartPulse,
  MapPin,
  Phone,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { HERO_IMAGE_URL, formatRupiah } from '../data/serangCatalog';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { AppPage, Doctor, HealthFacility, HealthService } from '../types/medora';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  onSelectDoctor: (doctor: Doctor) => void;
  onBookWithDoctor: (doctor: Doctor) => void;
  onBookWithService: (service: HealthService) => void;
  onSelectFacility: (facility: HealthFacility) => void;
}

const FAQS = [
  {
    q: 'Bagaimana cara melakukan booking konsultasi dokter di MEDORA?',
    a: 'Pilih fasilitas kesehatan atau dokter di wilayah Serang, tentukan layanan dan tanggal kunjungan, lalu pilih jam praktik yang masih tersedia. Setelah Anda masuk dan mengirim formulir, sistem langsung menerbitkan nomor booking dan mengunci slot tersebut agar tidak dipesan pasien lain.',
  },
  {
    q: 'Wilayah mana saja yang dilayani oleh MEDORA?',
    a: 'MEDORA berfokus pada layanan kesehatan di Kota Serang dan Kabupaten Serang, Banten—mencakup kecamatan seperti Serang, Cipocok Jaya, Taktakan, Ciruas, Kramatwatu, hingga Cikande.',
  },
  {
    q: 'Apakah data rumah sakit dan klinik di MEDORA akurat?',
    a: 'Ya. Informasi rumah sakit, puskesmas, klinik, laboratorium, beserta jadwal praktik dokter dan estimasi layanan di wilayah Kota dan Kabupaten Serang disajikan secara terstruktur dan dapat diperbarui langsung oleh pengelola fasilitas.',
  },
  {
    q: 'Apakah saya dapat membatalkan jadwal konsultasi yang sudah dipesan?',
    a: 'Ya. Melalui Dasbor Pasien, Anda dapat membatalkan booking yang berstatus Menunggu Konfirmasi atau Dikonfirmasi. Slot jam praktik yang dibatalkan akan otomatis terbuka kembali untuk pasien lain.',
  },
];

function getServiceIcon(iconName: string) {
  switch (iconName) {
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

export function HomePage({
  onNavigate,
  onSelectDoctor,
  onBookWithDoctor,
  onBookWithService,
  onSelectFacility,
}: HomePageProps) {
  const { services, doctors, facilities, reviews } = useMedora();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const featuredServices = services.slice(0, 6);
  const featuredDoctors = doctors.slice(0, 4);
  const featuredFacilities = facilities.slice(0, 6);

  return (
    <div className="space-y-20 pb-8">
      {/* HERO SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#647D96] mb-3">
              Platform Kesehatan Terpadu · Kota &amp; Kabupaten Serang
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#34465A] leading-[1.12] [text-wrap:balance]">
              Your Health Deserves Better Care.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#647D96] leading-relaxed max-w-xl">
              Temukan dokter terbaik dan layanan kesehatan terpercaya di wilayah Serang dengan
              proses booking yang mudah, cepat, dan nyaman.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4" />
                Buat Janji Temu
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => onNavigate('doctors')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/85 hover:bg-white text-[#34465A] border border-[#AFC4D8]/60 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Jelajahi Dokter
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="glass-card rounded-[24px] p-3 h-full">
              {heroImgFailed ? (
                <div className="w-full h-72 lg:h-full min-h-[320px] rounded-[18px] bg-gradient-to-br from-[#E8EDF2] via-[#AFC4D8]/40 to-[#FFFFFF] flex flex-col items-center justify-center p-8 text-center">
                  <Stethoscope className="w-12 h-12 text-[#647D96] mb-3" />
                  <p className="text-base font-semibold text-[#34465A]">
                    Layanan Konsultasi Terjadwal Serang
                  </p>
                  <p className="text-xs text-[#647D96] mt-1 max-w-xs">
                    Pilih fasilitas, dokter, dan jam praktik tanpa antre lama.
                  </p>
                </div>
              ) : (
                <img
                  src={HERO_IMAGE_URL}
                  alt="Ruang konsultasi medis modern bernuansa soft blue MEDORA"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-72 lg:h-full min-h-[320px] max-h-[430px] object-cover rounded-[18px]"
                />
              )}
            </div>
          </motion.div>
        </div>

        {/* STATISTIK BERANIMASI */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4 }}
          className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="soft-card rounded-[20px] p-5">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#34465A]">
              <AnimatedCounter target={doctors.length} suffix="+" />
            </p>
            <p className="text-xs sm:text-sm text-[#647D96] mt-1">Dokter Praktik Tersedia</p>
          </div>
          <div className="soft-card rounded-[20px] p-5">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#34465A]">
              <AnimatedCounter target={services.length} />
            </p>
            <p className="text-xs sm:text-sm text-[#647D96] mt-1">Kategori Layanan Medis</p>
          </div>
          <div className="soft-card rounded-[20px] p-5">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#34465A]">
              <AnimatedCounter target={facilities.length} />
            </p>
            <p className="text-xs sm:text-sm text-[#647D96] mt-1">Faskes Terverifikasi Serang</p>
          </div>
          <div className="soft-card rounded-[20px] p-5">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#34465A]">
              <AnimatedCounter target={2} />
            </p>
            <p className="text-xs sm:text-sm text-[#647D96] mt-1">Wilayah Kota &amp; Kab. Serang</p>
          </div>
        </motion.div>
      </section>

      {/* LAYANAN KESEHATAN UNGGULAN */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#34465A]">
              Layanan Kesehatan Unggulan
            </h2>
            <p className="text-sm sm:text-base text-[#647D96] mt-1.5">
              Konsultasi umum hingga spesialis di fasilitas medis Kota dan Kabupaten Serang.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#34465A] hover:text-[#647D96] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Semua Layanan
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredServices.map((srv, idx) => {
            const Icon = getServiceIcon(srv.iconName);
            return (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ scale: 1.015 }}
                className="soft-card rounded-[22px] p-6 flex flex-col justify-between transition-shadow hover:shadow-lg"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#E8EDF2] text-[#34465A] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-[#647D96] tabular-nums">
                      {srv.facilityIds.length} Faskes
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#34465A]">{srv.name}</h3>
                  <p className="text-sm text-[#647D96] mt-2 leading-relaxed line-clamp-3">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E8EDF2] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#647D96]">Estimasi Biaya</p>
                    <p className="text-sm font-bold text-[#34465A] tabular-nums">
                      {formatRupiah(srv.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookWithService(srv)}
                    className="px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Booking Sekarang
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* DOKTER PILIHAN */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#34465A]">
              Dokter Pilihan di Serang
            </h2>
            <p className="text-sm sm:text-base text-[#647D96] mt-1.5">
              Dokter umum dan spesialis pilihan dengan jadwal praktik terstruktur untuk pemesanan online.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('doctors')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#34465A] hover:text-[#647D96] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Semua Dokter
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredDoctors.map((doc, idx) => (
            <motion.article
              key={doc.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              whileHover={{ scale: 1.015 }}
              className="soft-card rounded-[22px] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3.5">
                  <DoctorAvatar
                    src={doc.photoUrl}
                    alt={doc.name}
                    className="w-16 h-16 rounded-2xl"
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-[#647D96] truncate">
                      {doc.specialty}
                    </p>
                    <h3 className="text-base font-bold text-[#34465A] leading-snug mt-0.5">
                      {doc.name}
                    </h3>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-[#647D96]">
                  <p className="flex items-center gap-1.5 text-[#34465A] font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                    <span className="truncate">{doc.facilityName}</span>
                  </p>
                  <p className="flex items-center gap-1.5 tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                    <span>
                      {doc.rating.toFixed(1)} ({doc.reviewCount} ulasan) · {doc.experienceYears}{' '}
                      thn pengalaman
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E8EDF2]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-[#647D96]">Biaya Konsultasi</span>
                  <span className="text-sm font-bold text-[#34465A] tabular-nums">
                    {formatRupiah(doc.consultationFee)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectDoctor(doc)}
                    className="px-3 py-2 rounded-xl border border-[#AFC4D8]/60 text-[#34465A] hover:bg-[#F4F6F8] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Lihat Profil
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookWithDoctor(doc)}
                    className="px-3 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Booking
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* FASILITAS KESEHATAN DI SERANG */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#34465A]">
              Fasilitas Kesehatan di Serang
            </h2>
            <p className="text-sm sm:text-base text-[#647D96] mt-1.5">
              Direktori terverifikasi rumah sakit, puskesmas, klinik, dan laboratorium di Kota &amp;
              Kabupaten Serang.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('locations')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#34465A] hover:text-[#647D96] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Peta Interaktif
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredFacilities.map((fac, idx) => (
            <motion.article
              key={fac.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              whileHover={{ scale: 1.015 }}
              className="soft-card rounded-[22px] p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#647D96]">
                  {fac.type} · {fac.region} · Kec. {fac.district}
                </p>
                <h3 className="text-lg font-bold text-[#34465A] mt-1">{fac.name}</h3>
                <p className="text-xs text-[#647D96] mt-2 leading-relaxed">{fac.address}</p>
                <div className="mt-3 space-y-1 text-xs text-[#647D96]">
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#8FA9C4] shrink-0" />
                    <span>{fac.phone}</span>
                  </p>
                  <p>{fac.hours}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E8EDF2] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectFacility(fac)}
                  className="text-xs font-semibold text-[#34465A] hover:text-[#647D96] transition-colors cursor-pointer"
                >
                  Lihat di Peta &rarr;
                </button>
                <a
                  href={`https://www.openstreetmap.org/directions?to=${fac.lat},${fac.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#E8EDF2] hover:bg-[#AFC4D8]/60 text-[#34465A] text-xs font-semibold transition-colors"
                >
                  Petunjuk Arah
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* CARA MELAKUKAN BOOKING */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="glass-panel rounded-[24px] p-7 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#34465A]">
              Cara Melakukan Booking
            </h2>
            <p className="text-sm sm:text-base text-[#647D96] mt-1.5">
              Empat langkah sederhana untuk memastikan jadwal konsultasi Anda tercatat rapi tanpa
              bentrok antrean.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01. Pilih Faskes & Layanan',
                desc: 'Tentukan rumah sakit, puskesmas, atau klinik di Serang beserta layanan medis yang dibutuhkan.',
              },
              {
                num: '02. Pilih Dokter & Tanggal',
                desc: 'Tinjau profil dokter, pengalaman, dan hari praktik yang tersedia sesuai rencana Anda.',
              },
              {
                num: '03. Kunci Jam Praktik',
                desc: 'Pilih jam konsultasi yang masih terbuka; sistem mengunci slot agar tidak terpesan ganda.',
              },
              {
                num: '04. Pantau Status Booking',
                desc: 'Terima nomor booking instan dan pantau konfirmasi jadwal langsung dari Dasbor Pasien.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white/80 rounded-[18px] p-5 border border-[#AFC4D8]/35"
              >
                <h3 className="text-sm font-bold text-[#34465A]">{step.num}</h3>
                <p className="text-xs sm:text-sm text-[#647D96] mt-2 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONI PASIEN */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#34465A]">Testimoni Pasien</h2>
          <p className="text-sm sm:text-base text-[#647D96] mt-1.5">
            Pengalaman pasien menggunakan pemesanan layanan kesehatan MEDORA di wilayah Serang.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.slice(0, 3).map((rev, idx) => (
            <motion.article
              key={rev.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="soft-card rounded-[22px] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#8FA9C4] mb-3">
                  {Array.from({ length: rev.rating }).map((_, sIdx) => (
                    <Star key={sIdx} className="w-4 h-4 fill-[#8FA9C4]" />
                  ))}
                </div>
                <p className="text-sm text-[#34465A] leading-relaxed">“{rev.comment}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E8EDF2]">
                <p className="text-sm font-bold text-[#34465A]">{rev.patientName}</p>
                <p className="text-xs text-[#647D96] mt-0.5">
                  {rev.patientRole || 'Pasien MEDORA'}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#34465A]">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-sm sm:text-base text-[#647D96] mt-1.5">
            Informasi cepat mengenai alur booking, data fasilitas, dan pengelolaan jadwal.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="soft-card rounded-[18px] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#34465A]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#647D96] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-sm text-[#647D96] leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
