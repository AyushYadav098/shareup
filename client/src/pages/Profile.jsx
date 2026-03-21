import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header/Header';
import './Profile.css';

const HOSTELS = ['BH-1','BH-2','BH-3','BH-4','BH-5','GH-1','GH-2','Day Scholar'];
const YEARS   = ['1st Year','2nd Year','3rd Year','4th Year'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({ name: user?.name || '', hostel: user?.hostel || '', year: user?.year || '', profilePic: null });

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const handleFile = e => {
    const file = e.target.files[0];
    if (!file) return;
    setForm(p => ({ ...p, profilePic: file }));
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('hostel', form.hostel);
      fd.append('year', form.year);
      if (form.profilePic) fd.append('profilePic', form.profilePic);
      const { data } = await axios.put('/api/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data);
      setEditing(false);
      setPreview(null);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  const pic = preview || (user?.profilePic ? user.profilePic : null);

  return (
    <div className="profile-page">
      <Header />
      <main className="profile-content">
        <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>

        <div className="profile-card">
          {/* Avatar */}
          <div className="profile-avatar-wrap">
            <div className="profile-avatar-big">
              {pic ? <img src={pic} alt={user?.name} /> : <span>{user?.name?.[0]}</span>}
            </div>
            {editing && (
              <label className="avatar-edit-btn">
                📷
                <input type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }} />
              </label>
            )}
          </div>

          {/* Info */}
          {!editing ? (
            <div className="profile-info">
              <h2 className="profile-name">{user?.name}</h2>
              <div className="profile-badge">{user?.rollNo}</div>
              <div className="profile-details">
                <div className="detail-row"><span className="detail-label">📧 Email</span><span className="detail-val">{user?.email}</span></div>
                <div className="detail-row"><span className="detail-label">📱 Mobile</span><span className="detail-val">{user?.mobile}</span></div>
                <div className="detail-row"><span className="detail-label">🏠 Hostel</span><span className="detail-val">{user?.hostel}</span></div>
                <div className="detail-row"><span className="detail-label">📅 Year</span><span className="detail-val">{user?.year}</span></div>
                <div className="detail-row"><span className="detail-label">✅ Email</span><span className="detail-val" style={{ color:'var(--success)' }}>Verified</span></div>
                <div className="detail-row"><span className="detail-label">✅ Mobile</span><span className="detail-val" style={{ color:'var(--success)' }}>Verified</span></div>
              </div>
              <button className="btn-primary" style={{ marginTop:24 }} onClick={() => setEditing(true)}>EDIT PROFILE</button>
            </div>
          ) : (
            <div className="profile-edit-form">
              <h2 className="profile-name" style={{ marginBottom:20 }}>Edit Profile</h2>
              <div className="auth-form" style={{ gap:14 }}>
                <div className="input-group"><label>Full Name</label><input name="name" value={form.name} onChange={handleChange} /></div>
                <div className="input-group"><label>Hostel</label>
                  <select name="hostel" value={form.hostel} onChange={handleChange}>
                    {HOSTELS.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div className="input-group"><label>Year</label>
                  <select name="year" value={form.year} onChange={handleChange}>
                    {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div style={{ display:'flex', gap:10 }}>
                  <button className="btn-primary" onClick={handleSave} disabled={loading}>{loading ? 'SAVING...' : 'SAVE'}</button>
                  <button className="btn-outline" style={{ flex:1 }} onClick={() => { setEditing(false); setPreview(null); }}>CANCEL</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}