import { Link } from 'react-router-dom';
import { timeAgo, errorText } from '../utils/format';

function ActivityFeed(props) {
    return (
        <div className="dash-card dash-panel">
            <div className="dash-panel-head">
                <h3>Recent activity</h3>
                {props.canViewAll && <Link to="/activity-logs">View all</Link>}
            </div>

            {props.error ? (
                <p className="dash-empty">Could not load activity ({errorText(props.error).toLowerCase()}).</p>
            ) : props.items === null ? (
                <p className="dash-empty">{props.loading ? 'Loading…' : 'No activity yet.'}</p>
            ) : props.items.length === 0 ? (
                <p className="dash-empty">No activity yet. Add or edit a user to see it here.</p>
            ) : (
                <ul className="dash-list">
                    {props.items.map(item => (
                        <li key={item.id}>
                            <span className="dash-avatar">
                                {item.actor ? item.actor.charAt(0).toUpperCase() : '?'}
                            </span>
                            <div className="dash-list-main">
                                <span className="dash-list-title">
                                    {item.actor || 'System'} {item.action} {item.label || item.subject}
                                </span>
                                {item.label && (
                                    <span className="dash-list-sub">{item.subject}</span>
                                )}
                            </div>
                            <span className="dash-time">{timeAgo(item.created_at)}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default ActivityFeed;
