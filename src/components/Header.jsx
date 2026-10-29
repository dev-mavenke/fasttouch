// src/components/Header.jsx
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { authClient } from '../lib/auth';
import { authenticatedFetch } from '../lib/api';
import styles from '../styles/Header.module.css';

function Header() {
  const session = authClient.useSession();
  const user = session.data?.user;
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      setProfileAvatar('');
      return () => { active = false; };
    }
    authenticatedFetch('/api/girls?mine=1')
      .then((response) => response.json())
      .then(({ profile }) => {
        if (active) setProfileAvatar(profile?.photos?.[0]?.url || '');
      })
      .catch(() => {
        if (active) setProfileAvatar('');
      });
    return () => { active = false; };
  }, [user?.id]);

  const signOut = async () => {
    setSignOutError('');
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      setMenuOpen(false);
      setMobileOpen(false);
      navigate('/');
    } catch (error) {
      setSignOutError(error.message || 'Unable to sign out. Please try again.');
    }
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
       
        <Link to="/" className={styles.logoLink} aria-label="Fast Touch home">
          <img src="/logo.png" alt="Fast Touch" className={styles.logo} />
        </Link>

        <button
          className={`${styles.mobileToggle} ${mobileOpen ? styles.mobileToggleOpen : ''}`}
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="primary-navigation"
          onClick={() => setMobileOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>

        <ul className={`${styles.navList} ${mobileOpen ? styles.navListOpen : ''}`} id="primary-navigation">
          <li>
            <NavLink to="/" className={styles.pinkBtn} end onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
          </li>

          <li>
            <NavLink to="/profiles" className={styles.pinkBtn} onClick={() => setMobileOpen(false)}>
              Profiles
            </NavLink>
          </li>

          <li>
            <NavLink to="/services" className={styles.pinkBtn} onClick={() => setMobileOpen(false)}>
              Services
            </NavLink>
          </li>


          {!session.isPending && !user && <li>
            <NavLink to="/girl-auth" className={styles.pinkBtn} onClick={() => setMobileOpen(false)}>Login</NavLink>
          </li>}
          {!session.isPending && user && <li className={styles.accountItem}>
            <NavLink to="/my-profile" className={styles.profileNav} onClick={() => setMobileOpen(false)}>My Profile</NavLink>
            <button
              className={styles.accountButton}
              type="button"
              aria-label="Open account menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {profileAvatar || user.image ? <img className={styles.avatar} src={profileAvatar || user.image} alt="" /> :
                <span className={styles.avatarFallback}>{(user.name || user.email || 'G').trim().charAt(0).toUpperCase()}</span>}
              <span className={styles.accountName}>{user.name || 'My account'}</span>
              <span className={styles.chevron} aria-hidden="true">⌄</span>
            </button>
            {(menuOpen || mobileOpen) && <div className={styles.accountMenu}>
              <p className={styles.menuEmail}>{user.email}</p>
              <Link className={styles.mobileProfileLink} to="/my-profile" onClick={() => { setMenuOpen(false); setMobileOpen(false); }}>My Profile</Link>
              <Link to="/settings" onClick={() => { setMenuOpen(false); setMobileOpen(false); }}>Settings</Link>
              {signOutError && <p className={styles.menuError} role="alert">{signOutError}</p>}
              <button type="button" onClick={signOut}>Log out</button>
            </div>}
          </li>}
          <li>
            <NavLink to="/join" className={styles.goldBtn} onClick={() => setMobileOpen(false)}>
              Join
            </NavLink>
          </li>

        </ul>
      </nav>
    </header>
  );
}

export default Header;
