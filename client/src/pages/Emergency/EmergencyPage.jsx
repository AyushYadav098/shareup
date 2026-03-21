import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header/Header';
import './EmergencyPage.css';

const VAPID_PUBLIC = 'BHaN4K_kWbsgWUnmcV8PaTCcYZCKIe1hszs-fb4f5snSOtoCyJXtBDVZ7WYiQzky3cyxsuLzNdzGxf_Kp7Sh-CU'; // paste your public key

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}

export default function EmergencyPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [notifStatus, setNotifStatus] = useState('default'); // default | granted | denied
  const [form, setForm] = useState({ title: '', description: '', phone: user?.mobile || '' });

  // Register service worker + subscribe to push
  const subscribeToPush = async () => {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        toast.error('Push notifications not supported in this browser');
        return;
      }
      const permission = await Notification.requestPermission();
      setNotifStatus(permission);
      if (permission !== 'granted') {
        toast.error('Please allow notifications to get emergency alerts');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      const subscription = existing || await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC),
      });
      await axios.post('/api/emergency/subscribe', { subscription });
      toast.success('🔔 Emergency alerts enabled!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to enable notifications');
    }
  };

  // Check notification permission on load
  useEffect(() => {
    if ('Notification' in window) setNotifStatus(Notification.permission);
    fetchEmergencies();
  }, []);

  // Auto-subscribe if permission already granted
  useEffect(() => {
    if (notifStatus === 'granted') subscribeToPush();
  }, []);

  const fetchEmergencies = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/emergency');
      setEmergencies(data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.description || !form.phone) {
      toast.error('Fill all fields'); return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/emergency', form);
      setEmergencies(p => [data, ...p]);
      setForm({ title: '', description: '', phone: user?.mobile || '' });
      setShowForm(false);
      toast.success('🚨 Emergency posted! All users notified.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this emergency request?')) return;
    try {
      await axios.delete(`/api/emergency/${id}`);
      setEmergencies(p => p.filter(e => e._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const timeAgo = t => {
    const s = Math.floor((Date.now() - new Date(t)) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
  };

  return (
    <div className="emergency-page">
      <Header />
      <main className="emergency-main">

        {/* Header */}
        <div className="emergency-header">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <div className="emergency-title-wrap">
            <h1 className="emergency-title">🚨 Emergency</h1>
            <p className="emergency-sub">Urgent help needed? Post here — all users get notified instantly.</p>
          </div>
          {/* Notification bell */}
          <button
            className={`notif-btn ${notifStatus === 'granted' ? 'notif-on' : ''}`}
            onClick={subscribeToPush}
          >
            {notifStatus === 'granted' ? '🔔 Alerts ON' : '🔕 Enable Alerts'}
          </button>
        </div>

        {/* Post Emergency Button */}
        <button className="post-emergency-btn" onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Cancel' : '🚨 Post Emergency Request'}
        </button>

        {/* Form */}
        {showForm && (
          <form className="emergency-form" onSubmit={handleSubmit}>
            <div className="emergency-form-title">⚠️ Describe your emergency</div>
            <div className="input-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm(p => ({...p, title: e.target.value}))}
                placeholder="e.g. Need medicine urgently, Locked out of room..." />
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
                placeholder="Describe what you need and where you are..." rows={3} />
            </div>
            <div className="input-group">
              <label>Contact Number</label>
              <input value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))}
                placeholder="Your phone number" />
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #8B1A1A, #D64E4E)' }}>
              {submitting ? 'POSTING...' : '🚨 SEND ALERT TO ALL USERS'}
            </button>
          </form>
        )}

        {/* Feed */}
        <div className="emergency-feed">
          {loading ? (
            <div className="feed-loading">Loading...</div>
          ) : emergencies.length === 0 ? (
            <div className="feed-empty">
              <div style={{ fontSize: 48 }}>✅</div>
              <div>No emergencies right now. Stay safe!</div>
            </div>
          ) : (
            emergencies.map(em => (
              <div key={em._id} className={`emergency-card ${em.resolved ? 'resolved' : ''}`}>
                <div className="ecard-top">
                  <div className="ecard-badge">🚨 EMERGENCY</div>
                  <span className="ecard-time">{timeAgo(em.createdAt)}</span>
                </div>
                <h3 className="ecard-title">{em.title}</h3>
                <p className="ecard-desc">{em.description}</p>
                <div className="ecard-bottom">
                  <div className="ecard-author">
                    <div className="ecard-avatar">
                      {em.author?.profilePic
                        ? <img src={em.author.profilePic} alt="" />
                        : em.author?.name?.[0]}
                    </div>
                    <div>
                      <div className="ecard-name">{em.author?.name}</div>
                      <div className="ecard-meta">{em.author?.hostel} · {em.author?.year}</div>
                    </div>
                  </div>
                  <div className="ecard-actions">
                    <a href={`tel:${em.phone}`} className="ecard-call">📞 Call Now</a>
                    {em.author?._id === user?._id && (
                      <button className="ecard-delete" onClick={() => handleDelete(em._id)}>🗑</button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}