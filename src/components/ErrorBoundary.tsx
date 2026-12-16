import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ServerErrorPage } from '../pages/ServerErrorPage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      // The error page already tells visitors what to do, so only show the cause in development.
      errorMessage: import.meta.env.PROD ? '' : error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error boundary caught an error:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ServerErrorPage
          standalone
          errorDetail={this.state.errorMessage}
        />
      );
    }

    return this.props.children;
  }
}
