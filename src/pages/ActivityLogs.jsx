import { useState, useEffect } from 'react';
import apiFetch from '../api';
import { timeAgo } from '../utils/format';

const ACTIONS = ['created', 'updated', 'deleted'];
const ACTION_LABELS = {
    created: 'Created',
    updated: 'Updated',
    deleted: 'Deleted',
};

function getToday() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
}

function ActivityLogs() {
    const today = getToday();
    const [logs, setLogs] = useState([]);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    // Inputs in the form. They become "filters" only when Apply is clicked.
    const [searchInput, setSearchInput] = useState('');
    const [actionInput, setActionInput] = useState('');
    const [fromInput, setFromInput] = useState('');
    const [toInput, setToInput] = useState('');

    const [filters, setFilters] = useState({ search: '', action: '', from: '', to: '' });

    function applyFilters(event) {
        event.preventDefault();
        setLoading(true);
        setError(null);
        setPage(1);
        setFilters({
            search: searchInput.trim(),
            action: actionInput,
            from: fromInput,
            to: toInput,
        });
    }

    function clearFilters() {
        setLoading(true);
        setError(null);
        setPage(1);
        setSearchInput('');
        setActionInput('');
        setFromInput('');
        setToInput('');
        setFilters({ search: '', action: '', from: '', to: '' });
    }

    function goToPage(nextPage) {
        setLoading(true);
        setError(null);
        setPage(nextPage);
    }

    function refresh() {
        setLoading(true);
        setError(null);
        setRefreshKey(key => key + 1);
    }

    useEffect(() => {
        // ignore answers that arrive after filters/page changed again
        let ignore = false;

        const params = new URLSearchParams({ page, per_page: 10 });

        if (filters.search) params.set('search', filters.search);
        if (filters.action) params.set('action', filters.action);
        if (filters.from) params.set('from', filters.from);
        if (filters.to) params.set('to', filters.to);

        apiFetch(`/activity-logs?${params}`)
            .then(data => {
                if (ignore) return;
                setLogs(data.data);
                setMeta(data.meta);
            })
            .catch(error => {
                if (ignore) return;
                setError(error);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [page, filters, refreshKey]);

    const hasActiveFilters = filters.search || filters.action || filters.from || filters.to;

    return (
        <div className="logs-page">

            <div className="logs-head">
                <div>
                    <h2>Activity <span className="accent">Logs</span></h2>
                    <p>Audit trail of changes made in your workspace.</p>
                </div>
                <button
                    className="btn-primary"
                    onClick={refresh}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            <form className="logs-filters" onSubmit={applyFilters}>
                <div className="logs-filter-field logs-filter-search">
                    <label htmlFor="logs-search">Search</label>
                    <input
                        id="logs-search"
                        className="form-input"
                        type="text"
                        placeholder="Name, email or ID..."
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                    />
                </div>

                <div className="logs-filter-field">
                    <label htmlFor="logs-action">Action</label>
                    <select
                        id="logs-action"
                        className="form-input"
                        value={actionInput}
                        onChange={(event) => setActionInput(event.target.value)}
                    >
                        <option value="">All actions</option>
                        {ACTIONS.map(action => (
                            <option key={action} value={action}>{ACTION_LABELS[action]}</option>
                        ))}
                    </select>
                </div>

                <div className="logs-filter-field">
                    <label htmlFor="logs-from">From</label>
                    <input
                        id="logs-from"
                        className="form-input"
                        type="date"
                        max={toInput && toInput <= today ? toInput : today}
                        value={fromInput}
                        onChange={(event) => setFromInput(event.target.value)}
                    />
                </div>

                <div className="logs-filter-field">
                    <label htmlFor="logs-to">To</label>
                    <input
                        id="logs-to"
                        className="form-input"
                        type="date"
                        min={fromInput || undefined}
                        max={today}
                        value={toInput}
                        onChange={(event) => setToInput(event.target.value)}
                    />
                </div>

                <div className="logs-filter-actions">
                    <button type="submit" className="btn-primary" disabled={loading}>
                        Apply
                    </button>
                    <button type="button" className="btn-secondary" onClick={clearFilters}>
                        Clear
                    </button>
                </div>
            </form>

            {loading && logs.length === 0 ? (
                <div className="logs-state logs-loading">Loading activity logs…</div>
            ) : error ? (
                <div className="logs-state logs-error">
                    <p>Could not load activity logs: {error.message}</p>
                    <button className="btn-primary" onClick={refresh}>Try again</button>
                </div>
            ) : logs.length === 0 ? (
                <div className="logs-state">
                    {hasActiveFilters
                        ? 'No activity logs match these filters.'
                        : 'No activity yet. Add or edit a user to see it here.'}
                </div>
            ) : (
                <div>
                    <div className="logs-summary">
                        {meta?.total ?? 0} result{meta?.total === 1 ? '' : 's'}
                        {hasActiveFilters ? ' with current filters' : ''}
                    </div>

                    <div className="logs-table-wrap">
                        <table className={loading ? 'table logs-table loading' : 'table logs-table'}>
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Actor</th>
                                    <th>Action</th>
                                    <th>Subject</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map(log => (
                                    <tr key={log.id}>
                                        <td title={new Date(log.created_at).toLocaleString()}>
                                            {timeAgo(log.created_at)}
                                        </td>
                                        <td>{log.actor || 'System'}</td>
                                        <td>
                                            <span className={`log-action log-action-${log.action}`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="log-subject">
                                                <span className="log-subject-title">
                                                    {log.label || log.subject}
                                                </span>
                                                {log.label && (
                                                    <span className="log-subject-sub">{log.subject}</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="pagination">
                        <button
                            className="btn-primary"
                            disabled={loading || page === 1}
                            onClick={() => goToPage(page - 1)}
                        >
                            Previous
                        </button>

                        <span>Page {meta?.current_page} of {meta?.last_page}</span>

                        <button
                            className="btn-primary"
                            disabled={loading || page === meta?.last_page}
                            onClick={() => goToPage(page + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ActivityLogs;
