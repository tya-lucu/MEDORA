import {
  DayOfWeek,
  Doctor,
  DoctorSchedule,
  HealthFacility,
  HealthService,
  PatientReview,
  ServiceCategory,
} from '../types/medora';

export const HERO_IMAGE_URL = '/src/assets/images/hero_medora_clinic_1796464848432.jpg';
export const FACILITY_IMAGE_URL = '/src/assets/images/facility_serang_hospital_1796464849190.jpg';

export const DOCTOR_IMAGES = {
  femaleOne: '/src/assets/images/doctor_portrait_female_one_1796464849133.jpg',
  maleOne: '/src/assets/images/doctor_portrait_male_one_1796464849763.jpg',
  femaleTwo: '/src/assets/images/doctor_portrait_female_two_1796464850237.jpg',
  maleTwo: '/src/assets/images/doctor_portrait_male_two_1796464850957.jpg',
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Konsultasi Umum',
  'Dokter Gigi',
  'Dokter Anak',
  'Spesialis Kulit',
  'Spesialis Jantung',
  'Kesehatan Mental',
  'Pemeriksaan Laboratorium',
  'Konsultasi Spesialis Lainnya',
];

export const VERIFIED_SERANG_FACILITIES: HealthFacility[] = [
  {
    id: 'fac_rsud_banten',
    name: 'RSUD Banten',
    type: 'Rumah Sakit',
    region: 'Kota Serang',
    district: 'Cipocok Jaya',
    address: 'Jl. Syech Nawawi Al-Bantani, Kel. Banjarsari, Kec. Cipocok Jaya, Kota Serang, Banten',
    phone: '(0254) 8490911',
    hours: '24 Jam (IGD) · Poli 08.00–16.00 WIB',
    lat: -6.1618,
    lng: 106.1782,
    serviceCategories: [
      'Konsultasi Umum',
      'Dokter Anak',
      'Spesialis Jantung',
      'Spesialis Kulit',
      'Pemeriksaan Laboratorium',
      'Konsultasi Spesialis Lainnya',
    ],
    imageUrl: FACILITY_IMAGE_URL,
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_rsud_drajat',
    name: 'RSUD dr. Drajat Prawiranegara',
    type: 'Rumah Sakit',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Jl. Rumah Sakit No. 1, Kotabaru, Kec. Serang, Kota Serang, Banten',
    phone: '(0254) 200724',
    hours: '24 Jam (IGD) · Poli 08.00–15.30 WIB',
    lat: -6.1186,
    lng: 106.1538,
    serviceCategories: [
      'Konsultasi Umum',
      'Dokter Anak',
      'Spesialis Jantung',
      'Kesehatan Mental',
      'Pemeriksaan Laboratorium',
      'Konsultasi Spesialis Lainnya',
    ],
    imageUrl: FACILITY_IMAGE_URL,
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_rs_sari_asih',
    name: 'RS Sari Asih Serang',
    type: 'Rumah Sakit',
    region: 'Kota Serang',
    district: 'Cipocok Jaya',
    address: 'Jl. Serang–Jakarta (Dekat Tol Serang Timur), Penancangan, Kec. Cipocok Jaya, Kota Serang, Banten',
    phone: '(0254) 220022',
    hours: '24 Jam (IGD) · Poli 08.00–20.00 WIB',
    lat: -6.1202,
    lng: 106.1924,
    serviceCategories: [
      'Konsultasi Umum',
      'Dokter Gigi',
      'Dokter Anak',
      'Spesialis Kulit',
      'Spesialis Jantung',
      'Pemeriksaan Laboratorium',
    ],
    imageUrl: FACILITY_IMAGE_URL,
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_rs_budiasih',
    name: 'RS Budiasih Serang',
    type: 'Rumah Sakit',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Jl. Kyai H. Sokhari No. 39, Sumurpecung, Kec. Serang, Kota Serang, Banten 42117',
    phone: 'Informasi Resmi RS Budiasih',
    hours: '24 Jam (IGD) · Poli 08.00–19.00 WIB',
    lat: -6.1235,
    lng: 106.162,
    serviceCategories: [
      'Konsultasi Umum',
      'Dokter Anak',
      'Konsultasi Spesialis Lainnya',
      'Pemeriksaan Laboratorium',
    ],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_rsia_puri_garcia',
    name: 'RSIA Puri Garcia',
    type: 'Rumah Sakit',
    region: 'Kota Serang',
    district: 'Taktakan',
    address: 'Jl. Griya Purnama No. 99, Tegal Padang, Drangong, Kec. Taktakan, Kota Serang, Banten 42162',
    phone: '(0254) 223333',
    hours: '24 Jam (IGD) · Poli 08.00–20.00 WIB',
    lat: -6.1049,
    lng: 106.1264,
    serviceCategories: ['Konsultasi Umum', 'Dokter Anak', 'Konsultasi Spesialis Lainnya'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_rs_hermina_ciruas',
    name: 'RS Hermina Ciruas',
    type: 'Rumah Sakit',
    region: 'Kabupaten Serang',
    district: 'Ciruas',
    address: 'Jl. Raya Serang–Jakarta KM 9, Desa Ranjeng, Kec. Ciruas, Kabupaten Serang, Banten',
    phone: '(0254) 281829',
    hours: '24 Jam (IGD) · Poli 08.00–21.00 WIB',
    lat: -6.1173,
    lng: 106.2389,
    serviceCategories: [
      'Konsultasi Umum',
      'Dokter Gigi',
      'Dokter Anak',
      'Spesialis Kulit',
      'Spesialis Jantung',
      'Kesehatan Mental',
    ],
    imageUrl: FACILITY_IMAGE_URL,
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_rs_kurnia_kramatwatu',
    name: 'RS Kurnia Serang',
    type: 'Rumah Sakit',
    region: 'Kabupaten Serang',
    district: 'Kramatwatu',
    address: 'Jl. Raya Cilegon KM 8, Desa Pejaten, Kec. Kramatwatu, Kabupaten Serang, Banten 42161',
    phone: '(0254) 232648',
    hours: '24 Jam (IGD) · Poli 08.00–20.00 WIB',
    lat: -6.0587,
    lng: 106.1105,
    serviceCategories: [
      'Konsultasi Umum',
      'Dokter Anak',
      'Spesialis Jantung',
      'Pemeriksaan Laboratorium',
    ],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_puskesmas_serang_kota',
    name: 'Puskesmas Serang Kota',
    type: 'Puskesmas',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Jl. Jenderal Ahmad Yani No. 159, Kel. Sumurpecung, Kec. Serang, Kota Serang, Banten 42118',
    phone: 'Layanan Resmi Dinkes Kota Serang',
    hours: 'Senin–Sabtu · 07.30–14.30 WIB',
    lat: -6.1211,
    lng: 106.1654,
    serviceCategories: ['Konsultasi Umum', 'Dokter Gigi', 'Dokter Anak', 'Pemeriksaan Laboratorium'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_puskesmas_ciruas',
    name: 'Puskesmas Ciruas',
    type: 'Puskesmas',
    region: 'Kabupaten Serang',
    district: 'Ciruas',
    address: 'Jl. Raya Serang–Jakarta, Kec. Ciruas, Kabupaten Serang, Banten',
    phone: 'Layanan Resmi Dinkes Kab. Serang',
    hours: 'Senin–Sabtu · 08.00–14.00 WIB',
    lat: -6.1195,
    lng: 106.2504,
    serviceCategories: ['Konsultasi Umum', 'Dokter Gigi', 'Dokter Anak'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_puskesmas_cikande',
    name: 'Puskesmas Cikande',
    type: 'Puskesmas',
    region: 'Kabupaten Serang',
    district: 'Cikande',
    address: 'Jl. Raya Serang–Jakarta KM 26, Kec. Cikande, Kabupaten Serang, Banten',
    phone: 'Layanan Resmi Dinkes Kab. Serang',
    hours: 'Senin–Sabtu · 08.00–14.00 WIB',
    lat: -6.1782,
    lng: 106.3652,
    serviceCategories: ['Konsultasi Umum', 'Dokter Gigi', 'Pemeriksaan Laboratorium'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_klinik_kimia_farma',
    name: 'Klinik Kimia Farma A. Yani Serang',
    type: 'Klinik Umum',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Jl. Jenderal Ahmad Yani No. 57, Sumurpecung, Kec. Serang, Kota Serang, Banten 42118',
    phone: '(021) 50959900',
    hours: 'Senin–Minggu · 08.00–21.00 WIB',
    lat: -6.119,
    lng: 106.161,
    serviceCategories: ['Konsultasi Umum', 'Dokter Gigi', 'Pemeriksaan Laboratorium'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_fdc_dental_serang',
    name: 'FDC Dental Clinic Serang',
    type: 'Klinik Gigi',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Jl. Veteran No. 17, Kel. Kotabaru, Kec. Serang, Kota Serang, Banten',
    phone: 'Reservasi Resmi Klinik',
    hours: 'Senin–Minggu · 09.00–20.00 WIB',
    lat: -6.1165,
    lng: 106.1528,
    serviceCategories: ['Dokter Gigi'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_orange_dental_serang',
    name: 'Orange Dental Serang',
    type: 'Klinik Gigi',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Ruko Sembilan, Jl. Jend. Sudirman No. 1, Sumurpecung, Kec. Serang, Kota Serang, Banten',
    phone: 'Reservasi Resmi Klinik',
    hours: 'Senin–Minggu · 09.00–20.00 WIB',
    lat: -6.1258,
    lng: 106.1678,
    serviceCategories: ['Dokter Gigi'],
    isVerified: true,
    isDemoData: false,
  },
  {
    id: 'fac_prodia_serang',
    name: 'Laboratorium Klinik Prodia Serang',
    type: 'Laboratorium',
    region: 'Kota Serang',
    district: 'Serang',
    address: 'Jl. KH. Sochari No. 4, Cipare, Kec. Serang, Kota Serang, Banten 42117',
    phone: '1500 830',
    hours: 'Senin–Sabtu · 06.30–17.00 WIB',
    lat: -6.1228,
    lng: 106.1598,
    serviceCategories: ['Pemeriksaan Laboratorium'],
    isVerified: true,
    isDemoData: false,
  },
];

export const INITIAL_SERVICES: HealthService[] = [
  {
    id: 'srv_konsultasi_umum',
    name: 'Konsultasi Dokter Umum',
    category: 'Konsultasi Umum',
    description:
      'Pemeriksaan keluhan kesehatan harian, skrining tekanan darah, konsultasi gejala awal, serta rujukan medis terarah.',
    price: 75000,
    facilityIds: [
      'fac_rsud_banten',
      'fac_rsud_drajat',
      'fac_rs_sari_asih',
      'fac_rs_hermina_ciruas',
      'fac_rs_kurnia_kramatwatu',
      'fac_puskesmas_serang_kota',
      'fac_puskesmas_ciruas',
      'fac_klinik_kimia_farma',
    ],
    iconName: 'Stethoscope',
    isDemoData: true,
  },
  {
    id: 'srv_dokter_gigi',
    name: 'Perawatan & Konsultasi Gigi',
    category: 'Dokter Gigi',
    description:
      'Pemeriksaan kesehatan gigi dan mulut, pembersihan karang gigi (scaling), penambalan, serta konsultasi ortodonti.',
    price: 150000,
    facilityIds: [
      'fac_fdc_dental_serang',
      'fac_orange_dental_serang',
      'fac_rs_sari_asih',
      'fac_rs_hermina_ciruas',
      'fac_puskesmas_serang_kota',
      'fac_klinik_kimia_farma',
    ],
    iconName: 'Smile',
    isDemoData: true,
  },
  {
    id: 'srv_dokter_anak',
    name: 'Poli Kesehatan Anak & Tumbuh Kembang',
    category: 'Dokter Anak',
    description:
      'Konsultasi kesehatan bayi hingga remaja, pemantauan imunisasi, nutrisi anak, serta evaluasi tumbuh kembang.',
    price: 185000,
    facilityIds: [
      'fac_rsud_banten',
      'fac_rsud_drajat',
      'fac_rs_sari_asih',
      'fac_rsia_puri_garcia',
      'fac_rs_hermina_ciruas',
      'fac_rs_kurnia_kramatwatu',
    ],
    iconName: 'Baby',
    isDemoData: true,
  },
  {
    id: 'srv_spesialis_kulit',
    name: 'Konsultasi Spesialis Kulit & Kelamin',
    category: 'Spesialis Kulit',
    description:
      'Penanganan masalah kulit sensitif, alergi, infeksi dermatologis, jerawat medis, serta perawatan kesehatan kulit.',
    price: 210000,
    facilityIds: ['fac_rsud_banten', 'fac_rs_sari_asih', 'fac_rs_hermina_ciruas'],
    iconName: 'Sparkles',
    isDemoData: true,
  },
  {
    id: 'srv_spesialis_jantung',
    name: 'Konsultasi Kardiovaskular & Jantung',
    category: 'Spesialis Jantung',
    description:
      'Evaluasi kesehatan jantung dan pembuluh darah, konsultasi hipertensi, interpretasi EKG, dan pencegahan risiko jantung.',
    price: 260000,
    facilityIds: [
      'fac_rsud_banten',
      'fac_rsud_drajat',
      'fac_rs_sari_asih',
      'fac_rs_hermina_ciruas',
      'fac_rs_kurnia_kramatwatu',
    ],
    iconName: 'HeartPulse',
    isDemoData: true,
  },
  {
    id: 'srv_kesehatan_mental',
    name: 'Konseling & Kesehatan Mental',
    category: 'Kesehatan Mental',
    description:
      'Sesi konsultasi psikologis dan kesehatan jiwa secara privat untuk pengelolaan stres, kecemasan, dan kualitas tidur.',
    price: 225000,
    facilityIds: ['fac_rsud_drajat', 'fac_rs_hermina_ciruas'],
    iconName: 'Brain',
    isDemoData: true,
  },
  {
    id: 'srv_lab_lengkap',
    name: 'Pemeriksaan Laboratorium & MCU',
    category: 'Pemeriksaan Laboratorium',
    description:
      'Cek darah lengkap, profil kolesterol, gula darah puasa, fungsi hati/ginjal, dan paket Medical Check-Up terpadu.',
    price: 320000,
    facilityIds: [
      'fac_prodia_serang',
      'fac_klinik_kimia_farma',
      'fac_rsud_banten',
      'fac_rs_sari_asih',
      'fac_rs_kurnia_kramatwatu',
    ],
    iconName: 'FlaskConical',
    isDemoData: true,
  },
  {
    id: 'srv_spesialis_lainnya',
    name: 'Konsultasi Spesialis Penyakit Dalam & Lainnya',
    category: 'Konsultasi Spesialis Lainnya',
    description:
      'Konsultasi penyakit dalam, kebidanan & kandungan, serta tindak lanjut kondisi kronis terintegrasi.',
    price: 200000,
    facilityIds: [
      'fac_rsud_banten',
      'fac_rsud_drajat',
      'fac_rs_budiasih',
      'fac_rsia_puri_garcia',
    ],
    iconName: 'Activity',
    isDemoData: true,
  },
];

export const INITIAL_DEMO_DOCTORS: Doctor[] = [
  {
    id: 'doc_demo_ratna',
    name: 'dr. Ratna Kusumawati',
    specialty: 'Konsultasi Umum',
    experienceYears: 7,
    rating: 4.9,
    reviewCount: 48,
    education: 'Pendidikan Dokter Umum — Universitas Indonesia',
    bio: 'Berpengalaman menangani layanan kesehatan primer keluarga, pencegahan penyakit metabolik, serta edukasi gaya hidup sehat di wilayah Kota Serang.',
    facilityId: 'fac_klinik_kimia_farma',
    facilityName: 'Klinik Kimia Farma A. Yani Serang',
    address: 'Jl. Jenderal Ahmad Yani No. 57, Sumurpecung, Kec. Serang, Kota Serang',
    region: 'Kota Serang',
    serviceCategories: ['Konsultasi Umum', 'Pemeriksaan Laboratorium'],
    consultationFee: 75000,
    photoUrl: DOCTOR_IMAGES.femaleOne,
    isDemoData: true,
  },
  {
    id: 'doc_demo_hendra',
    name: 'dr. Hendra Wijaya, Sp.JP',
    specialty: 'Spesialis Jantung',
    experienceYears: 12,
    rating: 4.9,
    reviewCount: 64,
    education: 'Spesialis Jantung & Pembuluh Darah — Universitas Padjadjaran',
    bio: 'Fokus pada penanganan hipertensi, gangguan irama jantung, dan rehabilitasi kardiovaskular terpadu bagi pasien dewasa dan lansia.',
    facilityId: 'fac_rs_sari_asih',
    facilityName: 'RS Sari Asih Serang',
    address: 'Jl. Serang–Jakarta (Tol Serang Timur), Penancangan, Kec. Cipocok Jaya, Kota Serang',
    region: 'Kota Serang',
    serviceCategories: ['Spesialis Jantung', 'Konsultasi Spesialis Lainnya'],
    consultationFee: 260000,
    photoUrl: DOCTOR_IMAGES.maleOne,
    isDemoData: true,
  },
  {
    id: 'doc_demo_sari',
    name: 'dr. Sari Wulandari, Sp.A',
    specialty: 'Dokter Anak',
    experienceYears: 11,
    rating: 4.8,
    reviewCount: 73,
    education: 'Spesialis Ilmu Kesehatan Anak — Universitas Gadjah Mada',
    bio: 'Mendampingi orang tua dalam pemantauan imunisasi, alergi anak, serta evaluasi tumbuh kembang anak sejak usia dini.',
    facilityId: 'fac_rs_hermina_ciruas',
    facilityName: 'RS Hermina Ciruas',
    address: 'Jl. Raya Serang–Jakarta KM 9, Desa Ranjeng, Kec. Ciruas, Kabupaten Serang',
    region: 'Kabupaten Serang',
    serviceCategories: ['Dokter Anak', 'Konsultasi Umum'],
    consultationFee: 185000,
    photoUrl: DOCTOR_IMAGES.femaleTwo,
    isDemoData: true,
  },
  {
    id: 'doc_demo_aditya',
    name: 'drg. Aditya Pratama',
    specialty: 'Dokter Gigi',
    experienceYears: 6,
    rating: 4.9,
    reviewCount: 52,
    education: 'Fakultas Kedokteran Gigi — Universitas Trisakti',
    bio: 'Melayani perawatan konservasi gigi, pembersihan karang gigi tanpa rasa cemas, dan perawatan gigi anak serta dewasa.',
    facilityId: 'fac_fdc_dental_serang',
    facilityName: 'FDC Dental Clinic Serang',
    address: 'Jl. Veteran No. 17, Kel. Kotabaru, Kec. Serang, Kota Serang',
    region: 'Kota Serang',
    serviceCategories: ['Dokter Gigi'],
    consultationFee: 150000,
    photoUrl: DOCTOR_IMAGES.maleTwo,
    isDemoData: true,
  },
  {
    id: 'doc_demo_nadia',
    name: 'dr. Nadia Permatasari, Sp.KK',
    specialty: 'Spesialis Kulit',
    experienceYears: 9,
    rating: 4.8,
    reviewCount: 39,
    education: 'Spesialis Dermatologi & Venereologi — Universitas Indonesia',
    bio: 'Menangani keluhan dermatologi klinis, eksim, alergi kulit anak dan dewasa, serta terapi medis kesehatan kulit.',
    facilityId: 'fac_rsud_banten',
    facilityName: 'RSUD Banten',
    address: 'Jl. Syech Nawawi Al-Bantani, Kel. Banjarsari, Kec. Cipocok Jaya, Kota Serang',
    region: 'Kota Serang',
    serviceCategories: ['Spesialis Kulit'],
    consultationFee: 210000,
    photoUrl: DOCTOR_IMAGES.femaleOne,
    isDemoData: true,
  },
  {
    id: 'doc_demo_bagas',
    name: 'dr. Bagas Mahendra, Sp.KJ',
    specialty: 'Kesehatan Mental',
    experienceYears: 8,
    rating: 4.9,
    reviewCount: 31,
    education: 'Spesialis Kedokteran Jiwa — Universitas Airlangga',
    bio: 'Memberikan pendampingan kesehatan mental yang empatik dan terukur untuk manajemen stres kerja, kecemasan, dan gangguan tidur.',
    facilityId: 'fac_rsud_drajat',
    facilityName: 'RSUD dr. Drajat Prawiranegara',
    address: 'Jl. Rumah Sakit No. 1, Kotabaru, Kec. Serang, Kota Serang',
    region: 'Kota Serang',
    serviceCategories: ['Kesehatan Mental'],
    consultationFee: 225000,
    photoUrl: DOCTOR_IMAGES.maleOne,
    isDemoData: true,
  },
  {
    id: 'doc_demo_laras',
    name: 'dr. Larasati Putri, Sp.PD',
    specialty: 'Konsultasi Spesialis Lainnya',
    experienceYears: 10,
    rating: 4.8,
    reviewCount: 44,
    education: 'Spesialis Penyakit Dalam — Universitas Diponegoro',
    bio: 'Melayani konsultasi penyakit dalam, diabetes melitus, gangguan pencernaan, serta evaluasi hasil laboratorium menyeluruh.',
    facilityId: 'fac_rs_kurnia_kramatwatu',
    facilityName: 'RS Kurnia Serang',
    address: 'Jl. Raya Cilegon KM 8, Pejaten, Kec. Kramatwatu, Kabupaten Serang',
    region: 'Kabupaten Serang',
    serviceCategories: ['Konsultasi Spesialis Lainnya', 'Pemeriksaan Laboratorium'],
    consultationFee: 200000,
    photoUrl: DOCTOR_IMAGES.femaleTwo,
    isDemoData: true,
  },
  {
    id: 'doc_demo_rizky',
    name: 'drg. Rizky Ramadhan',
    specialty: 'Dokter Gigi',
    experienceYears: 5,
    rating: 4.7,
    reviewCount: 28,
    education: 'Fakultas Kedokteran Gigi — Universitas Padjadjaran',
    bio: 'Berdedikasi pada perawatan kesehatan gigi preventif, penambalan estetik, dan konsultasi perawatan gigi keluarga di Serang.',
    facilityId: 'fac_orange_dental_serang',
    facilityName: 'Orange Dental Serang',
    address: 'Ruko Sembilan, Jl. Jend. Sudirman No. 1, Sumurpecung, Kec. Serang, Kota Serang',
    region: 'Kota Serang',
    serviceCategories: ['Dokter Gigi'],
    consultationFee: 145000,
    photoUrl: DOCTOR_IMAGES.maleTwo,
    isDemoData: true,
  },
];

const DEFAULT_DAYS: DayOfWeek[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const INITIAL_DEMO_SCHEDULES: DoctorSchedule[] = INITIAL_DEMO_DOCTORS.flatMap((doc, idx) =>
  DEFAULT_DAYS.map((day, dIdx) => ({
    id: `sch_${doc.id}_${dIdx + 1}`,
    doctorId: doc.id,
    facilityId: doc.facilityId,
    dayOfWeek: day,
    timeSlots:
      idx % 2 === 0
        ? ['08:30', '09:30', '10:30', '13:30', '15:00']
        : ['09:00', '10:30', '14:00', '16:00', '19:00'],
    isActive: dIdx < 5 || idx % 2 === 0,
    isDemoData: true,
  }))
);

export const INITIAL_DEMO_REVIEWS: PatientReview[] = [
  {
    id: 'rev_demo_1',
    doctorId: 'doc_demo_sari',
    facilityId: 'fac_rs_hermina_ciruas',
    patientId: 'demo_patient_1',
    patientName: 'Rina Rahmawati',
    patientRole: 'Pasien Poli Anak · Ciruas',
    rating: 5,
    comment:
      'Pemesanan jadwal anak jauh lebih tenang karena slot jam praktik langsung terkunci dan tidak perlu mengantre lama di loket.',
    isDemoData: true,
  },
  {
    id: 'rev_demo_2',
    doctorId: 'doc_demo_hendra',
    facilityId: 'fac_rs_sari_asih',
    patientId: 'demo_patient_2',
    patientName: 'Ahmad Fauzi',
    patientRole: 'Pasien Konsultasi Jantung · Cipocok Jaya',
    rating: 5,
    comment:
      'Tampilan jadwal dokter dan lokasi rumah sakit di Serang sangat jelas. Nomor booking langsung tercatat di dasbor pasien.',
    isDemoData: true,
  },
  {
    id: 'rev_demo_3',
    doctorId: 'doc_demo_aditya',
    facilityId: 'fac_fdc_dental_serang',
    patientId: 'demo_patient_3',
    patientName: 'Dina Maulida',
    patientRole: 'Pasien Klinik Gigi · Kotabaru',
    rating: 5,
    comment:
      'Petunjuk arah peta membantu mencari klinik gigi terdekat di pusat Kota Serang dengan estimasi biaya yang transparan.',
    isDemoData: true,
  },
];

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function getDayNameIndo(dateStr: string): DayOfWeek {
  const days: DayOfWeek[] = [
    'Minggu',
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
  ];
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return days[dateObj.getDay()] || 'Senin';
}

export function formatDateIndo(dateStr: string): string {
  if (!dateStr) return '-';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
}

export function makeSlotLockId(doctorId: string, date: string, timeSlot: string): string {
  const cleanDate = date.replace(/[^0-9]/g, '');
  const cleanSlot = timeSlot.replace(/[^0-9]/g, '');
  const cleanDoc = doctorId.replace(/[^a-zA-Z0-9_-]/g, '');
  return `${cleanDoc}_${cleanDate}_${cleanSlot}`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function stripDemoLabels(text?: string): string {
  if (!text) return '';
  return text
    .replace(/\s*\(Contoh Data Demo\)/gi, '')
    .replace(/\s*\(Data Demo\)/gi, '')
    .replace(/\s*\(Demo\)/gi, '')
    .replace(/\s*·\s*Data Demo/gi, '')
    .trim();
}
