import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ identifier: '', password: '' });
  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.identifier || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/login', form);
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 🤝`);
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error('Please verify your account first');
        navigate('/verify', { state: { userId: err.response.data.userId, emailVerified: err.response.data.emailVerified, mobileVerified: err.response.data.mobileVerified } });
      } else {
        toast.error(err.response?.data?.message || 'Login failed');
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="orb orb-1" /><div className="orb orb-2" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="brand-name">SHARE UP</div>
          <div className="auth-divider" />
          <div className="brand-sub">A COVALENT BOND</div>
        </div>
        <h2 className="auth-form-title">Welcome Back</h2>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email or Roll Number</label>
            <input name="identifier" value={form.identifier} onChange={handleChange} placeholder="your@email.com or 21CS001" />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Your password" />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'SIGNING IN...' : 'SIGN IN'}</button>
        </form>
        <p className="auth-footer">New here? <Link to="/register">Create an Account</Link></p>
      </div>
    </div>
  );
}