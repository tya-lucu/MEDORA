import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('MEDORA ErrorBoundary:', error);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendlyMsg =
        'Terjadi kendala saat memuat data. Silakan muat ulang halaman atau coba kembali beberapa saat lagi.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          if (String(parsed.error).includes('insufficient permissions')) {
            friendlyMsg =
              'Akses ditolak oleh aturan keamanan data. Pastikan Anda telah masuk dengan akun yang sesuai.';
          } else {
            friendlyMsg = parsed.error;
          }
        }
      } catch {
        // Bukan JSON error
      }

      return (
        <div className="min-h-screen bg-[#F4F6F8] flex items-center justify-center p-6">
          <div className="soft-card rounded-[22px] max-w-md w-full p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E8EDF2] text-[#34465A] flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#34465A] mb-2">
              Gangguan Memuat Tampilan
            </h2>
            <p className="text-sm text-[#647D96] leading-relaxed mb-6">
              {friendlyMsg}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
