import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, RefreshCw, Trash2, Settings } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import NotificationList from '../../components/common/NotificationList';
import { useNotifications } from '../../contexts/NotificationContext';
export default function Notifications() {
  const [filter, setFilter] = useState('all');
  const { unreadCount, items, loading, signedIn, markAllRead, clearRead, refresh, connected } = useNotifications();
  return <div className="min-h-screen bg-bg"><Navbar /><main className="rn-inbox mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <div className="rn-inbox-heading"><div><span className="rn-section-kicker">STAY IN THE LOOP</span><h1>Notifications</h1><p>A little less noise. Everything that matters to your research.</p></div><Link to="/settings" className="rn-secondary-link"><Settings size={16} />Settings</Link></div>
    <section className="rn-inbox-card" aria-label="Notification inbox"><div className="rn-inbox-toolbar"><div className="rn-inbox-tabs"><button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All updates</button><button type="button" aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>Unread<span>{unreadCount}</span></button></div>{signedIn && <div className="rn-inbox-actions"><button type="button" onClick={refresh} disabled={loading} aria-label="Refresh notifications"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button><button type="button" onClick={markAllRead} disabled={!unreadCount}><CheckCheck size={16} />Mark all read</button><button type="button" onClick={clearRead} disabled={!items.some(n => n.isRead)} title="Hide read notifications on this device"><Trash2 size={15} />Clear read</button></div>}</div>
    <NotificationList unreadOnly={filter === 'unread'} />
    <div className="rn-inbox-footer"><span>{signedIn ? connected ? 'Connected · Updates arrive automatically' : 'Checking for updates every minute' : 'Your workspace activity, together in one place.'}</span>{signedIn && <span>Cleared items are hidden on this device.</span>}</div></section>
  </main></div>;
}
