// src/components/AppErrorBoundary.tsx
import React from 'react';

type State = { error: Error | null };

export default class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Optional: log to your telemetry
    // console.error('App error boundary:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="p-6 text-sm">
          <h1 className="text-xl font-semibold text-red-600">App error</h1>
          <pre className="mt-3 p-3 rounded bg-red-50 text-red-800 overflow-auto">
            {String(this.state.error?.message || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
