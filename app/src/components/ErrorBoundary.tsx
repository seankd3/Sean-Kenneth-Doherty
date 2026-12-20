'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="page-column flex min-h-screen flex-col justify-center bg-canvas py-24 text-ink">
          <h1 className="text-display">Something went wrong</h1>
          <p className="mt-4 max-w-prose text-body text-ink-quiet">Refresh the page to try again.</p>
          <div className="mt-8">
            <button type="button" onClick={() => window.location.reload()} className="button-primary">
              Refresh page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
