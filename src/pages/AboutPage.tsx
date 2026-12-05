import { motion } from 'motion/react';
import { Building2, CalendarCheck, MapPin, ShieldCheck } from 'lucide-react';
import { AppPage } from '../types/medora';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-panel rounded-[24px] p-7 sm:p-10"
      >
        <p className="text-xs font-semibold text-[#647D96]">Tentang MEDORA</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#34465A] mt-2 [text-wrap:balance]">
          Your Health Deserves Better Care.
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#647D96] leading-relaxed max-w-3xl">
          MEDORA hadir sebagai platform pemesanan layanan kesehatan daring yang dirancang khusus
          untuk warga Kota Serang dan Kabupaten Serang, Banten. Kami mempermudah akses masyarakat
          terhadap informasi fasilitas medis terpercaya, pencarian layanan kesehatan, pemeriksaan
          jadwal praktik, serta pemesanan konsultasi tanpa antrean ganda.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className="px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Mulai Booking Konsultasi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('locations')}
            className="px-5 py-2.5 rounded-xl bg-white text-[#34465A] border border-[#AFC4D8]/60 hover:bg-[#F4F6F8] text-sm font-semibold transition-colors cursor-pointer"
          >
            Lihat Peta Faskes Serang
          </button>
        </div>
      </motion.section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            icon: MapPin,
            title: 'Fokus Wilayah Serang, Banten',
            desc: 'Mencakup rumah sakit rujukan, puskesmas, klinik gigi, klinik umum, hingga laboratorium di Kecamatan Serang, Cipocok Jaya, Taktakan, Ciruas, Kramatwatu, dan Cikande.',
          },
          {
            icon: ShieldCheck,
            title: 'Transparansi Informasi Medis',
            desc: 'Informasi rumah sakit, klinik, alamat, nomor telepon, profil dokter, jadwal praktik, serta estimasi tarif konsultasi disajikan secara jelas dan terstruktur untuk pasien.',
          },
          {
            icon: CalendarCheck,
            title: 'Anti-Jadwal-Ganda Otomatis',
            desc: 'Setiap jam praktik yang telah dipesan langsung dikunci secara atomik di basis data sehingga pasien tidak mengalami bentrok jadwal dengan pendaftar lain.',
          },
          {
            icon: Building2,
            title: 'Terhubung ke Dasbor Pasien & Admin',
            desc: 'Pasien dapat memantau status serta riwayat kunjungan, sedangkan pengelola faskes dapat memperbarui data dokter, layanan, dan konfirmasi booking dari satu panel.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="soft-card rounded-[22px] p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#E8EDF2] text-[#34465A] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#34465A]">{item.title}</h2>
              <p className="text-sm text-[#647D96] leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
