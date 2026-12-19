import { Link } from 'react-router-dom';
import { Bell, FilePlus, MessageSquare, UserPlus, TrendingUp, ArrowUpRight, LoaderCircle } from 'lucide-react';
import { safeNotificationLink, useNotifications } from '../../contexts/NotificationContext';
const icons = { paper_added: FilePlus, discussion_posted: MessageSquare, collaborator_invited: UserPlus, member_joined: UserPlus, progress_updated: TrendingUp };
export default function NotificationList({ unreadOnly = false, limit, onNavigate }) {
  const { items, unreadCount, loading, error, signedIn, refresh, markRead } = useNotifications();
  const filtered = items.filter(n => !unreadOnly || !n.isRead);
  const displayed = limit ? filtered.slice(0, limit) : filtered;
  if (!signedIn) return <div className="rn-notification-empty"><Bell size={28} /><h3>Your research, in the loop.</h3><p>Sign in to see invitations, new papers, and updates from your workspaces.</p><Link to="/login" onClick={onNavigate} className="rn-primary-link">Sign in<ArrowUpRight size={15} /></Link></div>;
  if (loading && !items.length) return <div role="status" className="rn-notification-empty"><LoaderCircle size={24} className="animate-spin" /><p>Loading your updates…</p></div>;
  if (error) return <div role="alert" className="rn-notification-error"><p>{error}</p><button onClick={refresh} type="button">Try again</button></div>;
  if (!displayed.length) return <div className="rn-notification-empty"><Bell size={28} /><h3>{unreadOnly ? unreadCount > 0 ? 'No unread items in this view.' : 'You’re all caught up.' : 'A quiet moment for research.'}</h3><p>{unreadOnly ? unreadCount > 0 ? 'Older unread updates may exist. Mark all read to clear your unread count.' : 'No unread notifications. Your next update will appear here.' : 'Invitations, papers, and conversations from your workspaces will appear here.'}</p></div>;
  return <ul className="rn-notification-list">{displayed.map(n => {
    const Icon = icons[n.type] || Bell;
    const date = new Date(n.createdAt);
    return <li key={n._id} className={!n.isRead ? 'rn-notification-unread' : ''}>
      <Link to={safeNotificationLink(n.link)} onClick={() => { markRead(n._id); onNavigate?.(); }} className="rn-notification-item">
        <span className="rn-notification-icon"><Icon size={18} /></span>
        <span className="min-w-0 flex-1"><span className="rn-notification-title">{n.title}</span><span className="rn-notification-message">{n.message}</span><time dateTime={Number.isNaN(date.getTime()) ? undefined : date.toISOString()}>{Number.isNaN(date.getTime()) ? 'Recent' : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</time></span>
        {!n.isRead && <span className="rn-unread-dot" aria-label="Unread" />}
      </Link>
    </li>;
  })}</ul>;
}
