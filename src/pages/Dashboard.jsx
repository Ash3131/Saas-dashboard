import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiFetch from '../api';
import StatCard from '../components/StatCard';
import SignupsChart from '../components/SignupsChart';
import ActivityFeed from '../components/ActivityFeed';
import { timeAgo, errorText } from '../utils/format';
import { can } from '../utils/permissions';

function Dashboard(props) {

    // Each part of the page has its own data and its own error,
    // so one failing request never breaks the other cards.
    const [users, setUsers] = useState(null);                  // 5 newest users
    const [totalUsers, setTotalUsers] = useState(null);
    const [notifications, setNotifications] = useState(null);
    const [unread, setUnread] = useState(null);
    const [cache, setCache] = useState(null);
    const [activity, setActivity] = useState(null);
    const [signups, setSignups] = useState(null);
    const [errors, setErrors] = useState({});

    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);
    const [marking, setMarking] = useState(false);
    const [actionError, setActionError] = useState(null);

    function refresh() {
        setLoading(true);
        setErrors({});
        setActionError(null);
        setRefreshKey(key => key + 1);
    }

    useEffect(() => {
        // ignore answers that arrive after we left the page (StrictMode runs effects twice in dev)
        let ignore = false;

        // allSettled waits for all three and never throws:
        // every result says "fulfilled" or "rejected", so we can handle each one alone.
        Promise.allSettled([
            apiFetch('/users?per_page=5&sort_by=created_at&sort_order=desc'),
            apiFetch('/notifications?per_page=5'),
            apiFetch('/cache-metrics'),
            apiFetch('/activity-logs?per_page=5'),
            apiFetch('/dashboard/signups?days=7'),
        ]).then(([usersResult, notificationsResult, cacheResult, activityResult, signupsResult]) => {
            if (ignore) return;

            const ok = usersResult.status === 'fulfilled';
            setUsers(ok ? usersResult.value.data : null);
            setTotalUsers(ok ? usersResult.value.meta.total : null);

            const notificationsOk = notificationsResult.status === 'fulfilled';
            setNotifications(notificationsOk ? notificationsResult.value.data : null);
            setUnread(notificationsOk ? notificationsResult.value.meta.unread_count : null);

            setCache(cacheResult.status === 'fulfilled' ? cacheResult.value.data : null);

            setActivity(activityResult.status === 'fulfilled' ? activityResult.value.data : null);
            setSignups(signupsResult.status === 'fulfilled' ? signupsResult.value.data : null);

            setErrors({
                users: usersResult.status === 'rejected' ? usersResult.reason : null,
                notifications: notificationsResult.status === 'rejected' ? notificationsResult.reason : null,
                cache: cacheResult.status === 'rejected' ? cacheResult.reason : null,
                activity: activityResult.status === 'rejected' ? activityResult.reason : null,
                signups: signupsResult.status === 'rejected' ? signupsResult.reason : null,
            });

            setLoading(false);
        });

        return () => {
            ignore = true;
        };
    }, [refreshKey]);

    function markAllRead() {
        setMarking(true);
        setActionError(null);

        apiFetch('/notifications-read-all', { method: 'POST' })
            .then(() => refresh())
            .catch(() => setActionError('Could not mark notifications as read. Please try again.'))
            .finally(() => setMarking(false));
    }

    const firstName = props.user?.name?.split(' ')[0] || 'there';
    const newest = users && users.length > 0 ? users[0] : null;
    const canViewUsers = can(props.user, 'view_users');

    return (
        <div className={loading ? 'dashboard dash-loading' : 'dashboard'}>

            {/* ---------- Welcome banner ---------- */}
            <div className="dash-hero">
                <div>
                    <h2>Welcome back, <span className="accent">{firstName}</span></h2>
                    <p>Here is what is happening in your workspace.</p>
                </div>
                <div className="dash-hero-actions">
                    <button className="btn-secondary" onClick={refresh} disabled={loading}>
                        Refresh
                    </button>
                    {canViewUsers && <Link className="btn-success dash-link" to="/users">Manage users</Link>}
                </div>
            </div>

            {/* ---------- Number cards ---------- */}
            <div className="dash-stats">
                <StatCard
                    dark
                    label="Total users"
                    value={totalUsers}
                    hint="Everyone you have access to"
                    loading={loading}
                    error={errorText(errors.users)}
                />
                <StatCard
                    label="Unread notifications"
                    value={unread}
                    hint="Alerts waiting for you"
                    loading={loading}
                    error={errorText(errors.notifications)}
                />
                <StatCard
                    label="Cache hit ratio"
                    value={cache ? `${cache.hit_ratio}%` : null}
                    hint={cache ? `${cache.hit} hits, ${cache.miss} misses` : 'Served from cache vs database'}
                    loading={loading}
                    error={errorText(errors.cache)}
                />
                <StatCard
                    small
                    label="Newest member"
                    value={newest ? newest.name : null}
                    hint={
                        newest
                            ? `Joined ${timeAgo(newest.created_at)}`
                            : loading
                                ? 'Loading…'
                                : errors.users
                                    ? 'Could not load users'
                                    : 'No users yet'
                    }
                    loading={loading}
                    error={errorText(errors.users)}
                />
            </div>

            {/* ---------- Two lists side by side ---------- */}
            <div className="dash-panels">

                <div className="dash-card dash-panel">
                    <div className="dash-panel-head">
                        <h3>Recently joined</h3>
                        {canViewUsers && <Link to="/users">View all</Link>}
                    </div>

                    {errors.users ? (
                        <p className="dash-empty">Could not load users ({errorText(errors.users).toLowerCase()}).</p>
                    ) : users === null ? (
                        <p className="dash-empty">Loading…</p>
                    ) : users.length === 0 ? (
                        <p className="dash-empty">No users yet.</p>
                    ) : (
                        <ul className="dash-list">
                            {users.map((user) => (
                                <li key={user.id}>
                                    <span className="dash-avatar">{user.name.charAt(0).toUpperCase()}</span>
                                    <div className="dash-list-main">
                                        <span className="dash-list-title">{user.name}</span>
                                        <span className="dash-list-sub">{user.email}</span>
                                    </div>
                                    <span className="dash-time">{timeAgo(user.created_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="dash-card dash-panel">
                    <div className="dash-panel-head">
                        <h3>
                            Notifications
                            {unread > 0 && <span className="dash-badge">{unread}</span>}
                        </h3>
                        <button
                            className="btn-secondary"
                            onClick={markAllRead}
                            disabled={marking || loading || !unread}
                        >
                            Mark all read
                        </button>
                    </div>

                    {actionError && <p className="dash-error">{actionError}</p>}

                    {errors.notifications ? (
                        <p className="dash-empty">Could not load notifications ({errorText(errors.notifications).toLowerCase()}).</p>
                    ) : notifications === null ? (
                        <p className="dash-empty">Loading…</p>
                    ) : notifications.length === 0 ? (
                        <p className="dash-empty">You are all caught up.</p>
                    ) : (
                        <ul className="dash-list">
                            {notifications.map((item) => (
                                <li key={item.id} className={item.read ? 'dash-read' : 'dash-unread'}>
                                    <span className="dash-dot" />
                                    <div className="dash-list-main">
                                        <span className="dash-list-title">{item.message || 'Notification'}</span>
                                    </div>
                                    <span className="dash-time">{timeAgo(item.created_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

            </div>

            {/* ---------- Signups chart + activity feed ---------- */}
            <div className="dash-panels">
                <SignupsChart days={signups} loading={loading} error={errors.signups} />
                <ActivityFeed items={activity} loading={loading} error={errors.activity} canViewAll={can(props.user, 'view_activity_logs')} />
            </div>

        </div>
    );
}

export default Dashboard;
