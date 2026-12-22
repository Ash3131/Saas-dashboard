// One number card. Used several times on the Dashboard, so it lives in its own file.
//
// props:
//   label   - small title, e.g. "Total users"
//   value   - what to show big. null means "not loaded yet"
//   hint    - small grey line under the value
//   loading - true while the first request is running (shows a grey shimmer)
//   error   - short text if this card's request failed (shown instead of the value)
//   dark    - true for the dark navy version
//   small   - true for text values (like a name) so they use a smaller font
function StatCard(props) {

    const classes = ['dash-card', 'dash-stat'];
    if (props.dark) classes.push('dash-stat-dark');

    let valueArea;
    if (props.error) {
        valueArea = <span className="dash-value dash-value-error">{props.error}</span>;
    } else if (props.value === null || props.value === undefined) {
        valueArea = props.loading
            ? <span className="dash-skeleton" />
            : <span className="dash-value dash-value-muted">–</span>;
    } else {
        valueArea = (
            <span className={props.small ? 'dash-value dash-value-small' : 'dash-value'}>
                {props.value}
            </span>
        );
    }

    return (
        <div className={classes.join(' ')}>
            <span className="dash-label">{props.label}</span>
            {valueArea}
            <span className="dash-hint">{props.hint}</span>
        </div>
    );
}

export default StatCard;
