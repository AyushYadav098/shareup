import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from '../axiosConfig';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

function OTPInput({ value, onChange, disabled }) {
  const inputs = useRef([]);
  const handleKey = (i, e) => {
    if (e.key === 'Backspace') { onChange(value.slice(0,i) + value.slice(i+1)); if (i > 0) inputs.current[i-1]?.focus(); }
  };
  const handleInput = (i, e) => {
    const char = e.target.value.replace(/\D/,'').slice(-1);
    onChange((value.slice(0,i) + char + value.slice(i+1)).slice(0,6));
    if (char && i < 5) inputs.current[i+1]?.focus();
  };
  const handlePaste = e => {
    const p = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);
    onChange(p); inputs.current[Math.min(p.length,5)]?.focus(); e.preventDefault();
  };
  return (
    <div style={{ display:'flex', gap:8, justifyContent:'center', margin:'14px 0' }}>
      {Array.from({length:6}).map((_,i) => (
        <input key={i} ref={el => inputs.current[i]=el} type="text" inputMode="numeric" maxLength={1}
          value={(value.padEnd(6,' '))[i].trim()} disabled={disabled}
          onChange={e => handleInput(i,e)} onKeyDown={e => handleKey(i,e)} onPaste={handlePaste}
          style={{ width:44, height:52, background:'rgba(201,168,76,0.06)', border:'1px solid rgba(201,168,76,0.3)', borderRadius:8, textAlign:'center', fontSize:22, fontFamily:"'Playfair Display',serif", color:'var(--gold)', outline:'none' }} />
      ))}
    </div>
  );
}

export default function VerifyOTP() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const userId = state?.userId;
  const [emailVerified, setEmailVerified] = useState(state?.emailVerified ?? false);
  const [mobileVerified, setMobileVerified] = useState(state?.mobileVerified ?? false);
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [loading, setLoading] = useState({ email:false, mobile:false });
  const [timer, setTimer] = useState({ email:60, mobile:60 });

  useEffect(() => {
    const iv = setInterval(() => setTimer(p => ({ email: p.email>0?p.email-1:0, mobile: p.mobile>0?p.mobile-1:0 })), 1000);
    return () => clearInterval(iv);
  }, []);

  if (!userId) { navigate('/register'); return null; }

  const verifyEmail = async () => {
    if (emailOtp.length < 6) { toast.error('Enter 6-digit OTP'); return; }
    setLoading(p => ({...p, email:true}));
    try { await axios.post('/api/auth/verify-email', { userId, otp: emailOtp }); setEmailVerified(true); toast.success('Email verified ✅'); }
    catch(err) { toast.error(err.response?.data?.message || 'Invalid OTP'); }
    finally { setLoading(p => ({...p, email:false})); }
  };

  const verifyMobile = async () => {
    if (mobileOtp.length < 6) { toast.error('Enter 6-digit OTP'); return; }
    setLoading(p => ({...p, mobile:true}));
    try {
      const { data } = await axios.post('/api/auth/verify-mobile', { userId, otp: mobileOtp });
      setMobileVerified(true); toast.success('Mobile verified ✅');
      if (data.token) { login(data.token, data.user); setTimeout(() => navigate('/dashboard'), 1000); }
    } catch(err) { toast.error(err.response?.data?.message || 'Invalid OTP'); }
    finally { setLoading(p => ({...p, mobile:false})); }
  };

  const resend = async type => {
    try { await axios.post('/api/auth/resend-otp', { userId, type }); setTimer(p => ({...p, [type]:60})); toast.success(`OTP resent to your ${type}`); }
    catch { toast.error('Failed to resend'); }
  };

  const Section = ({ type, label, target, otp, setOtp, verified, onVerify, loading: l }) => (
    <div style={{ padding:18, border:`1px solid ${verified ? 'rgba(76,175,80,0.3)' : 'rgba(201,168,76,0.15)'}`, borderRadius:12, background: verified ? 'rgba(76,175,80,0.04)' : 'rgba(201,168,76,0.03)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
        <div><div style={{ fontSize:10, letterSpacing:2, color:'var(--gold)', textTransform:'uppercase' }}>{label}</div><div style={{ fontSize:13, color:'var(--cream)', marginTop:2 }}>{target}</div></div>
        {verified && <span style={{ color:'var(--success)', fontSize:13 }}>✅ Verified</span>}
      </div>
      {!verified && <>
        <OTPInput value={otp} onChange={setOtp} disabled={l} />
        <button className="btn-primary" onClick={onVerify} disabled={l || otp.length < 6} style={{ marginBottom:8 }}>{l ? 'Verifying...' : `VERIFY ${label}`}</button>
        <button onClick={() => resend(type)} disabled={timer[type] > 0} style={{ width:'100%', background:'none', border:'none', color:'var(--text-muted)', fontSize:12, cursor: timer[type]>0 ? 'not-allowed':'pointer' }}>
          {timer[type] > 0 ? `Resend in ${timer[type]}s` : 'Resend OTP'}
        </button>
      </>}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="orb orb-1" /><div className="orb orb-2" />
      <div className="auth-card" style={{ maxWidth:460 }}>
        <div className="auth-logo"><div className="brand-name">SHARE UP</div><div className="auth-divider" /><div className="brand-sub">VERIFY YOUR IDENTITY</div></div>
        <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:14, marginBottom:20 }}>OTPs sent to verify your identity. Enter them below.</p>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Section type="email" label="Email" target={state?.email?.replace(/(.{2}).+(@.+)/,'$1****$2')} otp={emailOtp} setOtp={setEmailOtp} verified={emailVerified} onVerify={verifyEmail} loading={loading} />
          <Section type="mobile" label="Mobile" target={`+91 ${state?.mobile?.replace(/(\d{2})\d{6}(\d{2})/,'$1******$2')}`} otp={mobileOtp} setOtp={setMobileOtp} verified={mobileVerified} onVerify={verifyMobile} loading={loading} />
        </div>
        {emailVerified && mobileVerified && <div style={{ textAlign:'center', padding:20, color:'var(--success)' }}><div style={{ fontSize:32 }}>🎉</div><div style={{ marginTop:8 }}>All verified! Redirecting...</div></div>}
      </div>
    </div>
  );
}