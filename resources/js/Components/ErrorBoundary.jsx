import { Component } from 'react';
import i18n from '@/i18n';

/**
 * Top-level error boundary. Wraps the page content inside AppLayout so a
 * crash in one page shows a visible message instead of a blank screen.
 * The shell (sidebar, topbar, player) keeps working.
 */
export class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        // Keep the real cause visible in the console for debugging.
        console.error('Page crashed inside ErrorBoundary:', error, info?.componentStack);
    }

    render() {
        if (this.state.error) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center" role="alert">
                    <h2 className="text-lg font-semibold text-text">{i18n.t('errors.boundaryTitle')}</h2>
                    <p className="text-sm text-muted-foreground max-w-md break-words">
                        {this.state.error?.message || i18n.t('errors.boundaryMessage')}
                    </p>
                    <button
                        type="button"
                        onClick={() => this.setState({ error: null })}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-fg hover:bg-primary/90 transition-colors"
                    >
                        {i18n.t('errors.boundaryRetry')}
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
