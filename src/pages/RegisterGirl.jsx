// src/pages/RegisterGirl.jsx
import { useEffect, useState } from 'react';
import styles from '../styles/RegisterGirl.module.css';
import { Link } from 'react-router-dom';
import { authClient } from '../lib/auth';
import { authenticatedFetch } from '../lib/api';

const locations = ['Westlands', 'Karen', 'Kileleshwa', 'Lavington', 'CBD', 'Thika Road', 'Ruiru', 'Mombasa Road'];
const servicesList = [
  'Full Service', 'Anal Sex', 'BDSM', 'Threesome', 'Deep Throat', 'French Kissing',
  'Girlfriend Experience', 'Dinner Date', 'CIM', 'COB', 'Lesbian Shows', 'Foot Fetish',
  'Face Sitting', 'Golden Shower', 'Overnight', 'Stripping', 'Webcam Sex'
];

export default function RegisterGirl() {
  const session = authClient.useSession();
  const user = session.data?.user;
  const [profileExists, setProfileExists] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState([]);
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const urls = photos.map((photo) => URL.createObjectURL(photo));
    setPhotoPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [photos]);

  useEffect(() => {
    if (!user?.email) return;
    authenticatedFetch('/api/girls?mine=1')
      .then((response) => response.json())
      .then(({ exists }) => setProfileExists(exists))
      .catch((err) => setError(err.message));
  }, [user?.email]);

  const handleServiceChange = (s) => {
    setServices(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length + photos.length > 10) {
      alert('Maximum 10 photos allowed');
      e.target.value = '';
      return;
    }
    setPhotos(prev => [...prev, ...files]);
    e.target.value = '';
  };

  const removePhoto = (index) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    if (!name || !age || !location || !phone || services.length === 0 || photos.length === 0) {
      alert('Please fill all required fields and upload at least 1 photo');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const photoKeys = [];
      for (const photo of photos) {
        const signed = await authenticatedFetch('/api/uploads', {
          method: 'POST',
          body: { contentType: photo.type },
        }).then((response) => response.json());
        const upload = await fetch(signed.uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': photo.type },
          body: photo,
        });
        if (!upload.ok) throw new Error('A photo could not be uploaded. Please try again.');
        photoKeys.push(signed.key);
      }

      await authenticatedFetch('/api/girls', {
        method: 'POST',
        body: {
        name,
        age: Number(age),
        location,
        phone,
        services,
        message: message || '',
          photos: photoKeys,
        },
      });

      setSuccess(true);
      setProfileExists(true);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Unable to submit your profile. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (session.isPending) {
    return <div className={styles.page}><div className={styles.container}>Checking your session…</div></div>;
  }

  if (!user) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1>Sign in to continue</h1>
          <p>You need to login to complete your profile</p>
          <Link to="/girl-auth" className={styles.loginLink}>Go to Login</Link>
        </div>
      </div>
    );
  }

  if (profileExists) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1>{success ? 'Profile received' : 'Profile already submitted'}</h1>
          <p>{success ? 'Your application is awaiting review.' : 'Your application is pending approval. We will contact you soon.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1>Complete your profile</h1>
        <p className={styles.subtitle}>
          Welcome {user.email}! Fill the details to join the directory
        </p>

        {success && <p className={styles.success}>Profile submitted! Waiting for approval.</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}

        <form onSubmit={submitApplication} className={styles.form}>
          <input placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} required />
          <input type="number" placeholder="Age (18+)" value={age} onChange={e => setAge(e.target.value)} min="18" required />

          <select value={location} onChange={e => setLocation(e.target.value)} required>
            <option value="">Select Your Location</option>
            {locations.map(loc => <option key={loc}>{loc}</option>)}
          </select>

          <input placeholder="WhatsApp Number" value={phone} onChange={e => setPhone(e.target.value)} required />

          <div className={styles.services}>
            <p>Select services you offer:</p>
            <div className={styles.checkboxGrid}>
              {servicesList.map(s => (
                <label key={s} className={styles.checkbox}>
                  <input type="checkbox" checked={services.includes(s)} onChange={() => handleServiceChange(s)} />
                  {s}
                </label>
              ))}
            </div>
          </div>

          <div className={styles.uploadSection}>
            <label>Upload Photos (max 10)</label>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Upload up to ten profile photos" multiple onChange={handlePhotoChange} />
            <output aria-live="polite">
              {photos.length === 0
                ? 'No files selected'
                : `${photos.length} ${photos.length === 1 ? 'file' : 'files'} selected: ${photos.map((photo) => photo.name).join(', ')}`}
            </output>
            <div className={styles.preview}>
              {photos.map((photo, i) => (
                <div key={i} className={styles.previewItem}>
                  <img src={photoPreviews[i]} alt={`${photo.name} preview`} />
                  <button type="button" onClick={() => removePhoto(i)}>×</button>
                </div>
              ))}
            </div>
          </div>

          <textarea placeholder="Additional message (optional)" value={message} onChange={e => setMessage(e.target.value)} rows="4" />

          <button type="submit" className={styles.submitBtn} disabled={uploading}>
            {uploading ? 'Uploading...' : 'Submit Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
