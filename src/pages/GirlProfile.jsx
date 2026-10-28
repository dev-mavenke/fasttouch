// src/pages/GirlProfile.jsx
import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import styles from '../styles/GirlProfile.module.css';
import { apiUrl } from '../lib/api';

export default function GirlProfile() {
  const { id } = useParams();
  const [girl, setGirl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGirl = async () => {
      try {
        setLoading(true);
        const response = await fetch(apiUrl(`/api/girls/${encodeURIComponent(id)}`));
        if (response.status === 404) {
          setGirl(null);
          return;
        }
        if (!response.ok) throw new Error('Profile could not be loaded');
        const { profile } = await response.json();
        setGirl(profile);
      } catch (err) {
        console.error(err);
        setGirl(null);
      } finally {
        setLoading(false);
      }
    };
    fetchGirl();
  }, [id]);

  if (loading) return <div className={styles.loading}>Loading profile...</div>;
  if (!girl) return <div className={styles.notFound}>Girl not found</div>;

  const openBooking = () => {
    document.getElementById('open-booking-popup')?.click();
  };

  // Main photo = first uploaded photo
  const mainPhoto = girl.photos && girl.photos.length > 0 ? girl.photos[0] : '/images/placeholder.jpg';

  // Gallery photos = all except the first (no duplication)
  const galleryPhotos = girl.photos && girl.photos.length > 1 ? girl.photos.slice(1) : [];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.gridLayout}>
          {/* LEFT: Main Photo + Gallery */}
          <div className={styles.photoSection}>
            {/* MAIN PHOTO */}
            <img src={mainPhoto} alt={girl.name} className={styles.mainPhoto} />

            {/* GALLERY – only other photos */}
            {galleryPhotos.length > 0 && (
              <div className={styles.gallery}>
                {galleryPhotos.map((photo, i) => (
                  <img 
                    key={i} 
                    src={photo} 
                    alt={`${girl.name} photo ${i + 2}`} 
                    className={styles.galleryPhoto} 
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Details */}
          <div className={styles.detailsSection}>
            <h1>{girl.name}, {girl.age || 'Age not specified'}</h1>
            <p className={styles.location}>{girl.location} • ● Online Now</p>

            <div className={styles.rates}>
              <h3>Rates</h3>
              <p>1 Hour: KSh 8,000</p>
              <p>2 Hours: KSh 15,000</p>
              <p>Overnight: KSh 40,000</p>
            </div>

            <div className={styles.services}>
              <h3>Services</h3>
              <div className={styles.serviceTags}>
                {girl.services && girl.services.length > 0 ? (
                  girl.services.map(s => <span key={s}>{s}</span>)
                ) : (
                  <span>No services listed</span>
                )}
              </div>
            </div>

            {girl.message && (
              <div className={styles.bio}>
                <h3>About Me</h3>
                <p>{girl.message}</p>
              </div>
            )}

            <button onClick={openBooking} className={styles.bookBtn}>
              Book {girl.name} Now – Instant Reply
            </button>
          </div>
        </div>

        <Link to="/profiles" className={styles.backBtn}>
          ← Back to All Girls
        </Link>
      </div>
    </div>
  );
}
