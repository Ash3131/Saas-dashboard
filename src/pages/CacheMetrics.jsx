import { useState, useEffect } from 'react';
import apiFetch from '../api';

function CacheMetrics() {

    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    function refresh() {
        setLoading(true);
        setError(null);
        setRefreshKey(key => key + 1);
    }

    useEffect(() => {
        // ignore stale responses (StrictMode runs effects twice in dev)
        let ignore = false;

        apiFetch('/cache-metrics')
            .then(data => {
                if (!ignore) {
                    setMetrics(data.data);
                }
            })
            .catch(error => {
                if (!ignore) {
                    setError(error);
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false);
                }
            });

        return () => {
            ignore = true;
        };
    }, [refreshKey]);

    return (
        <div className="cache-metrics">

            <div className="cache-head">
                <div>
                    <h2>Cache <span className="accent">Metrics</span></h2>
                    <p>Live cache performance for user data.</p>
                </div>
                <button
                    className="btn-primary"
                    onClick={refresh}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="cache-state cache-loading">Loading cache metrics…</div>
            ) : error ? (
                <div className="cache-state cache-error">
                    <p>Could not load cache metrics: {error.message}</p>
                    <button
                        className="btn-primary"
                        onClick={refresh}
                    >
                        Try again
                    </button>
                </div>
            ) : metrics ? (
                <>
                    <div className="cache-summary">
                        <div className="cache-summary-top">
                            <span className="cache-summary-label">Hit ratio</span>
                            <span className="cache-summary-value">
                                {metrics.hit_ratio}<span className="cache-summary-unit">%</span>
                            </span>
                        </div>

                        <div
                            className="cache-bar"
                            role="progressbar"
                            aria-valuenow={metrics.hit_ratio}
                            aria-valuemin="0"
                            aria-valuemax="100"
                        >
                            <div
                                className="cache-bar-fill"
                                style={{ width: `${metrics.hit_ratio}%` }}
                            />
                        </div>

                        <p className="cache-summary-note">
                            {metrics.total > 0
                                ? `${metrics.hit} hits out of ${metrics.total} total cache lookups`
                                : 'No cache lookups recorded yet'}
                        </p>
                    </div>

                    <div className="cache-grid">
                        <div className="cache-stat cache-stat-hit">
                            <span className="cache-stat-label">Hits</span>
                            <span className="cache-stat-value">{metrics.hit}</span>
                            <span className="cache-stat-hint">Served from cache</span>
                        </div>

                        <div className="cache-stat cache-stat-miss">
                            <span className="cache-stat-label">Misses</span>
                            <span className="cache-stat-value">{metrics.miss}</span>
                            <span className="cache-stat-hint">Loaded from database</span>
                        </div>

                        <div className="cache-stat cache-stat-total">
                            <span className="cache-stat-label">Total lookups</span>
                            <span className="cache-stat-value">{metrics.total}</span>
                            <span className="cache-stat-hint">Hits + misses</span>
                        </div>
                    </div>
                </>
            ) : null}

        </div>
    );
}

export default CacheMetrics;
