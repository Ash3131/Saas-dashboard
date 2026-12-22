// "5 min ago", "2 d ago" ... falls back to a normal date after a month
export function timeAgo(dateString) {
    const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);

    if (Number.isNaN(seconds)) return '';
    if (seconds < 60) return 'just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ago`;

    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} d ago`;

    return new Date(dateString).toLocaleDateString(undefined, {
        day: 'numeric', month: 'short', year: 'numeric'
    });
}

// A failed request becomes a short word for the card
export function errorText(error) {
    if (!error) return null;
    return error.status === 403 ? 'No access' : 'Unavailable';
}
