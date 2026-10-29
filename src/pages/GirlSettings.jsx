import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authClient } from '../lib/auth';
import styles from '../styles/GirlSettings.module.css';

export default function GirlSettings() {
  const session = authClient.useSession();
  const user = session.data?.user;
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const saveAccount = async (event) => {
    event.preventDefault();
    setError(''); setNotice(''); setSavingAccount(true);
    try {
      const result = await authClient.updateUser({ name: name.trim() });
      if (result.error) throw result.error;
      setNotice('Account name updated.');
    } catch (err) { setError(err.message || 'Unable to update your account details.'); }
    finally { setSavingAccount(false); }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setError(''); setNotice('');
    if (newPassword.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword });
      if (result.error) throw result.error;
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setNotice('Password updated.');
    } catch (err) { setError(err.message || 'Unable to change your password.'); }
    finally { setSavingPassword(false); }
  };

  if (session.isPending) return <div className={styles.page}><p>Loading account settings…</p></div>;
  if (!user) return <div className={styles.page}><section className={styles.panel}>
    <h1>Settings</h1><p>Sign in to manage your account.</p><Link className={styles.primary} to="/girl-auth">Sign in</Link>
  </section></div>;

  return <div className={styles.page}>
    <div className={styles.content}>
      <header className={styles.heading}>
        <div><p className={styles.eyebrow}>ACCOUNT</p><h1>Settings</h1><p>Manage your sign-in details.</p></div>
        <Link className={styles.backLink} to="/my-profile">Back to My Profile</Link>
      </header>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <section className={styles.panel}>
        <div className={styles.sectionTitle}><h2>Account information</h2><p>Your email is used to sign in.</p></div>
        <form className={styles.form} onSubmit={saveAccount}>
          <label>Account name<input required maxLength="100" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Email address<input value={user.email || ''} readOnly aria-describedby="email-note" /></label>
          <p id="email-note" className={styles.hint}>Your email address is managed by your Neon Auth account.</p>
          <button className={styles.primary} type="submit" disabled={savingAccount}>{savingAccount ? 'Saving…' : 'Save account details'}</button>
        </form>
      </section>

      <section className={styles.panel}>
        <div className={styles.sectionTitle}><h2>Password</h2><p>Email and password accounts can change their password here. Google sign-ins manage security with Google.</p></div>
        <form className={styles.form} onSubmit={changePassword}>
          <label>Current password<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
          <label>New password<input type="password" autoComplete="new-password" minLength="8" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" minLength="8" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
          <button className={styles.primary} type="submit" disabled={savingPassword}>{savingPassword ? 'Updating…' : 'Update password'}</button>
        </form>
      </section>
    </div>
  </div>;
}
