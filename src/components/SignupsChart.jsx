import { errorText } from '../utils/format';

function SignupsChart(props) {
    const days = props.days;
    const max = days && days.length
        ? Math.max(1, ...days.map(day => day.count))
        : 1;
    const total = days ? days.reduce((sum, day) => sum + day.count, 0) : 0;

    return (
        <div className="dash-card dash-panel">
            <div className="dash-panel-head">
                <h3>New signups</h3>
                {days && (
                    <span className="dash-chart-meta">
                        {total} in the last {days.length} days
                    </span>
                )}
            </div>

            {props.error ? (
                <p className="dash-empty">Could not load signups ({errorText(props.error).toLowerCase()}).</p>
            ) : props.loading && !days ? (
                <p className="dash-empty">Loading…</p>
            ) : days && days.length ? (
                <div className="dash-chart-bars" role="img" aria-label="Signups per day">
                    {days.map(day => (
                        <div
                            className="dash-chart-col"
                            key={day.date}
                            title={`${day.date}: ${day.count} ${day.count === 1 ? 'signup' : 'signups'}`}
                        >
                            <span className="dash-chart-count">{day.count > 0 ? day.count : ''}</span>
                            <div className="dash-chart-track">
                                {day.count > 0 && (
                                    <div
                                        className="dash-chart-bar"
                                        style={{ height: `${(day.count / max) * 100}%` }}
                                    />
                                )}
                            </div>
                            <span className="dash-chart-label">{day.label}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="dash-empty">No signup data yet.</p>
            )}
        </div>
    );
}

export default SignupsChart;
