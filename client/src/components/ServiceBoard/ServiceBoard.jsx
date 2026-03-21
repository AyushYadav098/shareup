import { useState, useEffect } from 'react';
import axios from '../../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import './ServiceBoard.css';

const Card = ({ listing, type, user, hasCost, onAccept, onDelete }) => {
  const isOwner = listing.author?._id === user?._id || listing.author === user?._id;
  return (
    <div className={`listing-card ${!listing.isAvailable ? 'listing-accepted' : ''}`}>
      <div className="listing-top">
        <div className="listing-title">{listing.title}</div>
        {hasCost && type === 'provide' && (
          <div className="listing-cost">{listing.cost > 0 ? `₹${listing.cost}` : 'FREE'}</div>
        )}
        {!listing.isAvailable && <span className="listing-accepted-badge">✅ Accepted</span>}
      </div>
      <p className="listing-desc">{listing.description}</p>
      <div className="listing-meta">
        <div className="listing-author">
          <div className="listing-avatar">
            {listing.author?.profilePic ? <img src={listing.author.profilePic} alt="" /> : listing.author?.name?.[0]}
          </div>
          <div>
            <div className="listing-author-name">{listing.author?.name}</div>
            <div className="listing-author-sub">{listing.author?.hostel} · {listing.author?.year}</div>
          </div>
        </div>
        <div className="listing-phone">📞 {listing.phone}</div>
      </div>
      <div className="listing-actions">
        {!isOwner && type === 'request' && listing.isAvailable && (
          <button className="accept-btn" onClick={() => onAccept(listing._id)}>✅ Accept</button>
        )}
        {!isOwner && (
          <a href={`tel:${listing.phone}`} className="contact-btn">📞 Contact</a>
        )}
        {isOwner && (
          <button className="delete-btn" onClick={() => onDelete(listing._id, type)}>🗑 Delete</button>
        )}
      </div>
    </div>
  );
};

export default function ServiceBoard({ boardType, hasCost = true }) {
  const { user } = useAuth();
  const [provides, setProvides] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');

  // Create forms
  const emptyProvide = { title:'', description:'', cost:'' };
  const emptyRequest = { title:'', description:'', phone: user?.mobile || '' };
  const [showProvideForm, setShowProvideForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [provideForm, setProvideForm] = useState(emptyProvide);
  const [requestForm, setRequestForm] = useState(emptyRequest);
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [p, r] = await Promise.all([
        axios.get('/api/listings', { params: { boardType, listingType:'provide' } }),
        axios.get('/api/listings', { params: { boardType, listingType:'request' } }),
      ]);
      setProvides(p.data);
      setRequests(r.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [boardType]);

  const createProvide = async e => {
    e.preventDefault();
    if (!provideForm.title || !provideForm.description) { toast.error('Fill all fields'); return; }
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/listings', { ...provideForm, phone: user.mobile, boardType, listingType:'provide', hasCost });
      setProvides(p => [data, ...p]);
      setProvideForm(emptyProvide);
      setShowProvideForm(false);
      toast.success('Listing added!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const createRequest = async e => {
    e.preventDefault();
    if (!requestForm.title || !requestForm.description) { toast.error('Fill all fields'); return; }
    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/listings', { ...requestForm, boardType, listingType:'request', hasCost: false });
      setRequests(p => [data, ...p]);
      setRequestForm(emptyRequest);
      setShowRequestForm(false);
      toast.success('Request posted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const deleteListing = async (id, type) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await axios.delete(`/api/listings/${id}`);
      if (type === 'provide') setProvides(p => p.filter(l => l._id !== id));
      else setRequests(p => p.filter(l => l._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const acceptRequest = async (id) => {
    try {
      await axios.patch(`/api/listings/${id}/accept`);
      setRequests(p => p.map(l => l._id === id ? { ...l, isAvailable: false } : l));
      toast.success('Request accepted! Contact the person.');
    } catch { toast.error('Failed'); }
  };

  const filtered = (list) => list.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="board-wrap">
      {/* Search */}
      <div className="board-search">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search..." className="search-input" />
      </div>

      <div className="board-columns">
        {/* ── LEFT: Provide ── */}
        <div className="board-col">
          <div className="col-header">
            <h2 className="col-title">Available</h2>
            <button className="add-btn" onClick={() => setShowProvideForm(v => !v)}>
              {showProvideForm ? '✕ Cancel' : '+ Add'}
            </button>
          </div>

          {showProvideForm && (
            <form className="listing-form" onSubmit={createProvide}>
              <div className="input-group"><label>Title</label><input value={provideForm.title} onChange={e => setProvideForm(p => ({...p, title:e.target.value}))} placeholder="What are you offering?" /></div>
              <div className="input-group"><label>Description</label><textarea value={provideForm.description} onChange={e => setProvideForm(p => ({...p, description:e.target.value}))} placeholder="Describe your offering..." /></div>
              {hasCost && <div className="input-group"><label>Cost (₹) — 0 for free</label><input type="number" min="0" value={provideForm.cost} onChange={e => setProvideForm(p => ({...p, cost:e.target.value}))} placeholder="0" /></div>}
              <div className="input-group"><label>Phone (from profile)</label><input value={user?.mobile} disabled /></div>
              <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Adding...' : 'ADD LISTING'}</button>
            </form>
          )}

          {loading ? <div className="col-loading">Loading...</div> : (
            filtered(provides).length === 0
    ?         <div className="col-empty">No listings yet. Be the first!</div>
              : filtered(provides).map(l => (
                <Card key={l._id} listing={l} type="provide"
                  user={user} hasCost={hasCost} onDelete={deleteListing} />
                ))
          )}
        </div>

        {/* ── RIGHT: Requests ── */}
        <div className="board-col">
          <div className="col-header">
            <h2 className="col-title">Requests</h2>
            <button className="add-btn" onClick={() => setShowRequestForm(v => !v)}>
              {showRequestForm ? '✕ Cancel' : '+ Request'}
            </button>
          </div>

          {showRequestForm && (
            <form className="listing-form" onSubmit={createRequest}>
              <div className="input-group"><label>Title</label><input value={requestForm.title} onChange={e => setRequestForm(p => ({...p, title:e.target.value}))} placeholder="What do you need?" /></div>
              <div className="input-group"><label>Description</label><textarea value={requestForm.description} onChange={e => setRequestForm(p => ({...p, description:e.target.value}))} placeholder="Describe what you need..." /></div>
              <div className="input-group"><label>Phone Number</label><input value={requestForm.phone} onChange={e => setRequestForm(p => ({...p, phone:e.target.value}))} placeholder="Your contact number" /></div>
              <button type="submit" className="btn-primary" disabled={submitting}>{submitting ? 'Posting...' : 'POST REQUEST'}</button>
            </form>
          )}

          {loading ? <div className="col-loading">Loading...</div> : (
            filtered(requests).length === 0
              ? <div className="col-empty">No requests yet.</div>
              : filtered(requests).map(l => (
                <Card key={l._id} listing={l} type="request"
                  user={user} hasCost={hasCost} onAccept={acceptRequest} onDelete={deleteListing} />
              ))
          )}
        </div>
      </div>
    </div>
  );
}