// src/components/Header.jsx
import { NavLink } from 'react-router-dom';
import styles from '../styles/Header.module.css';

function Header() {
  const openBookingPopup = () => {
    document.getElementById('open-booking-popup')?.click();
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
       
        <a href="/" className={styles.logoLink}>
          <img src="/logo.png" alt="Fast Touch" className={styles.logo} />
        </a>

        <ul className={styles.navList}>
          <li>
            <NavLink to="/" className={styles.pinkBtn} end>
              Home
            </NavLink>
          </li>

          <li>
            <NavLink to="/profiles" className={styles.pinkBtn}>
              Profiles
            </NavLink>
          </li>

          <li>
            <NavLink to="/services" className={styles.pinkBtn}>
              Services
            </NavLink>
          </li>


          <li>
            <NavLink to="/join" className={styles.goldBtn}>
              Join as Escort
            </NavLink>
          </li>

        </ul>
      </nav>
    </header>
  );
}

export default Header;