import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, CheckCheck, ArrowRight, X } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import NotificationList from './NotificationList';

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const { unreadCount, markAllRead, signedIn } = useNotifications();
  const ref = useRef(null);
  const trigger = useRef(null);
  const location = useLocation();
  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    function outside(event) { if (ref.current && !ref.current.contains(event.target)) setOpen(false); }
    function escape(event) { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } }
    if (open) { document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape); }
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <div ref={ref} className="relative">
    <button ref={trigger} type="button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={open} aria-controls="notification-popover" onClick={() => setOpen(!open)} className="rn-notification-trigger"><Bell size={19} />{unreadCount > 0 && <span>{unreadCount > 99 ? '99+' : unreadCount}</span>}</button>
    {open && <section id="notification-popover" aria-label="Notifications" className="rn-notification-popover">
      <div className="rn-notification-popover-header"><h2>Notifications {unreadCount > 0 && <span>{unreadCount}</span>}</h2><button type="button" aria-label="Close notifications" onClick={() => { setOpen(false); trigger.current?.focus(); }}><X size={17} /></button></div>
      {signedIn && unreadCount > 0 && <div className="px-4 py-2"><button type="button" className="rn-text-action" onClick={markAllRead}><CheckCheck size={15} />Mark all read</button></div>}
      <div className="rn-notification-scroll"><NotificationList limit={6} onNavigate={() => setOpen(false)} /></div>
      <Link to="/notifications" onClick={() => setOpen(false)} className="rn-notification-view-all">Open notification inbox<ArrowRight size={15} /></Link>
    </section>}
  </div>;
}
