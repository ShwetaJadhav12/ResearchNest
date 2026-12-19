import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { AuthContext } from './AuthContext';
import api from '../api/axios';

const NotificationContext = createContext(null);
export const safeNotificationLink = (link) => typeof link === 'string' && /^\/(?!\/)/.test(link) && !link.includes('\\') ? link : '/dashboard';
export function NotificationProvider({ children }) {
  const { user, token } = useContext(AuthContext);
  const userId = user?._id || user?.id;
  const scope = userId ? String(userId) : null;
  const [state, setState] = useState({ scope: null, items: [], hidden: [], totalUnread: 0, loading: false, error: '', connected: false });
  const activeScope = useRef(scope);
  activeScope.current = scope;
  const key = `researchnest.notifications.hidden.${scope}`;
  function patch(next) { setState(prev => ({ ...prev, ...next })); }
  useEffect(() => {
    if (!scope || !token) { setState({ scope: null, items: [], hidden: [], totalUnread: 0, loading: false, error: '', connected: false }); return; }
    let cancelled = false;
    let requestNumber = 0;
    let hidden = [];
    try { const saved = JSON.parse(localStorage.getItem(key) || '[]'); if (Array.isArray(saved)) hidden = saved.filter(id => typeof id === 'string'); } catch { /* Ignore invalid device preferences. */ }
    setState({ scope, items: [], hidden, totalUnread: 0, loading: true, error: '', connected: false });
    async function refresh() {
      const number = ++requestNumber;
      try {
        const { data } = await api.get('/api/notifications');
        if (!cancelled && number === requestNumber) setState(prev => ({ ...prev, items: data.notifications || [], totalUnread: data.unreadCount ?? (data.notifications || []).filter(n => !n.isRead).length, loading: false, error: '' }));
      } catch {
        if (!cancelled && number === requestNumber) patch({ loading: false, error: 'We couldn’t load your notifications. Try again in a moment.' });
      }
    }
    refresh();
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', { transports: ['websocket', 'polling'], withCredentials: true });
    socket.on('connect', () => { socket.emit('join-user', scope); if (!cancelled) patch({ connected: true }); refresh(); });
    socket.on('disconnect', () => { if (!cancelled) patch({ connected: false }); });
    socket.on('notification', item => {
      if (cancelled || !item?._id) return;
      // Invalidate any older fetch so a live arrival cannot be overwritten.
      requestNumber++;
      setState(prev => ({ ...prev, items: [item, ...prev.items.filter(n => n._id !== item._id)].slice(0, 100), totalUnread: prev.totalUnread + (!item.isRead && !prev.items.some(n => n._id === item._id) ? 1 : 0), loading: false, error: '' }));
      if (user?.preferences?.realTimeAlerts !== false) toast(item.title || 'New workspace activity', { icon: '🔔', id: String(item._id) });
    });
    const interval = window.setInterval(refresh, 60000);
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => { cancelled = true; socket.disconnect(); window.clearInterval(interval); window.removeEventListener('focus', onFocus); };
  }, [scope, token, key, user?.preferences?.realTimeAlerts]);

  const current = state.scope === scope ? state : { items: [], hidden: [], totalUnread: 0, loading: Boolean(scope), error: '', connected: false };
  const items = current.items.filter(item => !item.isRead || !current.hidden.includes(String(item._id)));
  async function refresh() {
    if (!scope || !token) return;
    patch({ loading: true, error: '' });
    try { const { data } = await api.get('/api/notifications'); if (activeScope.current === scope) patch({ items: data.notifications || [], totalUnread: data.unreadCount ?? (data.notifications || []).filter(n => !n.isRead).length, loading: false }); }
    catch { if (activeScope.current === scope) patch({ loading: false, error: 'We couldn’t load your notifications. Please try again.' }); }
  }
  async function markRead(id) {
    if (!current.items.some(n => n._id === id && !n.isRead)) return;
    try {
      await api.patch(`/api/notifications/${encodeURIComponent(id)}/read`);
      if (activeScope.current === scope) setState(prev => ({ ...prev, totalUnread: Math.max(0, prev.totalUnread - (prev.items.some(n => n._id === id && !n.isRead) ? 1 : 0)), items: prev.items.map(n => n._id === id ? { ...n, isRead: true } : n) }));
    } catch { toast.error('Couldn’t mark this notification as read. Please try again.'); }
  }
  async function markAllRead() {
    const ids = new Set(current.items.map(n => n._id));
    try {
      await api.patch('/api/notifications/read-all');
      if (activeScope.current === scope) setState(prev => ({ ...prev, totalUnread: prev.items.filter(n => !ids.has(n._id) && !n.isRead).length, items: prev.items.map(n => ids.has(n._id) ? { ...n, isRead: true } : n) }));
      toast.success('All notifications marked as read');
    } catch { toast.error('Couldn’t update notifications. Please try again.'); }
  }
  function clearRead() {
    const ids = [...new Set([...current.hidden, ...current.items.filter(n => n.isRead).map(n => String(n._id))])].slice(-1000);
    try { localStorage.setItem(key, JSON.stringify(ids)); } catch { toast.error('Cleared for this session. Device storage is unavailable.'); }
    patch({ hidden: ids });
  }
  const value = { items, unreadCount: current.totalUnread || 0, loading: current.loading, error: current.error, connected: current.connected, signedIn: Boolean(scope && token), refresh, markRead, markAllRead, clearRead };
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
export function useNotifications() { return useContext(NotificationContext); }
