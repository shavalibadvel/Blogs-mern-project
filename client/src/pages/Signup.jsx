import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api.js';

export default function Signup() {
  const { signup, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signup({ ...form, avatarFile });
      navigate('/');
    } catch (err) {
      setError(errorMessage(err, 'Signup failed'));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      await googleLogin();
      navigate('/');
    } catch (err) {
      setError(errorMessage(err, 'Google sign-up failed'));
    }
  };

  return (
    <div className="auth-card">
      <h2 className="auth-title">Sign Up</h2>
      {error && <p className="form-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" className="input" value={form.name}
            onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="input" value={form.email}
            onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input" value={form.password}
            onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="avatar">Avatar (optional)</label>
          <input id="avatar" name="avatar" type="file" accept="image/*" className="input"
            onChange={(e) => setAvatarFile(e.target.files[0] || null)} />
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>Sign Up</button>
      </form>

      <button type="button" className="btn btn-google btn-block" onClick={handleGoogle}>
        Sign Up with Google
      </button>
    </div>
  );
}
