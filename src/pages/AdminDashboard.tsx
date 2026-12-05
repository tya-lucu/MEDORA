import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  FileBarChart,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Stethoscope,
  Trash2,
  Users,
  HeartHandshake,
  X,
  XCircle,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { SERVICE_CATEGORIES, formatDateIndo, formatRupiah } from '../data/serangCatalog';
import {
  AppPage,
  BookingStatus,
  DayOfWeek,
  Doctor,
  DoctorSchedule,
  FacilityType,
  HealthFacility,
  HealthService,
  SerangRegion,
  ServiceCategory,
} from '../types/medora';

interface AdminDashboardProps {
  onNavigate: (page: AppPage) => void;
}

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'doctors'
  | 'services'
  | 'facilities'
  | 'schedules'
  | 'patients'
  | 'reports';

const DAYS_OF_WEEK: DayOfWeek[] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const {
    userProfile,
    facilities,
    services,
    doctors,
    schedules,
    bookings,
    patientsList,
    updateBookingStatus,
    saveDoctor,
    deleteDoctor,
    saveService,
    deleteService,
    saveFacility,
    deleteFacility,
    saveSchedule,
    deleteSchedule,
    syncInitialCatalog,
    logout,
  } = useMedora();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'Semua' | BookingStatus>('Semua');
  const [syncing, setSyncing] = useState(false);

  // Modal states untuk CRUD
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [editingService, setEditingService] = useState<HealthService | null>(null);
  const [editingFacility, setEditingFacility] = useState<HealthFacility | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<DoctorSchedule | null>(null);
  const [scheduleSlotsText, setScheduleSlotsText] = useState('');

  const filteredBookings = useMemo(() => {
    if (bookingStatusFilter === 'Semua') return bookings;
    return bookings.filter((b) => b.status === bookingStatusFilter);
  }, [bookings, bookingStatusFilter]);

  const reportStats = useMemo(() => {
    const byStatus: Record<BookingStatus, number> = {
      'Menunggu Konfirmasi': 0,
      Dikonfirmasi: 0,
      Selesai: 0,
      Dibatalkan: 0,
    };
    let activeRevenue = 0;
    bookings.forEach((b) => {
      byStatus[b.status] = (byStatus[b.status] || 0) + 1;
      if (b.status !== 'Dibatalkan') {
        activeRevenue += b.fee || 0;
      }
    });
    return { byStatus, activeRevenue };
  }, [bookings]);

  if (!userProfile || userProfile.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="soft-card rounded-[22px] p-8 space-y-4">
          <h1 className="text-xl font-bold text-[#34465A]">Akses Terbatas (Khusus Admin)</h1>
          <p className="text-sm text-[#647D96]">
            Halaman ini hanya dapat diakses oleh akun Administrator MEDORA terverifikasi.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-5 py-2.5 rounded-xl bg-[#8FA9C4] text-white text-sm font-semibold cursor-pointer"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const handleSyncCatalog = async () => {
    setSyncing(true);
    try {
      await syncInitialCatalog();
    } finally {
      setSyncing(false);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'Kode Booking',
      'Pasien',
      'Telepon',
      'Dokter',
      'Layanan',
      'Fasilitas',
      'Tanggal',
      'Jam',
      'Biaya',
      'Status',
    ];
    const rows = bookings.map((b) => [
      b.bookingCode,
      `"${b.patientName.replace(/"/g, '""')}"`,
      b.patientPhone,
      `"${b.doctorName.replace(/"/g, '""')}"`,
      `"${b.serviceName.replace(/"/g, '""')}"`,
      `"${b.facilityName.replace(/"/g, '""')}"`,
      b.date,
      b.timeSlot,
      b.fee,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-booking-medora-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openNewDoctor = () => {
    const firstFac = facilities[0];
    setEditingDoctor({
      id: '',
      name: '',
      specialty: 'Konsultasi Umum',
      experienceYears: 5,
      rating: 4.8,
      reviewCount: 0,
      education: '',
      bio: '',
      facilityId: firstFac?.id || '',
      facilityName: firstFac?.name || '',
      address: firstFac?.address || '',
      region: firstFac?.region || 'Kota Serang',
      serviceCategories: ['Konsultasi Umum'],
      consultationFee: 100000,
      isDemoData: true,
    });
  };

  const openNewService = () => {
    setEditingService({
      id: '',
      name: '',
      category: 'Konsultasi Umum',
      description: '',
      price: 100000,
      facilityIds: facilities[0] ? [facilities[0].id] : [],
      iconName: 'Stethoscope',
      isDemoData: true,
    });
  };

  const openNewFacility = () => {
    setEditingFacility({
      id: '',
      name: '',
      type: 'Klinik Umum',
      region: 'Kota Serang',
      district: 'Serang',
      address: '',
      phone: '',
      hours: 'Senin–Sabtu · 08.00–20.00 WIB',
      lat: -6.1214,
      lng: 106.165,
      serviceCategories: ['Konsultasi Umum'],
      isVerified: true,
      isDemoData: false,
    });
  };

  const openNewSchedule = () => {
    const firstDoc = doctors[0];
    setEditingSchedule({
      id: '',
      doctorId: firstDoc?.id || '',
      facilityId: firstDoc?.facilityId || facilities[0]?.id || '',
      dayOfWeek: 'Senin',
      timeSlots: ['09:00', '10:30', '14:00'],
      isActive: true,
      isDemoData: true,
    });
    setScheduleSlotsText('09:00, 10:30, 14:00');
  };

  const sidebarItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'bookings', label: 'Kelola Booking', icon: ClipboardList },
    { id: 'doctors', label: 'Data Dokter', icon: Stethoscope },
    { id: 'services', label: 'Layanan Kesehatan', icon: HeartHandshake },
    { id: 'facilities', label: 'Fasilitas Serang', icon: Building2 },
    { id: 'schedules', label: 'Jadwal Praktik', icon: CalendarClock },
    { id: 'patients', label: 'Data Pasien', icon: Users },
    { id: 'reports', label: 'Laporan Booking', icon: FileBarChart },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SIDEBAR */}
        <aside className="lg:col-span-3 glass-panel rounded-[24px] p-4 space-y-4 lg:sticky lg:top-24">
          <div className="px-2 pt-1">
            <p className="text-xs font-semibold text-[#647D96]">Panel Administrator</p>
            <p className="text-base font-bold text-[#34465A] truncate">{userProfile.name}</p>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-[#34465A] text-white'
                      : 'text-[#647D96] hover:bg-white hover:text-[#34465A]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#AFC4D8]/35 space-y-2">
            <button
              type="button"
              onClick={handleSyncCatalog}
              disabled={syncing}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#AFC4D8]/60 text-xs font-semibold text-[#34465A] hover:bg-[#F4F6F8] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Menyinkronkan...' : 'Sinkronkan Katalog'}
            </button>
            <button
              type="button"
              onClick={() => void logout().then(() => onNavigate('home'))}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar Admin
            </button>
          </div>
        </aside>

        {/* KONTEN UTAMA */}
        <section className="lg:col-span-9 space-y-6">
          {/* RINGKASAN */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Pasien', val: patientsList.length },
                  { label: 'Total Dokter', val: doctors.length },
                  { label: 'Total Faskes', val: facilities.length },
                  { label: 'Total Layanan', val: services.length },
                  { label: 'Total Booking', val: bookings.length },
                ].map((kpi) => (
                  <div key={kpi.label} className="soft-card rounded-[20px] p-5">
                    <p className="text-xs text-[#647D96]">{kpi.label}</p>
                    <p className="text-2xl font-extrabold text-[#34465A] mt-1 tabular-nums">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="soft-card rounded-[22px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#34465A]">Booking Terbaru</h2>
                  <button
                    type="button"
                    onClick={() => setTab('bookings')}
                    className="text-xs font-semibold text-[#647D96] hover:text-[#34465A] cursor-pointer"
                  >
                    Kelola Semua &rarr;
                  </button>
                </div>

                {bookings.length === 0 ? (
                  <p className="text-sm text-[#647D96]">Belum ada data booking masuk.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#E8EDF2] text-[#647D96] text-xs">
                          <th className="py-2.5 pr-3">Kode</th>
                          <th className="py-2.5 pr-3">Pasien</th>
                          <th className="py-2.5 pr-3">Dokter &amp; Faskes</th>
                          <th className="py-2.5 pr-3">Jadwal</th>
                          <th className="py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8EDF2]">
                        {bookings.slice(0, 6).map((b) => (
                          <tr key={b.id}>
                            <td className="py-3 pr-3 font-semibold text-[#34465A] tabular-nums">
                              {b.bookingCode}
                            </td>
                            <td className="py-3 pr-3 text-[#34465A]">{b.patientName}</td>
                            <td className="py-3 pr-3 text-[#647D96]">
                              {b.doctorName} · {b.facilityName}
                            </td>
                            <td className="py-3 pr-3 text-[#647D96] tabular-nums">
                              {b.date} ({b.timeSlot})
                            </td>
                            <td className="py-3 font-semibold text-[#34465A]">{b.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* KELOLA BOOKING */}
          {tab === 'bookings' && (
            <div className="soft-card rounded-[22px] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#34465A]">Kelola Booking Pasien</h2>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      'Semua',
                      'Menunggu Konfirmasi',
                      'Dikonfirmasi',
                      'Selesai',
                      'Dibatalkan',
                    ] as const
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        bookingStatusFilter === st
                          ? 'bg-[#34465A] text-white'
                          : 'bg-[#F4F6F8] text-[#647D96] hover:text-[#34465A]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <p className="text-sm text-[#647D96] py-6 text-center">
                  Tidak ada booking dengan status ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredBookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl bg-[#F4F6F8] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs sm:text-sm">
                        <p className="font-bold text-[#34465A] tabular-nums">
                          {b.bookingCode} · {b.patientName} ({b.patientPhone})
                        </p>
                        <p className="text-[#647D96]">
                          {b.serviceName} bersama <strong>{b.doctorName}</strong> di{' '}
                          {b.facilityName}
                        </p>
                        <p className="text-xs text-[#647D96] tabular-nums">
                          {formatDateIndo(b.date)} · {b.timeSlot} WIB · Status:{' '}
                          <strong className="text-[#34465A]">{b.status}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {b.status === 'Menunggu Konfirmasi' && (
                          <button
                            type="button"
                            onClick={() => void updateBookingStatus(b, 'Dikonfirmasi')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Konfirmasi
                          </button>
                        )}
                        {(b.status === 'Menunggu Konfirmasi' || b.status === 'Dikonfirmasi') && (
                          <>
                            <button
                              type="button"
                              onClick={() => void updateBookingStatus(b, 'Selesai')}
                              className="px-3 py-1.5 rounded-xl bg-[#34465A] text-white text-xs font-semibold cursor-pointer"
                            >
                              Tandai Selesai
                            </button>
                            <button
                              type="button"
                              onClick={() => void updateBookingStatus(b, 'Dibatalkan')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Batalkan
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* KELOLA DATA DOKTER */}
          {tab === 'doctors' && (
            <div className="soft-card rounded-[22px] p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#34465A]">Kelola Data Dokter</h2>
                <button
                  type="button"
                  onClick={openNewDoctor}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Dokter
                </button>
              </div>

              <div className="space-y-3">
                {doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-2xl bg-[#F4F6F8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#34465A]">
                        {doc.name}{' '}
                        <span className="text-xs font-normal text-[#647D96]">
                          ({doc.specialty})
                        </span>
                      </p>
                      <p className="text-xs text-[#647D96] mt-0.5 tabular-nums">
                        {doc.facilityName} · {doc.region} · {formatRupiah(doc.consultationFee)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingDoctor({ ...doc })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#AFC4D8]/60 text-xs font-semibold text-[#34465A] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteDoctor(doc.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* KELOLA LAYANAN */}
          {tab === 'services' && (
            <div className="soft-card rounded-[22px] p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#34465A]">Kelola Layanan Kesehatan</h2>
                <button
                  type="button"
                  onClick={openNewService}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Layanan
                </button>
              </div>
              <div className="space-y-3">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="rounded-2xl bg-[#F4F6F8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#34465A]">{srv.name}</p>
                      <p className="text-xs text-[#647D96] mt-0.5 tabular-nums">
                        {srv.category} · {formatRupiah(srv.price)} · {srv.facilityIds.length} Faskes
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingService({ ...srv })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#AFC4D8]/60 text-xs font-semibold text-[#34465A] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteService(srv.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* KELOLA FASILITAS */}
          {tab === 'facilities' && (
            <div className="soft-card rounded-[22px] p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#34465A]">
                  Kelola Fasilitas Kesehatan Serang
                </h2>
                <button
                  type="button"
                  onClick={openNewFacility}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Fasilitas
                </button>
              </div>
              <div className="space-y-3">
                {facilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="rounded-2xl bg-[#F4F6F8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#34465A]">{fac.name}</p>
                      <p className="text-xs text-[#647D96] mt-0.5">
                        {fac.type} · {fac.region} · Kec. {fac.district}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingFacility({ ...fac })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#AFC4D8]/60 text-xs font-semibold text-[#34465A] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteFacility(fac.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* KELOLA JADWAL */}
          {tab === 'schedules' && (
            <div className="soft-card rounded-[22px] p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#34465A]">Kelola Jadwal Praktik Dokter</h2>
                <button
                  type="button"
                  onClick={openNewSchedule}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Jadwal
                </button>
              </div>
              <div className="space-y-3">
                {schedules.map((sch) => {
                  const doc = doctors.find((d) => d.id === sch.doctorId);
                  return (
                    <div
                      key={sch.id}
                      className="rounded-2xl bg-[#F4F6F8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#34465A]">
                          {doc?.name || sch.doctorId} — {sch.dayOfWeek}
                        </p>
                        <p className="text-xs text-[#647D96] mt-0.5 tabular-nums">
                          Slot: {sch.timeSlots.join(', ')} · {sch.isActive ? 'Aktif' : 'Nonaktif'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSchedule({ ...sch });
                            setScheduleSlotsText(sch.timeSlots.join(', '));
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#AFC4D8]/60 text-xs font-semibold text-[#34465A] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteSchedule(sch.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DATA PASIEN */}
          {tab === 'patients' && (
            <div className="soft-card rounded-[22px] p-6 space-y-5">
              <h2 className="text-xl font-bold text-[#34465A]">Data Pengguna &amp; Pasien</h2>
              {patientsList.length === 0 ? (
                <p className="text-sm text-[#647D96]">Belum ada data pengguna terdaftar.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E8EDF2] text-[#647D96] text-xs">
                        <th className="py-2.5 pr-3">Nama</th>
                        <th className="py-2.5 pr-3">Email</th>
                        <th className="py-2.5 pr-3">Telepon</th>
                        <th className="py-2.5">Peran</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EDF2]">
                      {patientsList.map((p) => (
                        <tr key={p.uid}>
                          <td className="py-3 pr-3 font-semibold text-[#34465A]">{p.name}</td>
                          <td className="py-3 pr-3 text-[#647D96]">{p.email}</td>
                          <td className="py-3 pr-3 text-[#647D96] tabular-nums">
                            {p.phone || '-'}
                          </td>
                          <td className="py-3 text-[#34465A] font-medium">
                            {p.role === 'admin' ? 'Administrator' : 'Pasien'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* LAPORAN BOOKING */}
          {tab === 'reports' && (
            <div className="soft-card rounded-[22px] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#34465A]">Laporan Booking Konsultasi</h2>
                  <p className="text-xs text-[#647D96] mt-0.5">
                    Rekapitulasi status pemesanan dan estimasi nilai layanan aktif.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Unduh Laporan CSV
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(Object.keys(reportStats.byStatus) as BookingStatus[]).map((st) => (
                  <div key={st} className="rounded-2xl bg-[#F4F6F8] p-4">
                    <p className="text-xs text-[#647D96]">{st}</p>
                    <p className="text-2xl font-extrabold text-[#34465A] mt-1 tabular-nums">
                      {reportStats.byStatus[st]}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#F4F6F8] p-5 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#34465A]">
                  Total Estimasi Nilai Konsultasi (Non-Dibatalkan)
                </span>
                <span className="text-xl font-extrabold text-[#34465A] tabular-nums">
                  {formatRupiah(reportStats.activeRevenue)}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* MODAL FORM DOKTER */}
      <AnimatePresence>
        {editingDoctor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#34465A]/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEditingDoctor(null)}
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={async (e) => {
                e.preventDefault();
                const fac = facilities.find((f) => f.id === editingDoctor.facilityId);
                await saveDoctor({
                  ...editingDoctor,
                  facilityName: fac?.name || editingDoctor.facilityName,
                  address: fac?.address || editingDoctor.address,
                  region: fac?.region || editingDoctor.region,
                });
                setEditingDoctor(null);
              }}
              className="soft-card rounded-[24px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#34465A]">
                  {editingDoctor.id ? 'Edit Data Dokter' : 'Tambah Dokter Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="p-1.5 rounded-lg text-[#647D96] hover:bg-[#E8EDF2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Nama Dokter (mis. dr. Budi Santoso, Sp.PD)"
                value={editingDoctor.name}
                onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingDoctor.specialty}
                  onChange={(e) =>
                    setEditingDoctor({
                      ...editingDoctor,
                      specialty: e.target.value,
                      serviceCategories: [e.target.value as ServiceCategory],
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
                >
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  max={60}
                  required
                  placeholder="Pengalaman (tahun)"
                  value={editingDoctor.experienceYears}
                  onChange={(e) =>
                    setEditingDoctor({
                      ...editingDoctor,
                      experienceYears: Number(e.target.value),
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm tabular-nums"
                />
              </div>
              <select
                value={editingDoctor.facilityId}
                onChange={(e) =>
                  setEditingDoctor({ ...editingDoctor, facilityId: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              >
                {facilities.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.region})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                step={5000}
                required
                placeholder="Biaya Konsultasi (Rp)"
                value={editingDoctor.consultationFee}
                onChange={(e) =>
                  setEditingDoctor({
                    ...editingDoctor,
                    consultationFee: Number(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm tabular-nums"
              />
              <input
                type="text"
                placeholder="Pendidikan"
                value={editingDoctor.education}
                onChange={(e) =>
                  setEditingDoctor({ ...editingDoctor, education: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Profil singkat dokter"
                value={editingDoctor.bio}
                onChange={(e) => setEditingDoctor({ ...editingDoctor, bio: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Dokter
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL FORM LAYANAN */}
      <AnimatePresence>
        {editingService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#34465A]/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEditingService(null)}
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveService(editingService);
                setEditingService(null);
              }}
              className="soft-card rounded-[24px] max-w-lg w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#34465A]">
                  {editingService.id ? 'Edit Layanan' : 'Tambah Layanan Baru'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="p-1.5 rounded-lg text-[#647D96] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Nama Layanan"
                value={editingService.name}
                onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingService.category}
                  onChange={(e) =>
                    setEditingService({
                      ...editingService,
                      category: e.target.value as ServiceCategory,
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
                >
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  required
                  placeholder="Tarif (Rp)"
                  value={editingService.price}
                  onChange={(e) =>
                    setEditingService({ ...editingService, price: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm tabular-nums"
                />
              </div>
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Deskripsi layanan (minimal 10 karakter)"
                value={editingService.description}
                onChange={(e) =>
                  setEditingService({ ...editingService, description: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Layanan
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL FORM FASILITAS */}
      <AnimatePresence>
        {editingFacility && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#34465A]/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEditingFacility(null)}
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveFacility(editingFacility);
                setEditingFacility(null);
              }}
              className="soft-card rounded-[24px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#34465A]">
                  {editingFacility.id ? 'Edit Fasilitas' : 'Tambah Fasilitas'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingFacility(null)}
                  className="p-1.5 rounded-lg text-[#647D96] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Nama Fasilitas Kesehatan"
                value={editingFacility.name}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, name: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingFacility.type}
                  onChange={(e) =>
                    setEditingFacility({
                      ...editingFacility,
                      type: e.target.value as FacilityType,
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
                >
                  {(['Rumah Sakit', 'Klinik Umum', 'Klinik Gigi', 'Laboratorium', 'Puskesmas'] as FacilityType[]).map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    )
                  )}
                </select>
                <select
                  value={editingFacility.region}
                  onChange={(e) =>
                    setEditingFacility({
                      ...editingFacility,
                      region: e.target.value as SerangRegion,
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
                >
                  <option value="Kota Serang">Kota Serang</option>
                  <option value="Kabupaten Serang">Kabupaten Serang</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Kecamatan"
                value={editingFacility.district}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, district: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <textarea
                rows={2}
                required
                placeholder="Alamat lengkap"
                value={editingFacility.address}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, address: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Nomor Telepon"
                  value={editingFacility.phone}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, phone: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
                />
                <input
                  type="text"
                  placeholder="Jam Operasional"
                  value={editingFacility.hours}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, hours: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.0001"
                  required
                  placeholder="Latitude (mis. -6.1214)"
                  value={editingFacility.lat}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, lat: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm tabular-nums"
                />
                <input
                  type="number"
                  step="0.0001"
                  required
                  placeholder="Longitude (mis. 106.1650)"
                  value={editingFacility.lng}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, lng: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Fasilitas
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL FORM JADWAL */}
      <AnimatePresence>
        {editingSchedule && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#34465A]/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEditingSchedule(null)}
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={async (e) => {
                e.preventDefault();
                const slots = scheduleSlotsText
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const doc = doctors.find((d) => d.id === editingSchedule.doctorId);
                await saveSchedule({
                  ...editingSchedule,
                  facilityId: doc?.facilityId || editingSchedule.facilityId,
                  timeSlots: slots,
                });
                setEditingSchedule(null);
              }}
              className="soft-card rounded-[24px] max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#34465A]">
                  {editingSchedule.id ? 'Edit Jadwal Praktik' : 'Tambah Jadwal Praktik'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingSchedule(null)}
                  className="p-1.5 rounded-lg text-[#647D96] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <select
                value={editingSchedule.doctorId}
                onChange={(e) =>
                  setEditingSchedule({ ...editingSchedule, doctorId: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.facilityName})
                  </option>
                ))}
              </select>
              <select
                value={editingSchedule.dayOfWeek}
                onChange={(e) =>
                  setEditingSchedule({
                    ...editingSchedule,
                    dayOfWeek: e.target.value as DayOfWeek,
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <div>
                <label className="block text-xs font-semibold text-[#34465A] mb-1">
                  Daftar Jam Praktik (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  required
                  value={scheduleSlotsText}
                  onChange={(e) => setScheduleSlotsText(e.target.value)}
                  placeholder="09:00, 10:30, 14:00"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm tabular-nums"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#34465A]">
                <input
                  type="checkbox"
                  checked={editingSchedule.isActive}
                  onChange={(e) =>
                    setEditingSchedule({ ...editingSchedule, isActive: e.target.checked })
                  }
                />
                Jadwal Aktif
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Jadwal
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
