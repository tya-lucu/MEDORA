import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuroraBackground } from './components/AuroraBackground';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { MedoraProvider, useMedora } from './context/MedoraContext';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { DoctorDetailPage } from './pages/DoctorDetailPage';
import { LocationsPage } from './pages/LocationsPage';
import { BookingPage } from './pages/BookingPage';
import { AboutPage } from './pages/AboutPage';
import { AuthPage } from './pages/AuthPage';
import { PatientDashboard } from './pages/PatientDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AppPage, Doctor, HealthFacility, HealthService } from './types/medora';

function MedoraShell() {
  const { userProfile, toasts, dismissToast, logout, doctors } = useMedora();
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [preselectedFacilityId, setPreselectedFacilityId] = useState<string | null>(null);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | null>(null);
  const [mapFocusFacilityId, setMapFocusFacilityId] = useState<string | null>(null);
  const [pendingBookingRedirect, setPendingBookingRedirect] = useState(false);

  const navigate = (page: AppPage) => {
    if (page === 'auth' && currentPage === 'booking') {
      setPendingBookingRedirect(true);
    } else if (page !== 'auth') {
      setPendingBookingRedirect(false);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentPage === 'doctor-detail' && !selectedDoctor && doctors.length > 0) {
      setSelectedDoctor(doctors[0]);
    }
  }, [currentPage, selectedDoctor, doctors]);

  const handleOpenDoctorDetail = (doc: Doctor) => {
    setSelectedDoctor(doc);
    navigate('doctor-detail');
  };

  const handleBookWithDoctor = (doc: Doctor) => {
    setPreselectedDoctorId(doc.id);
    setPreselectedFacilityId(doc.facilityId);
    setPreselectedServiceId(null);
    navigate('booking');
  };

  const handleBookWithService = (srv: HealthService) => {
    setPreselectedServiceId(srv.id);
    setPreselectedDoctorId(null);
    setPreselectedFacilityId(srv.facilityIds[0] || null);
    navigate('booking');
  };

  const handleBookWithFacility = (fac: HealthFacility) => {
    setPreselectedFacilityId(fac.id);
    setPreselectedDoctorId(null);
    setPreselectedServiceId(null);
    navigate('booking');
  };

  const handleOpenFacilityOnMap = (fac: HealthFacility) => {
    setMapFocusFacilityId(fac.id);
    navigate('locations');
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <AuroraBackground />

      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        userProfile={userProfile}
        onLogout={logout}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 'home' && (
              <HomePage
                onNavigate={navigate}
                onSelectDoctor={handleOpenDoctorDetail}
                onBookWithDoctor={handleBookWithDoctor}
                onBookWithService={handleBookWithService}
                onSelectFacility={handleOpenFacilityOnMap}
              />
            )}

            {currentPage === 'services' && (
              <ServicesPage onBookWithService={handleBookWithService} />
            )}

            {currentPage === 'doctors' && (
              <DoctorsPage
                onSelectDoctor={handleOpenDoctorDetail}
                onBookWithDoctor={handleBookWithDoctor}
              />
            )}

            {currentPage === 'doctor-detail' && selectedDoctor && (
              <DoctorDetailPage
                doctor={selectedDoctor}
                onBack={() => navigate('doctors')}
                onBookWithDoctor={handleBookWithDoctor}
              />
            )}

            {currentPage === 'locations' && (
              <LocationsPage
                initialFacilityId={mapFocusFacilityId}
                onBookWithFacility={handleBookWithFacility}
              />
            )}

            {currentPage === 'booking' && (
              <BookingPage
                preselectedFacilityId={preselectedFacilityId}
                preselectedServiceId={preselectedServiceId}
                preselectedDoctorId={preselectedDoctorId}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'about' && <AboutPage onNavigate={navigate} />}

            {currentPage === 'auth' && (
              <AuthPage
                returnToBooking={pendingBookingRedirect}
                onSuccess={(target) => {
                  setPendingBookingRedirect(false);
                  navigate(target);
                }}
              />
            )}

            {currentPage === 'patient-dashboard' && (
              <PatientDashboard
                onNavigate={navigate}
                onSelectDoctor={handleOpenDoctorDetail}
              />
            )}

            {currentPage === 'admin-dashboard' && (
              <AdminDashboard onNavigate={navigate} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MedoraProvider>
        <MedoraShell />
      </MedoraProvider>
    </ErrorBoundary>
  );
}
