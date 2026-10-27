// src/components/Header.jsx
import { Link, NavLink } from 'react-router-dom';
import styles from '../styles/Header.module.css';

function Header() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
       
        <Link to="/" className={styles.logoLink} aria-label="Fast Touch home">
          <img src="/logo.png" alt="Fast Touch" className={styles.logo} />
        </Link>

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
              Join
            </NavLink>
          </li>

        </ul>
      </nav>
    </header>
  );
}

export default Header;
