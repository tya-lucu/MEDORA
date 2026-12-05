import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import {
  formatDateIndo,
  formatRupiah,
  getDayNameIndo,
  getTodayDateString,
  makeSlotLockId,
} from '../data/serangCatalog';
import { AppPage, BookingRecord } from '../types/medora';

interface BookingPageProps {
  preselectedFacilityId?: string | null;
  preselectedServiceId?: string | null;
  preselectedDoctorId?: string | null;
  onNavigate: (page: AppPage) => void;
}

export function BookingPage({
  preselectedFacilityId,
  preselectedServiceId,
  preselectedDoctorId,
  onNavigate,
}: BookingPageProps) {
  const {
    facilities,
    services,
    doctors,
    schedules,
    slotLocks,
    userProfile,
    firebaseUser,
    createBooking,
  } = useMedora();

  const [facilityId, setFacilityId] = useState<string>(
    preselectedFacilityId || facilities[0]?.id || ''
  );
  const [serviceId, setServiceId] = useState<string>(
    preselectedServiceId || services[0]?.id || ''
  );
  const [doctorId, setDoctorId] = useState<string>(
    preselectedDoctorId || doctors[0]?.id || ''
  );
  const [date, setDate] = useState<string>(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState<string>('');

  const [patientName, setPatientName] = useState<string>(userProfile?.name || '');
  const [patientPhone, setPatientPhone] = useState<string>(userProfile?.phone || '');
  const [patientEmail, setPatientEmail] = useState<string>(userProfile?.email || '');
  const [notes, setNotes] = useState<string>('');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (preselectedDoctorId) {
      const doc = doctors.find((d) => d.id === preselectedDoctorId);
      if (doc) {
        setDoctorId(doc.id);
        setFacilityId(doc.facilityId);
        const matchingSrv = services.find((s) =>
          doc.serviceCategories.includes(s.category)
        );
        if (matchingSrv) setServiceId(matchingSrv.id);
      }
    }
  }, [preselectedDoctorId, doctors, services]);

  useEffect(() => {
    if (preselectedServiceId) {
      const srv = services.find((s) => s.id === preselectedServiceId);
      if (srv) {
        setServiceId(srv.id);
        if (srv.facilityIds.length > 0) {
          const matchingDoc = doctors.find((d) =>
            d.serviceCategories.includes(srv.category)
          );
          if (matchingDoc) {
            setDoctorId(matchingDoc.id);
            setFacilityId(matchingDoc.facilityId);
          } else {
            setFacilityId(srv.facilityIds[0]);
          }
        }
      }
    }
  }, [preselectedServiceId, services, doctors]);

  useEffect(() => {
    if (preselectedFacilityId) {
      setFacilityId(preselectedFacilityId);
      const docAtFac = doctors.find((d) => d.facilityId === preselectedFacilityId);
      if (docAtFac) {
        setDoctorId(docAtFac.id);
      }
    }
  }, [preselectedFacilityId, doctors]);

  useEffect(() => {
    if (userProfile) {
      if (!patientName) setPatientName(userProfile.name || '');
      if (!patientPhone) setPatientPhone(userProfile.phone || '');
      if (!patientEmail) setPatientEmail(userProfile.email || '');
    }
  }, [userProfile, patientName, patientPhone, patientEmail]);

  const selectedFacility = useMemo(
    () => facilities.find((f) => f.id === facilityId) || facilities[0],
    [facilities, facilityId]
  );

  const availableServices = useMemo(() => {
    if (!selectedFacility) return services;
    const filtered = services.filter(
      (s) =>
        s.facilityIds.includes(selectedFacility.id) ||
        selectedFacility.serviceCategories.includes(s.category)
    );
    return filtered.length > 0 ? filtered : services;
  }, [services, selectedFacility]);

  const selectedService = useMemo(
    () => availableServices.find((s) => s.id === serviceId) || availableServices[0],
    [availableServices, serviceId]
  );

  const availableDoctors = useMemo(() => {
    const byFac = doctors.filter((d) => d.facilityId === selectedFacility?.id);
    if (byFac.length > 0) return byFac;
    if (selectedService) {
      const byService = doctors.filter((d) =>
        d.serviceCategories.includes(selectedService.category)
      );
      if (byService.length > 0) return byService;
    }
    return doctors;
  }, [doctors, selectedFacility, selectedService]);

  const selectedDoctor = useMemo(
    () => availableDoctors.find((d) => d.id === doctorId) || availableDoctors[0],
    [availableDoctors, doctorId]
  );

  const dayOfWeek = useMemo(() => getDayNameIndo(date), [date]);

  const doctorScheduleForDay = useMemo(() => {
    if (!selectedDoctor) return null;
    const exactDay = schedules.find(
      (s) => s.doctorId === selectedDoctor.id && s.dayOfWeek === dayOfWeek && s.isActive
    );
    if (exactDay) return exactDay;
    return null;
  }, [schedules, selectedDoctor, dayOfWeek]);

  const doctorActiveDays = useMemo(() => {
    if (!selectedDoctor) return [];
    return schedules
      .filter((s) => s.doctorId === selectedDoctor.id && s.isActive && s.timeSlots.length > 0)
      .map((s) => s.dayOfWeek);
  }, [schedules, selectedDoctor]);

  const lockedSlotsSet = useMemo(() => {
    const set = new Set<string>();
    if (!selectedDoctor || !date) return set;
    slotLocks.forEach((lock) => {
      if (lock.doctorId === selectedDoctor.id && lock.date === date) {
        set.add(lock.timeSlot);
      }
      if (lock.id === makeSlotLockId(selectedDoctor.id, date, lock.timeSlot)) {
        set.add(lock.timeSlot);
      }
    });
    return set;
  }, [slotLocks, selectedDoctor, date]);

  useEffect(() => {
    if (!doctorScheduleForDay || doctorScheduleForDay.timeSlots.length === 0) {
      setTimeSlot('');
      return;
    }
    if (timeSlot && lockedSlotsSet.has(timeSlot)) {
      setTimeSlot('');
    } else if (!timeSlot || !doctorScheduleForDay.timeSlots.includes(timeSlot)) {
      const firstOpen = doctorScheduleForDay.timeSlots.find(
        (slot) => !lockedSlotsSet.has(slot)
      );
      setTimeSlot(firstOpen || '');
    }
  }, [doctorScheduleForDay, lockedSlotsSet, timeSlot]);

  const estimatedFee = selectedDoctor?.consultationFee || selectedService?.price || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!firebaseUser) {
      setFormError(
        'Silakan masuk atau daftar akun pasien terlebih dahulu agar booking tersimpan pada riwayat Anda.'
      );
      return;
    }
    if (!selectedFacility || !selectedService || !selectedDoctor) {
      setFormError('Pilih fasilitas, layanan, dan dokter terlebih dahulu.');
      return;
    }
    if (!date) {
      setFormError('Pilih tanggal konsultasi.');
      return;
    }
    if (!timeSlot) {
      setFormError('Pilih jam praktik yang masih tersedia.');
      return;
    }
    if (lockedSlotsSet.has(timeSlot)) {
      setFormError('Jam praktik ini sudah dipesan pasien lain. Silakan pilih jam lain.');
      return;
    }
    if (patientName.trim().length < 2) {
      setFormError('Masukkan nama lengkap pasien minimal 2 karakter.');
      return;
    }
    const digitsOnly = patientPhone.replace(/\D/g, '');
    if (digitsOnly.length < 8 || digitsOnly.length > 16) {
      setFormError('Masukkan nomor telepon yang valid (minimal 8 digit).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail.trim())) {
      setFormError('Masukkan alamat email yang valid.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createBooking({
        facility: selectedFacility,
        service: selectedService,
        doctor: selectedDoctor,
        date,
        timeSlot,
        patientName,
        patientPhone,
        patientEmail,
        notes,
      });
      setConfirmedBooking(created);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan booking. Silakan coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-card rounded-[24px] p-7 sm:p-9 space-y-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700">Booking Berhasil Dicatat</p>
              <h1 className="text-2xl font-extrabold text-[#34465A]">
                Konfirmasi Janji Temu
              </h1>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F4F6F8] p-5 space-y-3 border border-[#AFC4D8]/35">
            <div className="flex items-center justify-between border-b border-[#AFC4D8]/30 pb-3">
              <span className="text-xs text-[#647D96]">Nomor Booking</span>
              <span className="text-base font-extrabold text-[#34465A] tabular-nums">
                {confirmedBooking.bookingCode}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-[#647D96]">Dokter</p>
                <p className="font-semibold text-[#34465A]">{confirmedBooking.doctorName}</p>
              </div>
              <div>
                <p className="text-xs text-[#647D96]">Layanan</p>
                <p className="font-semibold text-[#34465A]">{confirmedBooking.serviceName}</p>
              </div>
              <div>
                <p className="text-xs text-[#647D96]">Lokasi Fasilitas</p>
                <p className="font-semibold text-[#34465A]">{confirmedBooking.facilityName}</p>
                <p className="text-xs text-[#647D96] mt-0.5">{confirmedBooking.facilityAddress}</p>
              </div>
              <div>
                <p className="text-xs text-[#647D96]">Tanggal &amp; Jam Konsultasi</p>
                <p className="font-semibold text-[#34465A] tabular-nums">
                  {formatDateIndo(confirmedBooking.date)}
                </p>
                <p className="text-xs font-bold text-[#34465A] tabular-nums">
                  Pukul {confirmedBooking.timeSlot} WIB
                </p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#AFC4D8]/30 flex items-center justify-between">
              <span className="text-xs text-[#647D96]">Status Booking</span>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-lg">
                {confirmedBooking.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('patient-dashboard')}
              className="flex-1 px-5 py-3 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Lihat di Dasbor Pasien
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                setTimeSlot('');
                setNotes('');
              }}
              className="px-5 py-3 rounded-xl border border-[#AFC4D8]/60 text-[#34465A] hover:bg-[#F4F6F8] text-sm font-semibold transition-colors cursor-pointer"
            >
              Booking Lagi
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#34465A]">
          Booking Konsultasi Online
        </h1>
        <p className="text-sm sm:text-base text-[#647D96] mt-2 leading-relaxed">
          Pilih fasilitas kesehatan di Serang, layanan medis, dokter, tanggal, serta jam praktik
          yang masih tersedia. Slot yang sudah dipesan terkunci otomatis.
        </p>
      </div>

      {!firebaseUser && (
        <div className="glass-panel rounded-[20px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#8FA9C4]">
          <div className="flex items-start gap-3">
            <UserCheck className="w-5 h-5 text-[#34465A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#34465A]">
                Masuk Diperlukan untuk Menyimpan Booking
              </p>
              <p className="text-xs text-[#647D96] mt-0.5">
                Anda dapat mengisi pilihan jadwal sekarang, lalu masuk sebagai pasien untuk
                mengirim dan menyimpan nomor booking.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="px-4 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Masuk / Daftar Pasien
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Kolom Kiri: Langkah Pemilihan & Data Pasien */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1-3: Fasilitas, Layanan, Dokter */}
          <div className="soft-card rounded-[22px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#34465A]">
              1. Fasilitas, Layanan &amp; Dokter
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Pilih Fasilitas Kesehatan di Serang
              </label>
              <select
                value={selectedFacility?.id || ''}
                onChange={(e) => {
                  const newFacId = e.target.value;
                  setFacilityId(newFacId);
                  const matchingDoc = doctors.find((d) => d.facilityId === newFacId);
                  if (matchingDoc) setDoctorId(matchingDoc.id);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
              >
                {facilities.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.name} — {fac.type} ({fac.region})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Pilih Layanan Kesehatan
              </label>
              <select
                value={selectedService?.id || ''}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
              >
                {availableServices.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} ({formatRupiah(srv.price)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Pilih Dokter
              </label>
              <select
                value={selectedDoctor?.id || ''}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
              >
                {availableDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} — {doc.specialty} ({formatRupiah(doc.consultationFee)})
                  </option>
                ))}
              </select>
              {selectedDoctor && selectedDoctor.facilityId !== selectedFacility?.id && (
                <p className="text-xs text-[#647D96] mt-1.5">
                  Catatan: Dokter ini terdaftar di {selectedDoctor.facilityName}, namun Anda tetap
                  dapat melanjutkan atau mengganti fasilitas di atas.
                </p>
              )}
            </div>
          </div>

          {/* 4-5: Tanggal & Jam Praktik */}
          <div className="soft-card rounded-[22px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#34465A]">
              2. Tanggal &amp; Jam Praktik Tersedia
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Pilih Tanggal Konsultasi
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  min={getTodayDateString()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                />
              </div>
              <p className="text-xs text-[#647D96] mt-1.5">
                Hari dipilih: <strong className="text-[#34465A]">{dayOfWeek}</strong> · Hari praktik
                dokter: {doctorActiveDays.join(', ') || 'Belum tersedia'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-2">
                Pilih Jam Praktik ({dayOfWeek})
              </label>
              {!doctorScheduleForDay || doctorScheduleForDay.timeSlots.length === 0 ? (
                <div className="rounded-xl bg-[#F4F6F8] p-4 text-xs text-[#647D96]">
                  Tidak ada jadwal praktik aktif pada hari <strong>{dayOfWeek}</strong> untuk dokter
                  ini. Silakan pilih tanggal lain ({doctorActiveDays.join(', ')}).
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {doctorScheduleForDay.timeSlots.map((slot) => {
                    const isBooked = lockedSlotsSet.has(slot);
                    const isSelected = timeSlot === slot && !isBooked;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setTimeSlot(slot)}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors tabular-nums ${
                          isBooked
                            ? 'bg-[#E8EDF2] text-[#647D96]/70 cursor-not-allowed line-through'
                            : isSelected
                            ? 'bg-[#34465A] text-white cursor-pointer'
                            : 'bg-[#F4F6F8] text-[#34465A] hover:bg-[#E8EDF2] border border-[#AFC4D8]/45 cursor-pointer'
                        }`}
                      >
                        {isBooked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{isBooked ? `${slot} Penuh` : `${slot} WIB`}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 6-9: Data Pasien & Keluhan */}
          <div className="soft-card rounded-[22px] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#34465A]">3. Data Pasien &amp; Keluhan</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                  Nama Lengkap Pasien
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Contoh: Siti Rahma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Alamat Email
              </label>
              <input
                type="email"
                required
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#34465A]">
                  Keluhan atau Catatan Tambahan (Opsional)
                </label>
                <span className="text-[11px] text-[#647D96] tabular-nums">
                  {notes.length}/600
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={600}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tuliskan keluhan singkat, riwayat alergi, atau catatan untuk dokter..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#AFC4D8]/50 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
              />
            </div>
          </div>
        </div>

        {/* Kolom Kanan: 10. Ringkasan Booking */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="glass-card rounded-[24px] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#34465A]">Ringkasan Booking</h2>

            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8FA9C4] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#647D96]">Fasilitas Kesehatan</p>
                  <p className="font-semibold text-[#34465A]">
                    {selectedFacility?.name || '-'}
                  </p>
                  <p className="text-xs text-[#647D96] mt-0.5">{selectedFacility?.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Stethoscope className="w-4 h-4 text-[#8FA9C4] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#647D96]">Layanan &amp; Dokter</p>
                  <p className="font-semibold text-[#34465A]">{selectedService?.name || '-'}</p>
                  <p className="text-xs text-[#647D96] mt-0.5">
                    {selectedDoctor ? `${selectedDoctor.name} · ${selectedDoctor.specialty}` : '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#8FA9C4] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#647D96]">Jadwal Konsultasi</p>
                  <p className="font-semibold text-[#34465A] tabular-nums">
                    {formatDateIndo(date)}
                  </p>
                  <p className="text-xs text-[#647D96] tabular-nums">
                    {timeSlot ? `Pukul ${timeSlot} WIB` : 'Belum memilih jam praktik'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#AFC4D8]/35 flex items-center justify-between">
              <span className="text-xs text-[#647D96]">Estimasi Biaya Konsultasi</span>
              <span className="text-xl font-extrabold text-[#34465A] tabular-nums">
                {formatRupiah(estimatedFee)}
              </span>
            </div>

            {formError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {submitting ? 'Memproses Booking...' : 'Konfirmasi & Kirim Booking'}
            </motion.button>

            <p className="text-[11px] text-[#647D96] text-center leading-relaxed">
              Status awal booking adalah <strong>Menunggu Konfirmasi</strong>. Pembayaran atau
              verifikasi administrasi dilakukan di fasilitas kesehatan tujuan.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
