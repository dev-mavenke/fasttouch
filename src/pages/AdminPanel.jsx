// src/pages/AdminPanel.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from '../styles/AdminPanel.module.css';
import { db } from '../firebase/config';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const ADMIN_PASSWORD = "fasttouchadmin2025"; 
export default function AdminPanel() {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authenticated) {
      fetchApplications();
    }
  }, [authenticated]);

  const fetchApplications = async () => {
    try {
      const snapshot = await getDocs(collection(db, "girls"));
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setApplications(apps);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const login = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
    } else {
      alert('Wrong password');
    }
  };

  const approve = async (id) => {
    await updateDoc(doc(db, "girls", id), { approved: true });
    fetchApplications();
  };

  const reject = async (id) => {
    if (window.confirm('Reject and delete this application?')) {
      await deleteDoc(doc(db, "girls", id));
      fetchApplications();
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
            <button type="submit">Login</button>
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
          <button onClick={() => setAuthenticated(false)} className={styles.logoutBtn}>Logout</button>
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