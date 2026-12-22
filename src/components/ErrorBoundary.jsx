import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi gangguan pada tampilan aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container page-center">
          <div className="card">
            <h2>Terjadi Kendala Aplikasi</h2>
            <p className="muted">{this.state.message}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.assign('/')}
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}