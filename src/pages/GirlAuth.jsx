// src/pages/GirlAuth.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/GirlAuth.module.css';
import { authClient } from '../lib/auth';

export default function GirlAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = isLogin
        ? await authClient.signIn.email({ email, password, rememberMe: true })
        : await authClient.signUp.email({ email, password, name: email.split('@')[0] });
      if (result.error) throw result.error;
      setSuccess(isLogin ? 'Signed in.' : 'Account created. Complete your profile.');
      navigate(isLogin ? '/my-profile' : '/join');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: `${window.location.origin}${isLogin ? '/my-profile' : '/join'}`,
      });
      if (result.error) throw result.error;
      setSuccess('Continue with Google to finish signing in.');
    } catch (err) {
      setError(err.message || 'Google sign-in is not available right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1>{isLogin ? 'Sign in' : 'Create an account'}</h1>
        <p className={styles.subtitle}>
          {isLogin ? 'Welcome back – access your dashboard' : 'Join Nairobi\'s #1 premium escort directory'}
        </p>

        {error && <p className={styles.error}>{error}</p>}
        {success && <p className={styles.success}>{success}</p>}

        <form onSubmit={handleEmailAuth} className={styles.form}>
          <input 
            type="email" 
            placeholder="Email" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            required 
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            required 
          />

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
          </button>
        </form>

        <div className={styles.divider}>
          <span>or</span>
        </div>

        <button onClick={handleGoogleAuth} className={styles.googleBtn} disabled={loading}>
          Continue with Google
        </button>

        <button type="button" className={styles.switch} onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? 'New girl? Register here' : 'Already registered? Login here'}
        </button>
      </div>
    </div>
  );
}
