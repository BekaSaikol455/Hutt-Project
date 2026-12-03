import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context';

// One form used for both /login and /register
export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api(isRegister ? '/auth/register' : '/auth/login', { method: 'POST', body: form, auth: false });
      login(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h1>{isRegister ? 'Create an account' : 'Log in'}</h1>
      <form onSubmit={submit} className="form">
        {isRegister && (
          <>
            <label htmlFor="name">Full name</label>
            <input id="name" required value={form.name} onChange={set('name')} autoComplete="name" />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
        <label htmlFor="password">Password {isRegister && '(at least 6 characters)'}</label>
        <input id="password" type="password" required minLength={isRegister ? 6 : undefined}
          value={form.password} onChange={set('password')} autoComplete={isRegister ? 'new-password' : 'current-password'} />
        {error && <p className="msg error" role="alert">{error}</p>}
        <button className="btn">{isRegister ? 'Register' : 'Log in'}</button>
      </form>
      <p>
        {isRegister ? <>Already have an account? <Link to="/login">Log in</Link></>
                    : <>New here? <Link to="/register">Create an account</Link></>}
      </p>
    </>
  );
}
