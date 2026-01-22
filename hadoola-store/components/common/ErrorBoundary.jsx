"use client";

import React from "react";

/**
 * ErrorBoundary - Catches JavaScript errors in child components
 * and displays a fallback UI instead of crashing the whole app.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so next render shows fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("ErrorBoundary caught an error:", error, errorInfo);
    }
    
    // Store error info for display
    this.setState({ errorInfo });

    // TODO: Send to error tracking service (Sentry, etc.)
    // if (typeof window !== 'undefined' && window.Sentry) {
    //   window.Sentry.captureException(error, { extra: errorInfo });
    // }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <div className="error-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 className="error-title">Something went wrong</h2>
            <p className="error-message">
              We apologize for the inconvenience. Please try again.
            </p>
            <div className="error-actions">
              <button
                onClick={this.handleRetry}
                className="tf-btn btn-fill animate-hover-btn"
              >
                Try Again
              </button>
              <button
                onClick={() => (window.location.href = "/")}
                className="tf-btn btn-outline animate-hover-btn"
              >
                Go to Home
              </button>
            </div>
            {process.env.NODE_ENV === "development" && this.state.error && (
              <details className="error-details">
                <summary>Error Details (Development Only)</summary>
                <pre>{this.state.error.toString()}</pre>
                {this.state.errorInfo && (
                  <pre>{this.state.errorInfo.componentStack}</pre>
                )}
              </details>
            )}
          </div>

          <style jsx>{`
            .error-boundary {
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 400px;
              padding: 40px 20px;
            }
            .error-boundary-content {
              text-align: center;
              max-width: 500px;
            }
            .error-icon {
              color: #dc3545;
              margin-bottom: 20px;
            }
            .error-title {
              font-size: 24px;
              font-weight: 600;
              margin-bottom: 12px;
              color: #1a1a1a;
            }
            .error-message {
              color: #666;
              margin-bottom: 24px;
              line-height: 1.6;
            }
            .error-actions {
              display: flex;
              gap: 12px;
              justify-content: center;
              flex-wrap: wrap;
            }
            .error-details {
              margin-top: 24px;
              text-align: left;
              background: #f8f9fa;
              padding: 16px;
              border-radius: 8px;
              font-size: 12px;
            }
            .error-details summary {
              cursor: pointer;
              font-weight: 600;
              margin-bottom: 8px;
            }
            .error-details pre {
              overflow-x: auto;
              white-space: pre-wrap;
              word-wrap: break-word;
              margin: 8px 0;
              color: #dc3545;
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Functional wrapper for ErrorBoundary with reset capability
 */
export function withErrorBoundary(Component, fallback = null) {
  return function WrappedComponent(props) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

export default ErrorBoundary;
