import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, User, ShieldCheck, LogOut } from 'lucide-react';
import { AppPage, UserProfile } from '../types/medora';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  userProfile: UserProfile | null;
  onLogout: () => Promise<void>;
}

const NAV_ITEMS: { id: AppPage; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'services', label: 'Layanan' },
  { id: 'doctors', label: 'Dokter' },
  { id: 'locations', label: 'Lokasi' },
  { id: 'booking', label: 'Booking' },
  { id: 'about', label: 'Tentang Kami' },
];

export function Navbar({ currentPage, onNavigate, userProfile, onLogout }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: AppPage) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const dashboardPage: AppPage =
    userProfile?.role === 'admin' ? 'admin-dashboard' : 'patient-dashboard';

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 px-4 sm:px-6 pt-3"
    >
      <div className="max-w-6xl mx-auto glass-panel rounded-2xl px-5 py-3 flex items-center justify-between gap-8">
        {/* Zona 1: Wordmark tunggal tanpa subjudul */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-[Plus_Jakarta_Sans] text-xl font-extrabold tracking-tight text-[#34465A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          MEDORA
        </button>

        {/* Zona 2: Tautan navigasi satu baris */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#647D96]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'doctors' && currentPage === 'doctor-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#34465A] font-semibold'
                    : 'text-[#647D96] hover:text-[#34465A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="medora-nav-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#8FA9C4]"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zona 3: Satu aksi utama + menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          {userProfile ? (
            <div className="hidden sm:flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => handleNavClick(dashboardPage)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {userProfile.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <User className="w-4 h-4" />
                )}
                <span>{userProfile.role === 'admin' ? 'Dasbor Admin' : 'Dasbor Saya'}</span>
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => handleNavClick('auth')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Masuk / Daftar
            </motion.button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="lg:hidden p-2 rounded-xl text-[#34465A] hover:bg-[#E8EDF2] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Seluler */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden max-w-6xl mx-auto mt-2 glass-card rounded-2xl p-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E8EDF2] text-[#34465A] font-semibold'
                      : 'text-[#647D96] hover:bg-[#F4F6F8] hover:text-[#34465A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="pt-2 border-t border-[#AFC4D8]/30 flex flex-col gap-2">
              {userProfile ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavClick(dashboardPage)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8FA9C4] text-white text-sm font-semibold cursor-pointer"
                  >
                    {userProfile.role === 'admin' ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                    {userProfile.role === 'admin' ? 'Dasbor Admin' : 'Dasbor Saya'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void onLogout();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#AFC4D8]/50 text-[#34465A] text-sm font-medium cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNavClick('auth')}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#8FA9C4] text-white text-sm font-semibold cursor-pointer"
                >
                  Masuk / Daftar
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
