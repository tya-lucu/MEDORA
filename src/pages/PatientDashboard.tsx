import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Plus,
  Stethoscope,
  User,
  XCircle,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { formatDateIndo, formatRupiah } from '../data/serangCatalog';
import { AppPage, BookingRecord, BookingStatus, Doctor } from '../types/medora';

interface PatientDashboardProps {
  onNavigate: (page: AppPage) => void;
  onSelectDoctor: (doctor: Doctor) => void;
}

function getStatusBadge(status: BookingStatus) {
  switch (status) {
    case 'Dikonfirmasi':
      return {
        cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        Icon: CheckCircle2,
      };
    case 'Selesai':
      return {
        cls: 'bg-[#E8EDF2] text-[#34465A] border-[#AFC4D8]',
        Icon: CheckCircle2,
      };
    case 'Dibatalkan':
      return {
        cls: 'bg-rose-50 text-rose-800 border-rose-200',
        Icon: XCircle,
      };
    default:
      return {
        cls: 'bg-amber-50 text-amber-800 border-amber-200',
        Icon: Clock,
      };
  }
}

export function PatientDashboard({
  onNavigate,
  onSelectDoctor,
}: PatientDashboardProps) {
  const {
    userProfile,
    bookings,
    bookingsLoading,
    doctors,
    facilities,
    cancelBooking,
    updatePatientProfile,
    logout,
  } = useMedora();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'profile'>('upcoming');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [nameInput, setNameInput] = useState(userProfile?.name || '');
  const [phoneInput, setPhoneInput] = useState(userProfile?.phone || '');
  const [addressInput, setAddressInput] = useState(userProfile?.address || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const upcomingBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'Menunggu Konfirmasi' || b.status === 'Dikonfirmasi'
      ),
    [bookings]
  );

  const historyBookings = useMemo(
    () => bookings.filter((b) => b.status === 'Selesai' || b.status === 'Dibatalkan'),
    [bookings]
  );

  const handleCancel = async (booking: BookingRecord) => {
    setCancellingId(booking.id);
    try {
      await cancelBooking(booking);
    } finally {
      setCancellingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim().length < 2) return;
    setSavingProfile(true);
    try {
      await updatePatientProfile({
        name: nameInput,
        phone: phoneInput,
        address: addressInput,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (!userProfile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="soft-card rounded-[22px] p-8 space-y-4">
          <h1 className="text-xl font-bold text-[#34465A]">Sesi Belum Aktif</h1>
          <p className="text-sm text-[#647D96]">
            Silakan masuk terlebih dahulu untuk mengakses Dasbor Pasien.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-5 py-2.5 rounded-xl bg-[#8FA9C4] text-white text-sm font-semibold cursor-pointer"
          >
            Masuk / Daftar
          </button>
        </div>
      </div>
    );
  }

  const renderBookingCard = (booking: BookingRecord) => {
    const { cls, Icon } = getStatusBadge(booking.status);
    const linkedDoc = doctors.find((d) => d.id === booking.doctorId);
    const linkedFac = facilities.find((f) => f.id === booking.facilityId);
    const canCancel =
      booking.status === 'Menunggu Konfirmasi' || booking.status === 'Dikonfirmasi';

    return (
      <motion.article
        key={booking.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="soft-card rounded-[22px] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#647D96] tabular-nums">
              Kode Booking: {booking.bookingCode}
            </p>
            <h3 className="text-lg font-bold text-[#34465A] mt-0.5">
              {booking.serviceName}
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${cls}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {booking.status}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs sm:text-sm">
          <div>
            <p className="text-xs text-[#647D96] flex items-center gap-1">
              <Stethoscope className="w-3.5 h-3.5 text-[#8FA9C4]" />
              Dokter
            </p>
            <p className="font-semibold text-[#34465A] mt-0.5">{booking.doctorName}</p>
            {linkedDoc && (
              <button
                type="button"
                onClick={() => onSelectDoctor(linkedDoc)}
                className="text-xs font-semibold text-[#647D96] hover:text-[#34465A] mt-0.5 cursor-pointer"
              >
                Lihat Profil Dokter &rarr;
              </button>
            )}
          </div>

          <div>
            <p className="text-xs text-[#647D96] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#8FA9C4]" />
              Fasilitas Kesehatan
            </p>
            <p className="font-semibold text-[#34465A] mt-0.5">{booking.facilityName}</p>
            <p className="text-xs text-[#647D96] mt-0.5">{booking.facilityAddress}</p>
            {linkedFac && (
              <a
                href={`https://www.openstreetmap.org/directions?to=${linkedFac.lat},${linkedFac.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-semibold text-[#647D96] hover:text-[#34465A] mt-0.5"
              >
                Petunjuk Arah &rarr;
              </a>
            )}
          </div>

          <div>
            <p className="text-xs text-[#647D96] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#8FA9C4]" />
              Jadwal &amp; Biaya
            </p>
            <p className="font-semibold text-[#34465A] mt-0.5 tabular-nums">
              {formatDateIndo(booking.date)}
            </p>
            <p className="text-xs font-semibold text-[#34465A] tabular-nums">
              Pukul {booking.timeSlot} WIB · {formatRupiah(booking.fee)}
            </p>
          </div>
        </div>

        {booking.notes && (
          <p className="text-xs text-[#647D96] bg-[#F4F6F8] rounded-xl px-3.5 py-2.5">
            <strong className="text-[#34465A]">Catatan:</strong> {booking.notes}
          </p>
        )}

        {canCancel && (
          <div className="pt-3 border-t border-[#E8EDF2] flex items-center justify-between gap-3">
            <p className="text-[11px] text-[#647D96]">
              Pembatalan akan langsung membuka kembali slot jam konsultasi.
            </p>
            <button
              type="button"
              disabled={cancellingId === booking.id}
              onClick={() => handleCancel(booking)}
              className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {cancellingId === booking.id ? 'Membatalkan...' : 'Batalkan Booking'}
            </button>
          </div>
        )}
      </motion.article>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header Selamat Datang */}
      <div className="glass-panel rounded-[24px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold text-[#647D96]">Dasbor Pasien MEDORA</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34465A] mt-1">
            Selamat datang, {userProfile.name}
          </h1>
          <p className="text-sm text-[#647D96] mt-1">
            Pantau jadwal konsultasi mendatang, riwayat kunjungan, dan informasi profil Anda.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {userProfile.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin-dashboard')}
              className="px-4 py-2.5 rounded-xl bg-[#34465A] text-white text-xs font-semibold cursor-pointer"
            >
              Buka Dasbor Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buat Booking Baru
          </button>
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('home'))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/60 text-[#34465A] hover:bg-[#F4F6F8] text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </div>

      {/* Ringkasan Statistik Pasien */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="soft-card rounded-[20px] p-5">
          <p className="text-xs text-[#647D96]">Total Booking</p>
          <p className="text-2xl font-extrabold text-[#34465A] mt-1 tabular-nums">
            {bookings.length}
          </p>
        </div>
        <div className="soft-card rounded-[20px] p-5">
          <p className="text-xs text-[#647D96]">Jadwal Mendatang</p>
          <p className="text-2xl font-extrabold text-[#34465A] mt-1 tabular-nums">
            {upcomingBookings.length}
          </p>
        </div>
        <div className="soft-card rounded-[20px] p-5">
          <p className="text-xs text-[#647D96]">Selesai</p>
          <p className="text-2xl font-extrabold text-[#34465A] mt-1 tabular-nums">
            {bookings.filter((b) => b.status === 'Selesai').length}
          </p>
        </div>
        <div className="soft-card rounded-[20px] p-5">
          <p className="text-xs text-[#647D96]">Dibatalkan</p>
          <p className="text-2xl font-extrabold text-[#34465A] mt-1 tabular-nums">
            {bookings.filter((b) => b.status === 'Dibatalkan').length}
          </p>
        </div>
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'upcoming' as const, label: `Jadwal Mendatang (${upcomingBookings.length})`, icon: CalendarCheck },
          { id: 'history' as const, label: `Riwayat Booking (${historyBookings.length})`, icon: Clock },
          { id: 'profile' as const, label: 'Profil Pasien', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#34465A] text-white'
                  : 'bg-white text-[#647D96] hover:text-[#34465A] border border-[#AFC4D8]/45'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Konten Tab */}
      {activeTab === 'profile' ? (
        <form onSubmit={handleSaveProfile} className="soft-card rounded-[22px] p-6 sm:p-8 max-w-2xl space-y-5">
          <h2 className="text-lg font-bold text-[#34465A]">Edit Profil Pasien</h2>
          <div>
            <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
              Email Akun
            </label>
            <input
              type="email"
              disabled
              value={userProfile.email}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#E8EDF2] border border-[#AFC4D8]/40 text-sm text-[#647D96] cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
              Nomor Telepon / WhatsApp
            </label>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
              Alamat Domisili (Serang &amp; Sekitarnya)
            </label>
            <textarea
              rows={3}
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="Kecamatan, Kelurahan, Kota/Kabupaten Serang"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
          </button>
        </form>
      ) : bookingsLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="soft-card rounded-[22px] p-6 h-44 animate-pulse bg-white/70" />
          ))}
        </div>
      ) : (activeTab === 'upcoming' ? upcomingBookings : historyBookings).length === 0 ? (
        <div className="soft-card rounded-[22px] p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#34465A]">
            {activeTab === 'upcoming'
              ? 'Belum ada jadwal konsultasi mendatang'
              : 'Belum ada riwayat booking sebelumnya'}
          </p>
          <p className="text-sm text-[#647D96]">
            Pilih dokter atau fasilitas kesehatan di wilayah Serang untuk membuat janji temu baru.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className="mt-2 px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Buat Booking Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {(activeTab === 'upcoming' ? upcomingBookings : historyBookings).map(renderBookingCard)}
        </div>
      )}
    </div>
  );
}
