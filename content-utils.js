/* Shared by the website and editor. Undated entries retain their existing order. */
window.FoasContent = {
  sortEvents(posts) {
    return [...posts].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  },
  groupEvents(posts, now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now);
    const field = type => parts.find(part => part.type === type).value;
    const today = [field('year'), field('month'), field('day')].join('-');
    const isUpcoming = post => post.date && post.date >= today;
    return {
      upcoming: posts.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date)),
      previous: this.sortEvents(posts.filter(post => !isUpcoming(post)))
    };
  },
  dateLabel(value) {
    if (!value) return '';
    const date = new Date(value + 'T12:00:00');
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'});
  }
};
