import { AppPage } from '../types/medora';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#AFC4D8]/35 bg-white/70 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <p className="font-[Plus_Jakarta_Sans] text-xl font-extrabold text-[#34465A]">
              MEDORA
            </p>
            <p className="text-sm font-medium text-[#647D96] mt-1">
              Your Health Deserves Better Care.
            </p>
            <p className="text-sm text-[#647D96] mt-4 max-w-md leading-relaxed">
              Platform pemesanan layanan kesehatan daring untuk masyarakat Kota Serang dan
              Kabupaten Serang, Banten. Membantu menemukan dokter, layanan medis, serta lokasi
              fasilitas kesehatan dengan proses reservasi yang terstruktur.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#34465A] mb-3">Navigasi</h3>
            <ul className="space-y-2 text-sm text-[#647D96]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="hover:text-[#34465A] transition-colors cursor-pointer"
                >
                  Layanan Kesehatan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('doctors')}
                  className="hover:text-[#34465A] transition-colors cursor-pointer"
                >
                  Daftar Dokter
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('locations')}
                  className="hover:text-[#34465A] transition-colors cursor-pointer"
                >
                  Peta Fasilitas Serang
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="hover:text-[#34465A] transition-colors cursor-pointer"
                >
                  Booking Konsultasi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#34465A] transition-colors cursor-pointer"
                >
                  Tentang Kami
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#34465A] mb-3">Wilayah Layanan & Kontak</h3>
            <ul className="space-y-2 text-sm text-[#647D96]">
              <li>Kota Serang &amp; Kabupaten Serang, Banten</li>
              <li>Jam Dukungan: Senin–Sabtu, 08.00–20.00 WIB</li>
              <li>Surel: layanan@medora-serang.id</li>
              <li className="pt-2 text-xs text-[#647D96]/90">
                Direktori layanan medis, lokasi fasilitas kesehatan, dan pemesanan jadwal praktik
                untuk wilayah Kota &amp; Kabupaten Serang.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#AFC4D8]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#647D96]">
          <p>© {new Date().getFullYear()} MEDORA Serang. Seluruh hak cipta dilindungi.</p>
          <p>Untuk keadaan darurat medis, segera hubungi IGD rumah sakit terdekat atau 119.</p>
        </div>
      </div>
    </footer>
  );
}
