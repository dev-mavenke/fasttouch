// src/pages/AdminPanel.jsx
import { useCallback, useEffect, useState } from 'react';
import styles from '../styles/AdminPanel.module.css';
import { apiUrl } from '../lib/api';
const endpoint = apiUrl('/api/admin/girls');
export default function AdminPanel() {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      const response = await fetch(endpoint, { headers: { 'x-admin-password': password } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load applications.');
      setApplications(result.applications);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [password]);

  useEffect(() => {
    if (authenticated) fetchApplications();
  }, [authenticated, fetchApplications]);

  const login = (e) => {
    e.preventDefault();
    setError('');
    setAuthenticating(true);
    fetch(apiUrl('/api/admin/session'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to sign in.');
      setAuthenticated(true);
    }).catch((err) => setError(err.message)).finally(() => setAuthenticating(false));
  };

  const approve = async (id) => {
    await updateProfile(id, { approved: true });
  };

  const reject = async (id) => {
    if (window.confirm('Reject and delete this application?')) {
      await updateProfile(id, {}, 'DELETE');
    }
  };

  const updateProfile = async (id, values, method = 'PATCH') => {
    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ id, ...values }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to update application.');
      setError('');
      await fetchApplications();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!authenticated) {
    return (
      <div className={styles.loginPage}>
        <div className={styles.loginBox}>
          <h2>Admin Login</h2>
          <form onSubmit={login}>
            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button type="submit" disabled={authenticating}>{authenticating ? 'Signing in…' : 'Sign in'}</button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) return <div className={styles.loading}>Loading applications...</div>;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Admin Panel</h1>
          <p>Applications: {applications.length} | Approved: {applications.filter(a => a.approved).length}</p>
          <button onClick={() => { setAuthenticated(false); setPassword(''); setApplications([]); setLoading(true); setError(''); }} className={styles.logoutBtn}>Sign out</button>
        </div>

        {applications.length === 0 ? (
          <p className={styles.noApps}>No applications yet</p>
        ) : (
          <div className={styles.grid}>
            {applications.map(app => (
              <div key={app.id} className={styles.card}>
                <h3>{app.name}, {app.age}</h3>
                <p><strong>Location:</strong> {app.location}</p>
                <p><strong>Phone:</strong> {app.phone}</p>
                <p><strong>Services:</strong> {app.services.join(', ')}</p>
                {app.message && <p><strong>Message:</strong> {app.message}</p>}

                {/* PHOTOS */}
                {app.photos && app.photos.length > 0 ? (
                  <div className={styles.photos}>
                    {app.photos.map((url, i) => (
                      <img key={i} src={url} alt="photo" className={styles.photoThumb} />
                    ))}
                  </div>
                ) : (
                  <p>No photos uploaded</p>
                )}

                <p className={app.approved ? styles.approved : styles.pending}>
                  Status: {app.approved ? 'Approved' : 'Pending'}
                </p>

                <div className={styles.actions}>
                  {!app.approved && (
                    <button onClick={() => approve(app.id)} className={styles.approveBtn}>
                      Approve
                    </button>
                  )}
                  <button onClick={() => reject(app.id)} className={styles.rejectBtn}>
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
