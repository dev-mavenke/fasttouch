// src/pages/RegisterGirl.jsx
import { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import styles from '../styles/RegisterGirl.module.css';
import { db } from '../firebase/config';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Link } from 'react-router-dom';

const auth = getAuth();
const storage = getStorage();

const locations = ['Westlands', 'Karen', 'Kileleshwa', 'Lavington', 'CBD', 'Thika Road', 'Ruiru', 'Mombasa Road'];
const servicesList = [
  'Full Service', 'Anal Sex', 'BDSM', 'Threesome', 'Deep Throat', 'French Kissing',
  'Girlfriend Experience', 'Dinner Date', 'CIM', 'COB', 'Lesbian Shows', 'Foot Fetish',
  'Face Sitting', 'Golden Shower', 'Overnight', 'Stripping', 'Webcam Sex'
];

export default function RegisterGirl() {
  const [user, setUser] = useState(null);
  const [profileExists, setProfileExists] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState([]);
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Check if profile already exists
        const q = query(collection(db, "girls"), where("email", "==", currentUser.email));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          setProfileExists(true);
        }
      } else {
        setUser(null);
      }
    });
    return unsubscribe;
  }, []);

  const handleServiceChange = (s) => {
    setServices(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + photos.length > 10) {
      alert('Maximum 10 photos allowed');
      return;
    }
    setPhotos(prev => [...prev, ...files]);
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

    try {
      const photoUrls = [];
      for (const photo of photos) {
        const photoRef = ref(storage, `applications/${Date.now()}-${photo.name}`);
        await uploadBytes(photoRef, photo);
        const url = await getDownloadURL(photoRef);
        photoUrls.push(url);
      }

      await addDoc(collection(db, "girls"), {
        name,
        age: Number(age),
        location,
        phone,
        services,
        message: message || '',
        photos: photoUrls,
        email: user.email,
        approved: false,
        createdAt: new Date()
      });

      setSuccess(true);
      alert('Profile submitted! Waiting for approval.');
    } catch (err) {
      alert('Error submitting – please try again');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1>Please Login First</h1>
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
          <h1>Profile Already Submitted</h1>
          <p>Your application is pending approval. We will contact you soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1>Complete Your Profile</h1>
        <p className={styles.subtitle}>
          Welcome {user.email}! Fill the details to join the directory
        </p>

        {success && <p className={styles.success}>Profile submitted! Waiting for approval.</p>}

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
            <input type="file" accept="image/*" multiple onChange={handlePhotoChange} required />
            <div className={styles.preview}>
              {photos.map((photo, i) => (
                <div key={i} className={styles.previewItem}>
                  <img src={URL.createObjectURL(photo)} alt="preview" />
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