// src/components/Profiles.jsx
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import styles from '../styles/Profiles.module.css';
import { apiUrl } from '../lib/api';

function Profiles() {
  const [girls, setGirls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGirls = async () => {
      try {
        const response = await fetch(apiUrl('/api/girls'));
        if (!response.ok) throw new Error('Profiles could not be loaded');
        const { profiles } = await response.json();
        setGirls(profiles.map((girl) => ({
          ...girl,
          mainPhoto: girl.photos?.[0] || '/images/placeholder.jpg',
        })));
      } catch (err) {
        console.error("Error fetching girls:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGirls();
  }, []);

  if (loading) {
    return <div className={styles.loading}>Loading girls...</div>;
  }

  return (
    <section className={styles.profiles}>
      <div className={styles.container}>
        <h1 className={styles.title}>Profiles in Nairobi</h1>

        <div className={styles.grid}>
          {girls.length === 0 ? (
            <p className={styles.noResults}>No girls available yet</p>
          ) : (
            girls.map(girl => (
              <Link to={`/girl/${girl.id}`} key={girl.id} className={styles.card}>
                {/* SINGLE PHOTO – NO REPETITION */}
                <div 
                  className={styles.photo} 
                  style={{ backgroundImage: `url(${girl.mainPhoto})` }} 
                />
                <div className={styles.info}>
                  <h3>{girl.name}</h3>
                  <p>{girl.location}</p>
                  <p className={styles.service}>{girl.services.join(', ')}</p>
                  <span className={styles.online}>● Online Now</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export default Profiles;
