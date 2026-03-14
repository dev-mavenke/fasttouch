// src/pages/GirlAuth.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import styles from '../styles/GirlAuth.module.css';

const auth = getAuth();
const provider = new GoogleAuthProvider();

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
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess('Login successful! Welcome back.');
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        setSuccess('Registration successful! Complete your profile.');
      }

      // Redirect to RegisterGirl after success
      setTimeout(() => navigate('/register-girl'), 1500);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, provider);
      setSuccess('Google login successful! Complete your profile.');
      setTimeout(() => navigate('/register-girl'), 1500);
    } catch (err) {
      setError(err.message || 'Google login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1>{isLogin ? 'Girl Login' : 'Register as Girl'}</h1>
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
          <img src="https://www.google.com/favicon.ico" alt="Google" className={styles.googleIcon} />
          Continue with Google
        </button>

        <p className={styles.switch} onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? 'New girl? Register here' : 'Already registered? Login here'}
        </p>
      </div>
    </div>
  );
}