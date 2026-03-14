// src/pages/ServiceGirls.jsx
import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import styles from '../styles/ServiceGirls.module.css';
import { db } from '../firebase/config';
import { collection, getDocs, query, where } from 'firebase/firestore';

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
        const q = query(
          collection(db, "girls"),
          where("approved", "==", true),
          where("services", "array-contains", serviceName)
        );
        const snapshot = await getDocs(q);
        const girlsList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          mainPhoto: doc.data().photos && doc.data().photos.length > 0 ? doc.data().photos[0] : '/images/placeholder.jpg'
        }));
        setGirls(girlsList);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchGirls();
  }, [slug]);

  if (loading) return <div className={styles.loading}>Loading girls...</div>;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1>Girls Offering {serviceName}</h1>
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