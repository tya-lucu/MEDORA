export type UserRole = 'patient' | 'admin';

export type BookingStatus =
  | 'Menunggu Konfirmasi'
  | 'Dikonfirmasi'
  | 'Selesai'
  | 'Dibatalkan';

export type FacilityType =
  | 'Rumah Sakit'
  | 'Klinik Umum'
  | 'Klinik Gigi'
  | 'Laboratorium'
  | 'Puskesmas';

export type SerangRegion = 'Kota Serang' | 'Kabupaten Serang';

export type ServiceCategory =
  | 'Konsultasi Umum'
  | 'Dokter Gigi'
  | 'Dokter Anak'
  | 'Spesialis Kulit'
  | 'Spesialis Jantung'
  | 'Kesehatan Mental'
  | 'Pemeriksaan Laboratorium'
  | 'Konsultasi Spesialis Lainnya';

export type DayOfWeek =
  | 'Senin'
  | 'Selasa'
  | 'Rabu'
  | 'Kamis'
  | 'Jumat'
  | 'Sabtu'
  | 'Minggu';

export type AppPage =
  | 'home'
  | 'services'
  | 'doctors'
  | 'doctor-detail'
  | 'locations'
  | 'booking'
  | 'about'
  | 'auth'
  | 'patient-dashboard'
  | 'admin-dashboard';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HealthFacility {
  id: string;
  name: string;
  type: FacilityType;
  region: SerangRegion;
  district: string;
  address: string;
  phone: string;
  hours: string;
  lat: number;
  lng: number;
  serviceCategories: ServiceCategory[];
  imageUrl?: string;
  isVerified: boolean;
  isDemoData: boolean;
}

export interface HealthService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  price: number;
  facilityIds: string[];
  iconName: string;
  isDemoData: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  education: string;
  bio: string;
  facilityId: string;
  facilityName: string;
  address: string;
  region: SerangRegion;
  serviceCategories: ServiceCategory[];
  consultationFee: number;
  photoUrl?: string;
  isDemoData: boolean;
}

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  facilityId: string;
  dayOfWeek: DayOfWeek;
  timeSlots: string[];
  isActive: boolean;
  isDemoData: boolean;
}

export interface SlotLock {
  id: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  bookingId: string;
  lockedBy: string;
  status: 'locked';
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  facilityId: string;
  facilityName: string;
  facilityAddress: string;
  serviceId: string;
  serviceName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  lockId: string;
  notes?: string;
  fee: number;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PatientReview {
  id: string;
  doctorId?: string;
  facilityId?: string;
  patientId: string;
  patientName: string;
  patientRole?: string;
  rating: number;
  comment: string;
  isDemoData: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
