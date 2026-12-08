import React from 'react';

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
      errorMessage: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('CYBER TRONIC ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface p-6">
          <div className="max-w-lg w-full rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-6 flex flex-col gap-4">
            <h1 className="font-headline text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              The application encountered an unexpected error. Please reload or return to the homepage.
            </p>
            <pre className="text-xs font-mono p-3 rounded bg-light-surface-container dark:bg-dark-surface-container overflow-auto max-h-40">
              {this.state.errorMessage}
            </pre>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-full bg-accent text-on-accent text-sm font-semibold"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-sm font-medium"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
