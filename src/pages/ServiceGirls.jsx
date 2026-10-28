// src/pages/ServiceGirls.jsx
import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import styles from '../styles/ServiceGirls.module.css';
import { apiUrl } from '../lib/api';

const serviceNames = {
  "full-service": "Full Service",
  "anal-sex": "Anal Sex",
  "bdsm": "BDSM",
  "threesome": "Threesome",
  "deep-throat": "Deep Throat",
  "french-kissing": "French Kissing",
  "girlfriend-experience": "Girlfriend Experience",
  "dinner-date": "Dinner Date",
  "cim": "CIM",
  "cob": "COB",
  "lesbian-shows": "Lesbian Shows",
  "foot-fetish": "Foot Fetish",
  "face-sitting": "Face Sitting",
  "golden-shower": "Golden Shower",
  "overnight": "Overnight",
  "stripping": "Stripping",
  "webcam-sex": "Webcam Sex"
};

export default function ServiceGirls() {
  const { slug } = useParams();
  const serviceName = serviceNames[slug] || "Service";

  const [girls, setGirls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGirls = async () => {
      try {
        setLoading(true);
        const response = await fetch(apiUrl(`/api/girls?service=${encodeURIComponent(serviceName)}`));
        if (!response.ok) throw new Error('Profiles could not be loaded');
        const { profiles } = await response.json();
        setGirls(profiles.map((girl) => ({
          ...girl,
          mainPhoto: girl.photos?.[0] || '/images/placeholder.jpg',
        })));
      } catch (err) {
        console.error(err);
        setGirls([]);
      } finally {
        setLoading(false);
      }
    };
    fetchGirls();
  }, [serviceName]);

  if (loading) return <div className={styles.loading}>Loading girls...</div>;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1>Profiles offering {serviceName}</h1>
        <p className={styles.subtitle}>
          {girls.length} {girls.length === 1 ? 'girl offers' : 'girls offer'} this service
        </p>

        <div className={styles.grid}>
          {girls.length === 0 ? (
            <p>No girls offering this service yet</p>
          ) : (
            girls.map(girl => (
              <Link to={`/girl/${girl.id}`} key={girl.id} className={styles.card}>
                <div className={styles.photo} style={{ backgroundImage: `url(${girl.mainPhoto})` }} />
                <div className={styles.info}>
                  <h3>{girl.name}</h3>
                  <p>{girl.location}</p>
                  <span className={styles.online}>● Online Now</span>
                </div>
              </Link>
            ))
          )}
        </div>

        <Link to="/services" className={styles.backBtn}>
          ← Back to All Services
        </Link>
      </div>
    </div>
  );
}
