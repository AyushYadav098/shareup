import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header/Header';
import './ReserveVehicle.css';

const VEHICLE_TYPES = ['Bike', 'Scooter', 'Bicycle', 'Car', 'Auto', 'Other'];

export default function ReserveVehicle() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    type: 'Bike', company: '', description: '',
    ratePerHour: '', petrolIncluded: false,
    phone: user?.mobile || '',
  });

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/ride/vehicles', { params: { search } });
      setVehicles(data);
    } catch { toast.error('Failed to load vehicles'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVehicles(); }, [search]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.company || !form.ratePerHour || !form.phone) {
      toast.error('Fill all required fields'); return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/ride/vehicles', form);
      setVehicles(p => [data, ...p]);
      setForm({ type:'Bike', company:'', description:'', ratePerHour:'', petrolIncluded:false, phone: user?.mobile || '' });
      setShowForm(false);
      toast.success('Vehicle listed! 🛵');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const deleteVehicle = async id => {
    if (!window.confirm('Remove this vehicle listing?')) return;
    try {
      await axios.delete(`/api/ride/vehicles/${id}`);
      setVehicles(p => p.filter(v => v._id !== id));
      toast.success('Removed');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="reserve-page">
      <Header />
      <main className="reserve-main">
        <div className="reserve-header">
          <button className="back-btn" onClick={() => navigate('/ride')}>← Ride Home</button>
          <div>
            <h1 className="reserve-title">🛵 Reserve a Vehicle</h1>
            <p className="reserve-sub">Hourly rentals from fellow students — bikes, scooters & more</p>
          </div>
          <button className="add-vehicle-btn" onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Cancel' : '+ List Your Vehicle'}
          </button>
        </div>

        {/* Add Vehicle Form */}
        {showForm && (
          <form className="vehicle-form" onSubmit={handleSubmit}>
            <h3 className="vehicle-form-title">🚗 List Your Vehicle</h3>
            <div className="form-row">
              <div className="input-group">
                <label>Vehicle Type *</label>
                <select value={form.type} onChange={e => setForm(p=>({...p,type:e.target.value}))}>
                  {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Company / Model *</label>
                <input value={form.company} onChange={e => setForm(p=>({...p,company:e.target.value}))} placeholder="e.g. Honda Activa, Royal Enfield..." />
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label>Rate per Hour (₹) *</label>
                <input type="number" min="0" value={form.ratePerHour} onChange={e => setForm(p=>({...p,ratePerHour:e.target.value}))} placeholder="e.g. 50" />
              </div>
              <div className="input-group">
                <label>Contact Number *</label>
                <input value={form.phone} onChange={e => setForm(p=>({...p,phone:e.target.value}))} placeholder="Your phone number" />
              </div>
            </div>
            <div className="input-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))} placeholder="Condition, any rules, pickup location..." />
            </div>
            <div className="petrol-toggle">
              <label className="toggle-label">
                <input type="checkbox" checked={form.petrolIncluded}
                  onChange={e => setForm(p=>({...p,petrolIncluded:e.target.checked}))} />
                <span className="toggle-text">⛽ Petrol Included in Rate</span>
              </label>
            </div>
            <button type="submit" className="btn-primary" disabled={submitting}
              style={{ background:'linear-gradient(135deg, #1565C0, #2196F3)' }}>
              {submitting ? 'LISTING...' : 'LIST VEHICLE'}
            </button>
          </form>
        )}

        {/* Search */}
        <input className="vehicle-search" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search by type or company..." />

        {/* Vehicle Grid */}
        {loading ? (
          <div className="vehicles-loading">Loading...</div>
        ) : vehicles.length === 0 ? (
          <div className="vehicles-empty">
            <div style={{ fontSize:48 }}>🛵</div>
            <div>No vehicles listed yet. Be the first!</div>
          </div>
        ) : (
          <div className="vehicles-grid">
            {vehicles.map(v => {
              const isOwner = v.author?._id === user?._id;
              return (
                <div key={v._id} className="vehicle-card">
                  <div className="vehicle-card-top">
                    <div className="vehicle-type-badge">{v.type}</div>
                    <div className="vehicle-rate">₹{v.ratePerHour}<span>/hr</span></div>
                  </div>
                  <h3 className="vehicle-company">{v.company}</h3>
                  {v.description && <p className="vehicle-desc">{v.description}</p>}
                  <div className="vehicle-tags">
                    <span className={`vehicle-petrol ${v.petrolIncluded ? 'petrol-yes' : 'petrol-no'}`}>
                      ⛽ {v.petrolIncluded ? 'Petrol Included' : 'Petrol Not Included'}
                    </span>
                  </div>
                  <div className="vehicle-footer">
                    <div className="vehicle-owner">
                      <div className="vehicle-avatar">
                        {v.author?.profilePic ? <img src={v.author.profilePic} alt="" /> : v.author?.name?.[0]}
                      </div>
                      <div>
                        <div className="vehicle-owner-name">{v.author?.name}</div>
                        <div className="vehicle-owner-sub">{v.author?.hostel}</div>
                      </div>
                    </div>
                    <div className="vehicle-actions">
                      {!isOwner && <a href={`tel:${v.phone}`} className="vehicle-contact">📞 Reserve</a>}
                      {isOwner && <button className="vehicle-delete" onClick={() => deleteVehicle(v._id)}>🗑 Remove</button>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}