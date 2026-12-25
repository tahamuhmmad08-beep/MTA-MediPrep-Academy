import React from 'react';
import { ACADEMY_NAME } from '../types';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('MTA MediPrep ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DBE2EC] rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-[#041B35] mb-3">{ACADEMY_NAME}</h1>
            <p className="text-[#4B6078] text-sm mb-6 leading-relaxed">
              Something interrupted this page. Please refresh to continue your MDCAT 2027 preparation smoothly.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#041B35] text-white font-semibold text-sm hover:bg-[#0B4354] transition-colors"
            >
              Reload Portal
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
