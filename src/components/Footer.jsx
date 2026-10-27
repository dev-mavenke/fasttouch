import styles from '../styles/Footer.module.css';

function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>
        © 2026 Fast Touch · Nairobi
      </p>

      <p className={styles.tagline}>
        Browse profiles and services
      </p>

      <p className={styles.discreet}>
        For adults 18 and over
      </p>
    </footer>
  );
}

export default Footer;
