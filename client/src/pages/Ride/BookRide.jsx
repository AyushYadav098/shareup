import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header/Header';
import './BookRide.css';

const emptyForm = { from:'', to:'', date:'', time:'', seats:'', cost:'', phone:'', description:'' };
const FormInput = ({ label, name, type='text', value, onChange, placeholder, required }) => (
  <div className="input-group">
    <label>{label}{required && ' *'}</label>
    <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} />
  </div>
);

export default function BookRide() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showGiveForm, setShowGiveForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [giveForm, setGiveForm] = useState({ ...emptyForm, phone: user?.mobile || '' });
  const [requestForm, setRequestForm] = useState({ from:'', to:'', date:'', time:'', seats:'1', cost:'0', phone: user?.mobile || '', description:'' });
  const [submitting, setSubmitting] = useState(false);

  const fetchRides = async () => {
    setLoading(true);
    try {
      const [g, r] = await Promise.all([
        axios.get('/api/ride/rides', { params: { type:'give', search } }),
        axios.get('/api/ride/rides', { params: { type:'request', search } }),
      ]);
      setRides(g.data);
      setRequests(r.data);
    } catch { toast.error('Failed to load rides'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRides(); }, [search]);

  const handleGive = async e => {
    e.preventDefault();
    if (!giveForm.from || !giveForm.to || !giveForm.date || !giveForm.time || !giveForm.seats) {
      toast.error('Fill all required fields'); return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/ride/rides', { ...giveForm, type:'give' });
      setRides(p => [data, ...p]);
      setGiveForm({ ...emptyForm, phone: user?.mobile || '' });
      setShowGiveForm(false);
      toast.success('Ride posted! 🚗');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleRequest = async e => {
    e.preventDefault();
    if (!requestForm.from || !requestForm.to || !requestForm.date) {
      toast.error('Fill all required fields'); return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/ride/rides', { ...requestForm, type:'request' });
      setRequests(p => [data, ...p]);
      setRequestForm({ from:'', to:'', date:'', time:'', seats:'1', cost:'0', phone: user?.mobile || '', description:'' });
      setShowRequestForm(false);
      toast.success('Ride requested! 🙋');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const deleteRide = async (id, type) => {
    if (!window.confirm('Delete this ride?')) return;
    try {
      await axios.delete(`/api/ride/rides/${id}`);
      if (type === 'give') setRides(p => p.filter(r => r._id !== id));
      else setRequests(p => p.filter(r => r._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const RideCard = ({ ride, type }) => {
    const isOwner = ride.author?._id === user?._id;
    return (
      <div className="ride-card">
        <div className="ride-card-route">
          <span className="ride-from">{ride.from}</span>
          <span className="ride-arrow">→</span>
          <span className="ride-to">{ride.to}</span>
        </div>
        <div className="ride-card-details">
          <span>📅 {ride.date}</span>
          <span>🕐 {ride.time}</span>
          <span>💺 {ride.seats} seats</span>
          {ride.cost > 0 && <span>💰 ₹{ride.cost}/person</span>}
          {ride.cost === 0 && <span className="free-tag">FREE</span>}
        </div>
        {ride.description && <p className="ride-desc">{ride.description}</p>}
        <div className="ride-card-footer">
          <div className="ride-author">
            <div className="ride-avatar">
              {ride.author?.profilePic ? <img src={ride.author.profilePic} alt="" /> : ride.author?.name?.[0]}
            </div>
            <div>
              <div className="ride-author-name">{ride.author?.name}</div>
              <div className="ride-author-sub">{ride.author?.hostel}</div>
            </div>
          </div>
          <div className="ride-actions">
            {!isOwner && <a href={`tel:${ride.phone}`} className="ride-contact-btn">📞 Contact</a>}
            {isOwner && <button className="ride-delete-btn" onClick={() => deleteRide(ride._id, type)}>🗑 Delete</button>}
          </div>
        </div>
      </div>
    );
  };

  const FormInput = ({ label, name, type='text', value, onChange, placeholder, required }) => (
    <div className="input-group">
      <label>{label}{required && ' *'}</label>
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} />
    </div>
  );

  return (
    <div className="book-ride-page">
      <Header />
      <main className="book-ride-main">
        <div className="book-ride-header">
          <button className="back-btn" onClick={() => navigate('/ride')}>← Ride Home</button>
          <div>
            <h1 className="book-ride-title">🚗 Book a Ride</h1>
            <p className="book-ride-sub">Find a ride or share yours with fellow students</p>
          </div>
        </div>

        {/* Search */}
        <input className="ride-search" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search by pickup or destination..." />

        <div className="book-ride-columns">
          {/* ── LEFT: Available Rides ── */}
          <div className="ride-col">
            <div className="ride-col-header">
              <h2 className="ride-col-title">🚗 Available Rides</h2>
              <button className="add-btn" onClick={() => setShowGiveForm(v => !v)}>
                {showGiveForm ? '✕ Cancel' : '+ Give Ride'}
              </button>
            </div>

            {showGiveForm && (
              <form className="ride-form" onSubmit={handleGive}>
                <div className="form-row">
                  <FormInput label="From" name="from" value={giveForm.from} onChange={e => setGiveForm(p=>({...p,from:e.target.value}))} placeholder="Pickup location" required />
                  <FormInput label="To" name="to" value={giveForm.to} onChange={e => setGiveForm(p=>({...p,to:e.target.value}))} placeholder="Destination" required />
                </div>
                <div className="form-row">
                  <FormInput label="Date" name="date" type="date" value={giveForm.date} onChange={e => setGiveForm(p=>({...p,date:e.target.value}))} required />
                  <FormInput label="Time" name="time" type="time" value={giveForm.time} onChange={e => setGiveForm(p=>({...p,time:e.target.value}))} required />
                </div>
                <div className="form-row">
                  <FormInput label="Seats Available" name="seats" type="number" value={giveForm.seats} onChange={e => setGiveForm(p=>({...p,seats:e.target.value}))} placeholder="e.g. 3" required />
                  <FormInput label="Cost per person (₹)" name="cost" type="number" value={giveForm.cost} onChange={e => setGiveForm(p=>({...p,cost:e.target.value}))} placeholder="0 = free" />
                </div>
                <FormInput label="Phone" name="phone" value={giveForm.phone} onChange={e => setGiveForm(p=>({...p,phone:e.target.value}))} placeholder="Contact number" required />
                <div className="input-group">
                  <label>Description</label>
                  <textarea value={giveForm.description} onChange={e => setGiveForm(p=>({...p,description:e.target.value}))} placeholder="Vehicle type, any notes..." />
                </div>
                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'POSTING...' : 'POST RIDE'}</button>
              </form>
            )}

            {loading ? <div className="ride-loading">Loading...</div> :
              rides.length === 0 ? <div className="ride-empty">No rides available yet. Be the first!</div> :
              rides.map(r => <RideCard key={r._id} ride={r} type="give" />)
            }
          </div>

          {/* ── RIGHT: Ride Requests ── */}
          <div className="ride-col">
            <div className="ride-col-header">
              <h2 className="ride-col-title">🙋 Ride Requests</h2>
              <button className="add-btn" onClick={() => setShowRequestForm(v => !v)}>
                {showRequestForm ? '✕ Cancel' : '+ Request Ride'}
              </button>
            </div>

            {showRequestForm && (
              <form className="ride-form" onSubmit={handleRequest}>
                <div className="form-row">
                  <FormInput label="From" value={requestForm.from} onChange={e => setRequestForm(p=>({...p,from:e.target.value}))} placeholder="Pickup location" required />
                  <FormInput label="To" value={requestForm.to} onChange={e => setRequestForm(p=>({...p,to:e.target.value}))} placeholder="Destination" required />
                </div>
                <div className="form-row">
                  <FormInput label="Date" type="date" value={requestForm.date} onChange={e => setRequestForm(p=>({...p,date:e.target.value}))} required />
                  <FormInput label="Time" type="time" value={requestForm.time} onChange={e => setRequestForm(p=>({...p,time:e.target.value}))} />
                </div>
                <FormInput label="Phone" value={requestForm.phone} onChange={e => setRequestForm(p=>({...p,phone:e.target.value}))} placeholder="Contact number" required />
                <div className="input-group">
                  <label>Description</label>
                  <textarea value={requestForm.description} onChange={e => setRequestForm(p=>({...p,description:e.target.value}))} placeholder="Any specific requirements..." />
                </div>
                <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'POSTING...' : 'POST REQUEST'}</button>
              </form>
            )}

            {loading ? <div className="ride-loading">Loading...</div> :
              requests.length === 0 ? <div className="ride-empty">No ride requests yet.</div> :
              requests.map(r => <RideCard key={r._id} ride={r} type="request" />)
            }
          </div>
        </div>
      </main>
    </div>
  );
}