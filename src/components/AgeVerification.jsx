// src/components/AgeVerification.jsx
import { useState } from 'react';
import styles from '../styles/AgeVerification.module.css';

export default function AgeVerification() {
  const [verified, setVerified] = useState(() => sessionStorage.getItem('ageVerified') === 'true');
  const [showPopup, setShowPopup] = useState(false);

  const openBooking = () => {
    if (verified) {
      document.getElementById('open-booking-popup')?.click();
    } else {
      setShowPopup(true);
    }
  };

  const confirm = () => {
    sessionStorage.setItem('ageVerified', 'true');
    setVerified(true);
    setShowPopup(false);
    document.getElementById('open-booking-popup')?.click();
  };

  return (
    <>
      {/* Floating Button – only handles age gate */}
      <button onClick={openBooking} className={styles.floatBtn}>
        Book Now
      </button>

      {/* Age Popup */}
      {showPopup && (
        <div className={styles.overlay}>
          <div className={styles.popup}>
            <h2>18+ Only</h2>
            <p>You must be 18 years or older to continue.</p>
            <div className={styles.btns}>
              <button onClick={confirm} className={styles.yes}>Yes, I'm 18+</button>
              <button onClick={() => window.location.href = 'https://google.com'} className={styles.no}>No, Exit</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
