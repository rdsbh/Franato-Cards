import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Erro inesperado ao carregar a aplicação.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#111215] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl bg-[#18191F] border border-white/10 p-6 space-y-4">
            <h1 className="font-display text-xl font-bold">
              Ocorreu um problema ao carregar os dados
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Verifique sua conexão ou permissões de acesso e tente recarregar a página.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#C80711] text-sm font-semibold text-white cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
