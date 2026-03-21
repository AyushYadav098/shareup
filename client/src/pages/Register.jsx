import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const HOSTELS = ['Papum','Lohit-2','Lohit-1','Subhansari'];
const YEARS   = ['1st Year','2nd Year','3rd Year','4th Year'];

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ name:'', rollNo:'', email:'', mobile:'', hostel:'', year:'', password:'', confirmPassword:'', profilePic: null });

  const handleChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setErrors(p => ({ ...p, [e.target.name]: '' })); };
  const handleFile = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setForm(p => ({ ...p, profilePic: file }));
    setPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.rollNo.trim()) e.rollNo = 'Roll number is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email required';
    if (!/^\d{10}$/.test(form.mobile)) e.mobile = '10-digit number required';
    if (!form.hostel) e.hostel = 'Select hostel';
    if (!form.year) e.year = 'Select year';
    if (form.password.length < 6) e.password = 'Min 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async e => {
  e.preventDefault();
  if (!validate()) return;
  setLoading(true);
  try {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k !== 'confirmPassword' && v !== null) fd.append(k, v);
    });
    const { data } = await axios.post('/api/auth/register', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    login(data.token, data.user);
    toast.success('Welcome to Share Up! 🎉');
    navigate('/dashboard');
  } catch (err) {
    toast.error(err.response?.data?.message || 'Registration failed');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-page">
      <div className="orb orb-1" /><div className="orb orb-2" />
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <div className="brand-name">SHARE UP</div>
          <div className="auth-divider" />
          <div className="brand-sub">CREATE YOUR ACCOUNT</div>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Avatar */}
          <div style={{ display:'flex', justifyContent:'center' }}>
            <label htmlFor="picInput" style={{ cursor:'pointer', textAlign:'center' }}>
              <div style={{ width:80, height:80, borderRadius:'50%', border:'2px dashed rgba(201,168,76,0.4)', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', background:'rgba(201,168,76,0.05)', margin:'0 auto' }}>
                {preview ? <img src={preview} style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : <span style={{ fontSize:28 }}>👤</span>}
              </div>
              <p style={{ fontSize:10, color:'var(--text-muted)', marginTop:4, letterSpacing:1 }}>PROFILE PHOTO</p>
              <input id="picInput" type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }} />
            </label>
          </div>
          <div className="form-row">
            <div className="input-group"><label>Full Name</label><input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" />{errors.name && <span className="error-msg">{errors.name}</span>}</div>
            <div className="input-group"><label>Roll Number</label><input name="rollNo" value={form.rollNo} onChange={handleChange} placeholder="e.g. EC25B001" />{errors.rollNo && <span className="error-msg">{errors.rollNo}</span>}</div>
          </div>
          <div className="input-group"><label>College Email</label><input name="email" type="email" value={form.email} onChange={handleChange} placeholder="name.dept@nitap.ac.in" />{errors.email && <span className="error-msg">{errors.email}</span>}</div>
          <div className="input-group"><label>Mobile Number</label><input name="mobile" type="tel" value={form.mobile} onChange={handleChange} placeholder="10-digit number" maxLength={10} />{errors.mobile && <span className="error-msg">{errors.mobile}</span>}</div>
          <div className="form-row">
            <div className="input-group"><label>Hostel</label><select name="hostel" value={form.hostel} onChange={handleChange}><option value="">Select</option>{HOSTELS.map(h => <option key={h} value={h}>{h}</option>)}</select>{errors.hostel && <span className="error-msg">{errors.hostel}</span>}</div>
            <div className="input-group"><label>Year</label><select name="year" value={form.year} onChange={handleChange}><option value="">Select</option>{YEARS.map(y => <option key={y} value={y}>{y}</option>)}</select>{errors.year && <span className="error-msg">{errors.year}</span>}</div>
          </div>
          <div className="form-row">
            <div className="input-group"><label>Password</label><input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" />{errors.password && <span className="error-msg">{errors.password}</span>}</div>
            <div className="input-group"><label>Confirm Password</label><input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" />{errors.confirmPassword && <span className="error-msg">{errors.confirmPassword}</span>}</div>
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'CREATING...' : 'REGISTER & VERIFY'}</button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign In</Link></p>
      </div>
    </div>
  );
}