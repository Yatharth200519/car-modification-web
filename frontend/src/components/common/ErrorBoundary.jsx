import React from 'react';
import { AlertTriangle, RefreshCw, Terminal } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] 💥 Caught runtime error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      const { fallbackTitle = '3D Studio Rendering Notice', isCanvasOnly = false } = this.props;
      const errorMessage = this.state.error?.message || String(this.state.error || 'Unknown runtime error');

      if (isCanvasOnly) {
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-carbon-950 p-6 select-none z-10">
            <div className="max-w-md w-full bg-carbon-900/95 border border-red-500/40 rounded-2xl p-6 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-4 text-red-400">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>

              <h2 className="text-base font-bold text-white tracking-wide uppercase mb-1">
                {fallbackTitle}
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                The 3D graphics pipeline encountered an unexpected condition. The UI controls remain active.
              </p>

              <div className="w-full bg-carbon-950/80 border border-white/5 rounded-xl p-3 mb-5 text-left overflow-x-auto">
                <div className="flex items-center space-x-1.5 text-[10px] text-red-400 font-mono font-bold mb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>ERROR DIAGNOSTIC</span>
                </div>
                <div className="text-xs text-slate-300 font-mono break-words">
                  {errorMessage}
                </div>
              </div>

              <div className="flex items-center space-x-3 w-full">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
                >
                  Retry Render
                </button>
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold text-carbon-950 bg-gradient-to-r from-tuner-neon via-cyan-400 to-tuner-neon shadow-[0_0_15px_rgba(0,240,255,0.4)] hover:shadow-[0_0_25px_rgba(0,240,255,0.7)] transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reload Studio</span>
                </button>
              </div>
            </div>
          </div>
        );
      }

      // Top-level root fallback
      return (
        <div className="w-full h-[100dvh] bg-carbon-950 flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="max-w-lg w-full bg-carbon-900 border border-red-500/40 rounded-3xl p-8 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-red-500/20 border border-red-500 flex items-center justify-center mx-auto mb-4 text-red-400">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <h1 className="text-xl font-bold tracking-wider uppercase mb-2">
              {fallbackTitle}
            </h1>
            <p className="text-sm text-slate-400 mb-6">
              A runtime exception prevented the automotive studio from initializing.
            </p>

            <div className="w-full bg-carbon-950 border border-white/10 rounded-2xl p-4 mb-6 text-left overflow-auto max-h-48 font-mono text-xs text-red-300">
              {errorMessage}
            </div>

            <button
              type="button"
              onClick={this.handleReload}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide text-carbon-950 bg-gradient-to-r from-tuner-neon to-cyan-400 hover:shadow-[0_0_20px_rgba(0,240,255,0.6)] transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Studio</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
