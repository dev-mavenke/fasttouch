import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authClient } from '../lib/auth';
import { authenticatedFetch } from '../lib/api';
import styles from '../styles/MyProfile.module.css';

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const locations = ['Westlands', 'Karen', 'Kileleshwa', 'Lavington', 'CBD', 'Thika Road', 'Ruiru', 'Mombasa Road'];
const serviceOptions = [
  'Full Service', 'Anal Sex', 'BDSM', 'Threesome', 'Deep Throat', 'French Kissing',
  'Girlfriend Experience', 'Dinner Date', 'CIM', 'COB', 'Lesbian Shows', 'Foot Fetish',
  'Face Sitting', 'Golden Shower', 'Overnight', 'Stripping', 'Webcam Sex',
];

export default function MyProfile() {
  const session = authClient.useSession();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingDetails, setEditingDetails] = useState(false);
  const [details, setDetails] = useState(null);

  const loadProfile = useCallback(async () => {
    try {
      const response = await authenticatedFetch('/api/girls?mine=1');
      const result = await response.json();
      setProfile(result.profile ?? null);
      if (result.profile) {
        const { name, age, location, phone, services, message } = result.profile;
        setDetails({ name, age, location, phone, services, message });
      }
    } catch (err) {
      setError(err.message || 'Unable to load your profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session.isPending) return;
    if (!session.data?.user) {
      setLoading(false);
      return;
    }
    loadProfile();
  }, [session.isPending, session.data?.user, loadProfile]);

  const savePhotos = async (photos) => {
    await authenticatedFetch(`/api/girls/${encodeURIComponent(profile.id)}`, {
      method: 'PATCH',
      body: { photos },
    });
    await loadProfile();
  };

  const saveDetails = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      await authenticatedFetch(`/api/girls/${encodeURIComponent(profile.id)}`, {
        method: 'PATCH',
        body: { details: { ...details, age: Number(details.age) } },
      });
      setEditingDetails(false);
      await loadProfile();
      setNotice('Profile details saved.');
    } catch (err) { setError(err.message || 'Unable to save your profile details.'); }
    finally { setBusy(false); }
  };

  const toggleService = (service) => setDetails((current) => ({
    ...current,
    services: current.services.includes(service)
      ? current.services.filter((item) => item !== service)
      : [...current.services, service],
  }));

  const upload = async (file) => {
    if (!imageTypes.has(file.type)) throw new Error('Choose a JPEG, PNG, WebP, or GIF image.');
    const signed = await authenticatedFetch('/api/uploads', {
      method: 'POST',
      body: { contentType: file.type },
    }).then((response) => response.json());
    const result = await fetch(signed.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    });
    if (!result.ok) throw new Error('A photo could not be uploaded. Please try again.');
    return signed.key;
  };

  const addPhotos = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (files.length + (profile?.photos.length ?? 0) > 10) {
      setError('You can have up to 10 photos.');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    try {
      const keys = [];
      for (const file of files) keys.push(await upload(file));
      await savePhotos([...profile.photos.map((photo) => photo.key), ...keys]);
      setNotice('Photos added.');
    } catch (err) { setError(err.message || 'Unable to upload photos.'); }
    finally { setBusy(false); }
  };

  const replacePhoto = async (index, file) => {
    if (!file) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const keys = profile.photos.map((photo) => photo.key);
      keys[index] = await upload(file);
      await savePhotos(keys);
      setNotice('Photo replaced.');
    } catch (err) { setError(err.message || 'Unable to replace this photo.'); }
    finally { setBusy(false); }
  };

  const deletePhoto = async (index) => {
    setBusy(true); setError(''); setNotice('');
    try {
      const keys = profile.photos.filter((_, photoIndex) => photoIndex !== index).map((photo) => photo.key);
      await savePhotos(keys);
      setNotice('Photo deleted.');
    } catch (err) { setError(err.message || 'Unable to delete this photo.'); }
    finally { setBusy(false); }
  };

  if (session.isPending || loading) return <div className={styles.page}><p>Loading your profile…</p></div>;
  if (!session.data?.user) return (
    <div className={styles.page}><section className={styles.card}>
      <h1>My Profile</h1><p>Sign in to view and manage your profile photos.</p>
      <Link className={styles.primary} to="/girl-auth">Sign in</Link>
    </section></div>
  );
  if (error && !profile && !loading) return <div className={styles.page}><section className={styles.card}>
    <h1>My Profile</h1><p className={styles.error} role="alert">{error}</p>
    <button className={styles.secondary} onClick={() => { setLoading(true); setError(''); loadProfile(); }}>Try again</button>
  </section></div>;
  if (!profile) return <div className={styles.page}><section className={styles.card}>
    <h1>My Profile</h1><p>You haven’t submitted an applicant profile yet.</p>
    <Link className={styles.primary} to="/join">Complete your profile</Link>
  </section></div>;

  return <div className={styles.page}><section className={styles.card}>
    <header className={styles.header}>
      <div><p className={styles.eyebrow}>GIRL DASHBOARD</p><h1>My Profile</h1><p className={styles.subtitle}>Your profile and photos</p></div>
      {!editingDetails && <div className={styles.headerActions}>
        <button className={styles.secondary} type="button" onClick={() => setEditingDetails(true)}>Edit details</button>
      </div>}
    </header>
    {error && <p className={styles.error} role="alert">{error}</p>}
    {notice && <p className={styles.notice} role="status">{notice}</p>}
    <section className={styles.section} aria-labelledby="profile-details-title">
      <div className={styles.sectionHeading}><div><h2 id="profile-details-title">Profile details</h2><p>Information shown on your profile</p></div></div>
      {editingDetails ? <form className={styles.detailsForm} onSubmit={saveDetails}>
        <label>Name<input required maxLength="100" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} /></label>
        <label>Age<input required type="number" min="18" max="100" value={details.age} onChange={(event) => setDetails({ ...details, age: event.target.value })} /></label>
        <label>Location<select required value={details.location} onChange={(event) => setDetails({ ...details, location: event.target.value })}>
          {locations.map((location) => <option key={location} value={location}>{location}</option>)}
        </select></label>
        <label>WhatsApp number<input required maxLength="40" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} /></label>
        <fieldset className={styles.services}><legend>Services</legend><div className={styles.serviceGrid}>
          {serviceOptions.map((service) => <label key={service}><input type="checkbox" checked={details.services.includes(service)} onChange={() => toggleService(service)} />{service}</label>)}
        </div></fieldset>
        <label>About me<textarea rows="4" maxLength="2000" value={details.message} onChange={(event) => setDetails({ ...details, message: event.target.value })} /></label>
        <div className={styles.formActions}><button className={styles.primary} type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
          <button className={styles.secondary} type="button" disabled={busy} onClick={() => { setDetails({ name: profile.name, age: profile.age, location: profile.location, phone: profile.phone, services: profile.services, message: profile.message }); setEditingDetails(false); }}>Cancel</button></div>
      </form> : <dl className={styles.detailGrid}>
        <div><dt>Name</dt><dd>{profile.name}</dd></div><div><dt>Age</dt><dd>{profile.age}</dd></div>
        <div><dt>Location</dt><dd>{profile.location}</dd></div><div><dt>WhatsApp</dt><dd>{profile.phone}</dd></div>
        <div className={styles.fullWidth}><dt>Services</dt><dd>{profile.services.length ? profile.services.join(', ') : 'No services listed'}</dd></div>
        <div className={styles.fullWidth}><dt>About me</dt><dd>{profile.message || 'No description added'}</dd></div>
      </dl>}
    </section>
    <section className={styles.section} aria-labelledby="profile-photos-title">
      <div className={styles.sectionHeading}><div><h2 id="profile-photos-title">Profile photos</h2><p>{profile.photos.length} of 10 photos</p></div>
        {profile.photos.length < 10 && <label className={styles.primary}>Add photos<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={busy} onChange={addPhotos} /></label>}
      </div>
      <div className={styles.photos}>
      {profile.photos.map((photo, index) => <article className={styles.photo} key={photo.key}>
        <img src={photo.url} alt={`${profile.name} profile ${index + 1}`} />
        <div className={styles.actions}>
          <label className={styles.secondary}>Replace<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={(event) => replacePhoto(index, event.target.files?.[0])} /></label>
          <button className={styles.delete} type="button" disabled={busy} onClick={() => deletePhoto(index)}>Delete</button>
        </div>
      </article>)}
      {profile.photos.length === 0 && <p className={styles.empty}>No profile photos yet. Add a photo to get started.</p>}
      </div>
    </section>
    {busy && <p role="status">Saving photos…</p>}
  </section></div>;
}
