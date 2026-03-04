import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

const errorTexts: Record<string, { title: string; fallbackMsg: string; reload: string }> = {
  en: { title: 'Something went wrong', fallbackMsg: 'An unexpected error occurred', reload: 'Reload Page' },
  ru: { title: 'Что-то пошло не так', fallbackMsg: 'Произошла непредвиденная ошибка', reload: 'Перезагрузить' },
  es: { title: 'Algo sali\u00f3 mal', fallbackMsg: 'Ocurri\u00f3 un error inesperado', reload: 'Recargar p\u00e1gina' },
  pl: { title: 'Co\u015b posz\u0142o nie tak', fallbackMsg: 'Wyst\u0105pi\u0142 nieoczekiwany b\u0142\u0105d', reload: 'Prze\u0142aduj stron\u0119' },
};

function getErrorTexts() {
  const lang = (typeof navigator !== 'undefined' ? navigator.language : 'en').slice(0, 2).toLowerCase();
  return errorTexts[lang] || errorTexts.en;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const t = getErrorTexts();

      return (
        <div className="flex items-center justify-center h-full bg-gray-50 dark:bg-gray-900">
          <div className="text-center p-8">
            <div className="text-red-500 text-4xl mb-4">&#x26A0;&#xFE0F;</div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {t.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {this.state.error?.message || t.fallbackMsg}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {t.reload}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
