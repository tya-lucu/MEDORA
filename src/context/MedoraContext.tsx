import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  INITIAL_DEMO_DOCTORS,
  INITIAL_DEMO_REVIEWS,
  INITIAL_DEMO_SCHEDULES,
  INITIAL_SERVICES,
  VERIFIED_SERANG_FACILITIES,
  makeSlotLockId,
  stripDemoLabels,
} from '../data/serangCatalog';
import {
  BookingRecord,
  BookingStatus,
  Doctor,
  DoctorSchedule,
  HealthFacility,
  HealthService,
  PatientReview,
  SlotLock,
  ToastMessage,
  UserProfile,
} from '../types/medora';

interface CreateBookingInput {
  facility: HealthFacility;
  service: HealthService;
  doctor: Doctor;
  date: string;
  timeSlot: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  notes?: string;
}

interface MedoraContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  userProfile: UserProfile | null;
  catalogLoading: boolean;
  bookingsLoading: boolean;
  facilities: HealthFacility[];
  services: HealthService[];
  doctors: Doctor[];
  schedules: DoctorSchedule[];
  reviews: PatientReview[];
  bookings: BookingRecord[];
  slotLocks: SlotLock[];
  patientsList: UserProfile[];
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  loginWithGoogle: () => Promise<UserProfile>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string,
    phone: string
  ) => Promise<UserProfile>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updatePatientProfile: (data: {
    name: string;
    phone: string;
    address: string;
  }) => Promise<void>;
  createBooking: (input: CreateBookingInput) => Promise<BookingRecord>;
  cancelBooking: (booking: BookingRecord) => Promise<void>;
  updateBookingStatus: (booking: BookingRecord, status: BookingStatus) => Promise<void>;
  saveFacility: (facility: HealthFacility) => Promise<void>;
  deleteFacility: (facilityId: string) => Promise<void>;
  saveService: (service: HealthService) => Promise<void>;
  deleteService: (serviceId: string) => Promise<void>;
  saveDoctor: (doctor: Doctor) => Promise<void>;
  deleteDoctor: (doctorId: string) => Promise<void>;
  saveSchedule: (schedule: DoctorSchedule) => Promise<void>;
  deleteSchedule: (scheduleId: string) => Promise<void>;
  syncInitialCatalog: () => Promise<void>;
  refreshPublicCatalog: () => Promise<void>;
}

const MedoraContext = createContext<MedoraContextValue | null>(null);

export function useMedora(): MedoraContextValue {
  const ctx = useContext(MedoraContext);
  if (!ctx) {
    throw new Error('useMedora harus digunakan di dalam MedoraProvider');
  }
  return ctx;
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak sesuai. Silakan periksa kembali.';
    case 'auth/email-already-in-use':
      return 'Alamat email ini sudah terdaftar. Silakan masuk dengan akun Anda.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/popup-closed-by-user':
      return 'Jendela masuk Google ditutup sebelum proses selesai.';
    case 'auth/operation-not-allowed':
      return 'Login Email/Kata Sandi belum diaktifkan pada Firebase Console (Authentication -> Sign-in method). Anda dapat langsung menggunakan tombol Masuk dengan Google.';
    default:
      return err instanceof Error ? err.message : 'Terjadi kesalahan autentikasi.';
  }
}

export function MedoraProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [catalogLoading, setCatalogLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [facilities, setFacilities] = useState<HealthFacility[]>(VERIFIED_SERANG_FACILITIES);
  const [services, setServices] = useState<HealthService[]>(INITIAL_SERVICES);
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DEMO_DOCTORS);
  const [schedules, setSchedules] = useState<DoctorSchedule[]>(INITIAL_DEMO_SCHEDULES);
  const [reviews, setReviews] = useState<PatientReview[]>(INITIAL_DEMO_REVIEWS);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [slotLocks, setSlotLocks] = useState<SlotLock[]>([]);
  const [patientsList, setPatientsList] = useState<UserProfile[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const inFlightUserSyncRef = useRef<Map<string, Promise<UserProfile>>>(new Map());
  const pendingRegistrationMetaRef = useRef<{ name?: string; phone?: string } | null>(null);
  const inFlightSeedRef = useRef<Promise<void> | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4800);
    },
    [dismissToast]
  );

  const refreshPublicCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [facSnap, srvSnap, docSnap, schSnap, revSnap] = await Promise.all([
        getDocs(query(collection(db, 'facilities'), limit(100))),
        getDocs(query(collection(db, 'services'), limit(100))),
        getDocs(query(collection(db, 'doctors'), limit(100))),
        getDocs(query(collection(db, 'schedules'), limit(200))),
        getDocs(query(collection(db, 'reviews'), limit(50))),
      ]);

      if (!facSnap.empty) {
        setFacilities(
          facSnap.docs.map((d) => ({ ...(d.data() as HealthFacility), id: d.id }))
        );
      } else {
        setFacilities(VERIFIED_SERANG_FACILITIES);
      }

      if (!srvSnap.empty) {
        setServices(
          srvSnap.docs.map((d) => ({ ...(d.data() as HealthService), id: d.id }))
        );
      } else {
        setServices(INITIAL_SERVICES);
      }

      if (!docSnap.empty) {
        setDoctors(
          docSnap.docs.map((d) => {
            const raw = d.data() as Doctor;
            return {
              ...raw,
              id: d.id,
              education: stripDemoLabels(raw.education),
            };
          })
        );
      } else {
        setDoctors(INITIAL_DEMO_DOCTORS);
      }

      if (!schSnap.empty) {
        setSchedules(
          schSnap.docs.map((d) => ({ ...(d.data() as DoctorSchedule), id: d.id }))
        );
      } else {
        setSchedules(INITIAL_DEMO_SCHEDULES);
      }

      if (!revSnap.empty) {
        setReviews(
          revSnap.docs.map((d) => {
            const raw = d.data() as PatientReview;
            return {
              ...raw,
              id: d.id,
              patientRole: stripDemoLabels(raw.patientRole),
            };
          })
        );
      } else {
        setReviews(INITIAL_DEMO_REVIEWS);
      }
    } catch (error) {
      console.warn('Menggunakan katalog lokal terverifikasi sementara:', error);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const syncInitialCatalog = useCallback(async () => {
    if (inFlightSeedRef.current) {
      return inFlightSeedRef.current;
    }

    const run = (async () => {
      try {
        const [facSnap, srvSnap, docSnap, schSnap, revSnap] = await Promise.all([
          getDocs(query(collection(db, 'facilities'), limit(100))),
          getDocs(query(collection(db, 'services'), limit(100))),
          getDocs(query(collection(db, 'doctors'), limit(100))),
          getDocs(query(collection(db, 'schedules'), limit(200))),
          getDocs(query(collection(db, 'reviews'), limit(50))),
        ]);

        const existingFacIds = new Set(facSnap.docs.map((d) => d.id));
        const existingSrvIds = new Set(srvSnap.docs.map((d) => d.id));
        const existingSchIds = new Set(schSnap.docs.map((d) => d.id));
        const existingRevIds = new Set(revSnap.docs.map((d) => d.id));

        const batch = writeBatch(db);
        let writeCount = 0;

        VERIFIED_SERANG_FACILITIES.forEach((f) => {
          const ref = doc(db, 'facilities', f.id);
          if (!existingFacIds.has(f.id)) {
            batch.set(ref, {
              ...f,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            writeCount++;
          }
        });
        INITIAL_SERVICES.forEach((s) => {
          const ref = doc(db, 'services', s.id);
          if (!existingSrvIds.has(s.id)) {
            batch.set(ref, {
              ...s,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            writeCount++;
          }
        });
        const existingDoctorsMap = new Map(
          docSnap.docs.map((d) => [d.id, d.data() as Doctor])
        );
        INITIAL_DEMO_DOCTORS.forEach((d) => {
          const ref = doc(db, 'doctors', d.id);
          const existingDoc = existingDoctorsMap.get(d.id);
          if (!existingDoc) {
            batch.set(ref, {
              ...d,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            writeCount++;
          } else if (
            existingDoc.education &&
            existingDoc.education !== stripDemoLabels(existingDoc.education)
          ) {
            batch.update(ref, {
              education: stripDemoLabels(existingDoc.education),
              updatedAt: serverTimestamp(),
            });
            writeCount++;
          }
        });
        INITIAL_DEMO_SCHEDULES.forEach((sc) => {
          const ref = doc(db, 'schedules', sc.id);
          if (!existingSchIds.has(sc.id)) {
            batch.set(ref, {
              ...sc,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            writeCount++;
          }
        });
        INITIAL_DEMO_REVIEWS.forEach((rv) => {
          const ref = doc(db, 'reviews', rv.id);
          if (!existingRevIds.has(rv.id)) {
            batch.set(ref, {
              ...rv,
              createdAt: serverTimestamp(),
            });
            writeCount++;
          }
        });

        if (writeCount > 0) {
          await batch.commit();
        }
        await setDoc(doc(db, 'meta', 'seedState'), {
          seeded: true,
          seededAt: serverTimestamp(),
        });
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'facilities/services/doctors');
      } finally {
        inFlightSeedRef.current = null;
      }
    })();

    inFlightSeedRef.current = run;
    return run;
  }, [refreshPublicCatalog]);

  const ensureUserDocument = useCallback(
    async (user: User, fallbackName?: string, fallbackPhone?: string): Promise<UserProfile> => {
      const existingPromise = inFlightUserSyncRef.current.get(user.uid);
      if (existingPromise) {
        return existingPromise;
      }

      const task = (async (): Promise<UserProfile> => {
        const pendingMeta = pendingRegistrationMetaRef.current;
        const resolvedFallbackName = fallbackName || pendingMeta?.name;
        const resolvedFallbackPhone = fallbackPhone || pendingMeta?.phone;
        if (pendingMeta) {
          pendingRegistrationMetaRef.current = null;
        }

        const userRef = doc(db, 'users', user.uid);
        let existingSnap;
        try {
          existingSnap = await getDoc(userRef);
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        }

        const isBootAdmin =
          user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

        let adminDocExists = false;
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          adminDocExists = adminSnap.exists();
        } catch {
          adminDocExists = false;
        }

        if (existingSnap && existingSnap.exists()) {
          const data = existingSnap.data() as UserProfile;
          const resolvedRole = isBootAdmin || adminDocExists ? 'admin' : data.role;
          const profile: UserProfile = {
            ...data,
            uid: user.uid,
            role: resolvedRole,
          };
          if (isBootAdmin && !adminDocExists) {
            try {
              await setDoc(doc(db, 'admins', user.uid), {
                uid: user.uid,
                email: (user.email || BOOTSTRAPPED_ADMIN_EMAIL).slice(0, 150),
                name: profile.name.slice(0, 100),
                createdAt: serverTimestamp(),
              });
            } catch {
              // Abaikan bila gagal membuat penanda admin
            }
          }
          return profile;
        }

        const assignedRole = isBootAdmin || adminDocExists ? 'admin' : 'patient';
        const rawName =
          resolvedFallbackName ||
          user.displayName ||
          user.email?.split('@')[0] ||
          'Pengguna MEDORA';
        const safeName = rawName.trim().length >= 2 ? rawName.trim().slice(0, 100) : 'Pengguna MEDORA';

        const newProfile: UserProfile = {
          uid: user.uid,
          name: safeName,
          email: (user.email || '').slice(0, 150),
          phone: (resolvedFallbackPhone || '').slice(0, 30),
          address: '',
          role: assignedRole,
        };

        try {
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}`);
        }

        if (isBootAdmin && !adminDocExists) {
          try {
            await setDoc(doc(db, 'admins', user.uid), {
              uid: user.uid,
              email: newProfile.email,
              name: newProfile.name,
              createdAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, `admins/${user.uid}`);
          }
        }

        return newProfile;
      })();

      inFlightUserSyncRef.current.set(user.uid, task);
      try {
        return await task;
      } finally {
        inFlightUserSyncRef.current.delete(user.uid);
      }
    },
    []
  );

  // Memuat katalog publik saat aplikasi dimulai
  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  // Memantau slotLocks aktif secara live untuk mencegah pemesanan ganda
  useEffect(() => {
    const qLocks = query(
      collection(db, 'slotLocks'),
      where('status', '==', 'locked'),
      limit(200)
    );
    const unsubscribe = onSnapshot(
      qLocks,
      (snapshot) => {
        setSlotLocks(
          snapshot.docs.map((d) => ({
            ...(d.data() as Omit<SlotLock, 'id'>),
            id: d.id,
          }))
        );
      },
      (error) => {
        console.warn('Slot lock listener notice:', error.message);
      }
    );
    return unsubscribe;
  }, []);

  // Memantau status autentikasi
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const profile = await ensureUserDocument(user);
          setUserProfile(profile);
          if (profile.role === 'admin') {
            try {
              const seedSnap = await getDoc(doc(db, 'meta', 'seedState'));
              if (!seedSnap.exists()) {
                await syncInitialCatalog();
              }
            } catch {
              // Abaikan jika gagal cek seedState
            }
          }
        } catch (err) {
          console.error('Gagal memuat profil pengguna:', err);
        }
      } else {
        setUserProfile(null);
        setBookings([]);
        setPatientsList([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [ensureUserDocument, syncInitialCatalog]);

  // Listener booking & daftar pasien sesuai peran (Pasien vs Admin)
  useEffect(() => {
    if (!authReady || !firebaseUser || !userProfile) {
      setBookings([]);
      setPatientsList([]);
      return;
    }

    setBookingsLoading(true);
    const isAdmin = userProfile.role === 'admin';
    const bookingQuery = isAdmin
      ? query(collection(db, 'bookings'), limit(150))
      : query(
          collection(db, 'bookings'),
          where('patientId', '==', firebaseUser.uid),
          limit(60)
        );

    const unsubscribeBookings = onSnapshot(
      bookingQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<BookingRecord, 'id'>),
          id: d.id,
        }));
        list.sort((a, b) => (b.date + b.timeSlot).localeCompare(a.date + a.timeSlot));
        setBookings(list);
        setBookingsLoading(false);
      },
      (error) => {
        setBookingsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      }
    );

    let unsubscribeUsers: (() => void) | undefined;
    if (isAdmin) {
      const usersQuery = query(collection(db, 'users'), limit(100));
      unsubscribeUsers = onSnapshot(
        usersQuery,
        (snapshot) => {
          setPatientsList(
            snapshot.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id }))
          );
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'users');
        }
      );
    }

    return () => {
      unsubscribeBookings();
      if (unsubscribeUsers) unsubscribeUsers();
    };
  }, [authReady, firebaseUser, userProfile]);

  const loginWithGoogle = async (): Promise<UserProfile> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const profile = await ensureUserDocument(res.user);
      setUserProfile(profile);
      addToast('success', 'Berhasil Masuk', `Selamat datang kembali, ${profile.name}.`);
      return profile;
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      addToast('error', 'Gagal Masuk dengan Google', msg);
      throw new Error(msg);
    }
  };

  const loginWithEmail = async (email: string, password: string): Promise<UserProfile> => {
    try {
      const res = await signInWithEmailAndPassword(auth, email.trim(), password);
      const profile = await ensureUserDocument(res.user);
      setUserProfile(profile);
      addToast('success', 'Berhasil Masuk', `Selamat datang, ${profile.name}.`);
      return profile;
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      addToast('error', 'Login Gagal', msg);
      throw new Error(msg);
    }
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string,
    phone: string
  ): Promise<UserProfile> => {
    try {
      pendingRegistrationMetaRef.current = { name: name.trim(), phone: phone.trim() };
      const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(res.user, { displayName: name.trim() });
      const profile = await ensureUserDocument(res.user, name.trim(), phone.trim());
      setUserProfile(profile);
      addToast('success', 'Registrasi Berhasil', 'Akun pasien MEDORA Anda telah siap digunakan.');
      return profile;
    } catch (err) {
      pendingRegistrationMetaRef.current = null;
      const msg = mapFirebaseAuthError(err);
      addToast('error', 'Registrasi Gagal', msg);
      throw new Error(msg);
    }
  };

  const resetPassword = async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      addToast(
        'success',
        'Tautan Reset Terkirim',
        'Silakan periksa kotak masuk email Anda untuk mengatur ulang kata sandi.'
      );
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      addToast('error', 'Gagal Mengirim Reset Kata Sandi', msg);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
    addToast('info', 'Anda Telah Keluar', 'Sesi akun MEDORA Anda telah ditutup dengan aman.');
  };

  const updatePatientProfile = async (data: {
    name: string;
    phone: string;
    address: string;
  }) => {
    if (!firebaseUser || !userProfile) throw new Error('Anda belum masuk.');
    const userRef = doc(db, 'users', firebaseUser.uid);
    const cleanName = data.name.trim().slice(0, 100);
    const cleanPhone = data.phone.trim().slice(0, 30);
    const cleanAddress = data.address.trim().slice(0, 300);

    try {
      await updateDoc(userRef, {
        name: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
        updatedAt: serverTimestamp(),
      });
      setUserProfile((prev) =>
        prev ? { ...prev, name: cleanName, phone: cleanPhone, address: cleanAddress } : prev
      );
      addToast('success', 'Profil Diperbarui', 'Data profil pasien berhasil disimpan.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const createBooking = async (input: CreateBookingInput): Promise<BookingRecord> => {
    if (!firebaseUser) {
      throw new Error('Silakan masuk terlebih dahulu untuk menyelesaikan booking.');
    }

    const bookingId = `bk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const lockId = makeSlotLockId(input.doctor.id, input.date, input.timeSlot);
    const bookingCode = `MDR-${input.date.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const bookingRef = doc(db, 'bookings', bookingId);
    const lockRef = doc(db, 'slotLocks', lockId);

    const payload: Omit<BookingRecord, 'id' | 'createdAt' | 'updatedAt'> = {
      bookingCode,
      patientId: firebaseUser.uid,
      patientName: input.patientName.trim().slice(0, 100),
      patientPhone: input.patientPhone.trim().slice(0, 30),
      patientEmail: input.patientEmail.trim().slice(0, 150),
      facilityId: input.facility.id,
      facilityName: input.facility.name.slice(0, 150),
      facilityAddress: input.facility.address.slice(0, 350),
      serviceId: input.service.id,
      serviceName: input.service.name.slice(0, 120),
      doctorId: input.doctor.id,
      doctorName: input.doctor.name.slice(0, 120),
      date: input.date,
      timeSlot: input.timeSlot,
      lockId,
      notes: (input.notes || '').trim().slice(0, 600),
      fee: input.doctor.consultationFee || input.service.price,
      status: 'Menunggu Konfirmasi',
    };

    try {
      await runTransaction(db, async (tx) => {
        const existingLock = await tx.get(lockRef);
        if (existingLock.exists()) {
          throw new Error(
            'Slot jadwal ini baru saja dipesan oleh pasien lain. Silakan pilih jam praktik lain yang tersedia.'
          );
        }

        tx.set(bookingRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        tx.set(lockRef, {
          doctorId: input.doctor.id,
          date: input.date,
          timeSlot: input.timeSlot,
          bookingId,
          lockedBy: firebaseUser.uid,
          status: 'locked',
          createdAt: serverTimestamp(),
        });
      });

      addToast(
        'success',
        'Booking Konsultasi Berhasil',
        `Nomor Booking ${bookingCode} telah tercatat dengan status Menunggu Konfirmasi.`
      );
      return { ...payload, id: bookingId };
    } catch (error) {
      if (error instanceof Error && error.message.includes('Slot jadwal ini')) {
        addToast('error', 'Jadwal Tidak Tersedia', error.message);
        throw error;
      }
      handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
    }
  };

  const cancelBooking = async (booking: BookingRecord) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', booking.id), {
      status: 'Dibatalkan',
      updatedAt: serverTimestamp(),
    });
    if (booking.lockId) {
      batch.delete(doc(db, 'slotLocks', booking.lockId));
    }
    try {
      await batch.commit();
      addToast(
        'info',
        'Booking Dibatalkan',
        `Booking ${booking.bookingCode} dibatalkan dan jam praktik dibuka kembali.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  const updateBookingStatus = async (booking: BookingRecord, status: BookingStatus) => {
    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', booking.id), {
      status,
      updatedAt: serverTimestamp(),
    });
    if (status === 'Dibatalkan' && booking.lockId) {
      batch.delete(doc(db, 'slotLocks', booking.lockId));
    }
    try {
      await batch.commit();
      addToast(
        'success',
        'Status Booking Diperbarui',
        `Booking ${booking.bookingCode} kini berstatus "${status}".`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  const saveFacility = async (facility: HealthFacility) => {
    const id = facility.id || `fac_${Date.now()}`;
    const ref = doc(db, 'facilities', id);
    const existing = facilities.some((f) => f.id === id);
    try {
      const snap = await getDoc(ref);
      const { createdAt: _c, updatedAt: _u, ...clean } = facility as HealthFacility & {
        createdAt?: unknown;
        updatedAt?: unknown;
      };
      const payload = {
        ...clean,
        id,
        name: facility.name.trim().slice(0, 150),
        district: facility.district.trim().slice(0, 100),
        address: facility.address.trim().slice(0, 350),
        phone: facility.phone.trim().slice(0, 60),
        hours: facility.hours.trim().slice(0, 120),
        serviceCategories: facility.serviceCategories.slice(0, 10),
        updatedAt: serverTimestamp(),
      };
      if (snap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }
      setFacilities((prev) =>
        existing
          ? prev.map((f) => (f.id === id ? { ...facility, id } : f))
          : [{ ...facility, id }, ...prev]
      );
      addToast('success', 'Fasilitas Disimpan', `${facility.name} berhasil disimpan.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `facilities/${id}`);
    }
  };

  const deleteFacility = async (facilityId: string) => {
    try {
      await deleteDoc(doc(db, 'facilities', facilityId));
      setFacilities((prev) => prev.filter((f) => f.id !== facilityId));
      addToast('info', 'Fasilitas Dihapus', 'Data fasilitas kesehatan telah dihapus.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `facilities/${facilityId}`);
    }
  };

  const saveService = async (service: HealthService) => {
    const id = service.id || `srv_${Date.now()}`;
    const ref = doc(db, 'services', id);
    const existing = services.some((s) => s.id === id);
    try {
      const snap = await getDoc(ref);
      const { createdAt: _c, updatedAt: _u, ...clean } = service as HealthService & {
        createdAt?: unknown;
        updatedAt?: unknown;
      };
      const payload = {
        ...clean,
        id,
        name: service.name.trim().slice(0, 120),
        description: service.description.trim().slice(0, 600),
        facilityIds: service.facilityIds.slice(0, 25),
        updatedAt: serverTimestamp(),
      };
      if (snap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }
      setServices((prev) =>
        existing
          ? prev.map((s) => (s.id === id ? { ...service, id } : s))
          : [{ ...service, id }, ...prev]
      );
      addToast('success', 'Layanan Disimpan', `${service.name} berhasil diperbarui.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `services/${id}`);
    }
  };

  const deleteService = async (serviceId: string) => {
    try {
      await deleteDoc(doc(db, 'services', serviceId));
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
      addToast('info', 'Layanan Dihapus', 'Layanan kesehatan telah dihapus.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
    }
  };

  const saveDoctor = async (doctor: Doctor) => {
    const id = doctor.id || `doc_${Date.now()}`;
    const ref = doc(db, 'doctors', id);
    const existing = doctors.some((d) => d.id === id);
    try {
      const snap = await getDoc(ref);
      const { createdAt: _c, updatedAt: _u, ...clean } = doctor as Doctor & {
        createdAt?: unknown;
        updatedAt?: unknown;
      };
      const payload = {
        ...clean,
        id,
        name: doctor.name.trim().slice(0, 120),
        specialty: doctor.specialty.trim().slice(0, 100),
        education: doctor.education.trim().slice(0, 250),
        bio: doctor.bio.trim().slice(0, 800),
        facilityName: doctor.facilityName.trim().slice(0, 150),
        address: doctor.address.trim().slice(0, 350),
        serviceCategories: doctor.serviceCategories.slice(0, 10),
        updatedAt: serverTimestamp(),
      };
      if (snap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }
      setDoctors((prev) =>
        existing
          ? prev.map((d) => (d.id === id ? { ...doctor, id } : d))
          : [{ ...doctor, id }, ...prev]
      );
      addToast('success', 'Data Dokter Disimpan', `${doctor.name} berhasil disimpan.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `doctors/${id}`);
    }
  };

  const deleteDoctor = async (doctorId: string) => {
    try {
      await deleteDoc(doc(db, 'doctors', doctorId));
      setDoctors((prev) => prev.filter((d) => d.id !== doctorId));
      addToast('info', 'Dokter Dihapus', 'Profil dokter telah dihapus dari daftar.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `doctors/${doctorId}`);
    }
  };

  const saveSchedule = async (schedule: DoctorSchedule) => {
    const id = schedule.id || `sch_${Date.now()}`;
    const ref = doc(db, 'schedules', id);
    const existing = schedules.some((s) => s.id === id);
    try {
      const snap = await getDoc(ref);
      const { createdAt: _c, updatedAt: _u, ...clean } = schedule as DoctorSchedule & {
        createdAt?: unknown;
        updatedAt?: unknown;
      };
      const payload = {
        ...clean,
        id,
        timeSlots: schedule.timeSlots.slice(0, 24),
        updatedAt: serverTimestamp(),
      };
      if (snap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      }
      setSchedules((prev) =>
        existing
          ? prev.map((s) => (s.id === id ? { ...schedule, id } : s))
          : [{ ...schedule, id }, ...prev]
      );
      addToast('success', 'Jadwal Disimpan', `Jadwal hari ${schedule.dayOfWeek} diperbarui.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `schedules/${id}`);
    }
  };

  const deleteSchedule = async (scheduleId: string) => {
    try {
      await deleteDoc(doc(db, 'schedules', scheduleId));
      setSchedules((prev) => prev.filter((s) => s.id !== scheduleId));
      addToast('info', 'Jadwal Dihapus', 'Slot jadwal praktik telah dihapus.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `schedules/${scheduleId}`);
    }
  };

  return (
    <MedoraContext.Provider
      value={{
        authReady,
        firebaseUser,
        userProfile,
        catalogLoading,
        bookingsLoading,
        facilities,
        services,
        doctors,
        schedules,
        reviews,
        bookings,
        slotLocks,
        patientsList,
        toasts,
        addToast,
        dismissToast,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
        updatePatientProfile,
        createBooking,
        cancelBooking,
        updateBookingStatus,
        saveFacility,
        deleteFacility,
        saveService,
        deleteService,
        saveDoctor,
        deleteDoctor,
        saveSchedule,
        deleteSchedule,
        syncInitialCatalog,
        refreshPublicCatalog,
      }}
    >
      {children}
    </MedoraContext.Provider>
  );
}
