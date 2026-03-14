import { useState } from 'react';
import { usePaystackPayment } from 'react-paystack';
import { FaWhatsapp, FaTimes } from 'react-icons/fa';
import styles from '../styles/BookingForm.module.css';

import { db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';

const girls = ['Aisha', 'Jamila', 'Nia', 'Maya', 'Lila', 'Sasha', 'Sophie'];
const locations = ['Westlands', 'Karen', 'Kileleshwa', 'Lavington', 'CBD', 'Thika Road', 'Ruiru', 'Mombasa Road'];

export default function BookingForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [girl, setGirl] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('Outcall');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  // PAYSTACK LIVE PUBLIC KEY (from your dashboard)
  const PAYSTACK_PUBLIC_KEY = "pk_test_key_here";

  const config = {
    reference: 'FASTTOUCH-' + Math.floor((Math.random() * 1000000000) + 1),
    email: "client@fasttouch.com",
    amount: 500000, // 5000 KES in cents/kobo
    publicKey: PAYSTACK_PUBLIC_KEY,
    currency: "KES",
    metadata: {
      custom_fields: [
        { display_name: "Name", variable_name: "name", value: name },
        { display_name: "Phone", variable_name: "phone", value: phone },
        { display_name: "Girl", variable_name: "girl", value: girl },
        { display_name: "Service", variable_name: "type", value: type },
        { display_name: "Date", variable_name: "date", value: date },
        { display_name: "Time", variable_name: "time", value: time }
      ]
    }
  };

  const initializePayment = usePaystackPayment(config);

  // WHATSAPP BOOKING
  const sendBooking = (e) => {
    e.preventDefault();
    if (!name || !phone || !girl || !date || !time) {
      alert('Please fill all required fields');
      return;
    }

    const msg = `NEW BOOKING 🔥\n\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Girl: ${girl}\n` +
      `Service: ${type}\n` +
      `${type === 'Outcall' ? `Location: ${location || 'Hotel/Apartment'}` : 'Location: Incall (arranged)'}\n` +
      `Date: ${date}\n` +
      `Time: ${time}`;

    window.open(`https://wa.me/254107316236?text=${encodeURIComponent(msg)}`, '_blank');
    alert('Booking request sent! We’ll reply on WhatsApp shortly.');
    setIsOpen(false);
    resetForm();
  };

  // PAYSTACK PAYMENT (with react-paystack)
  const payWithPaystack = (e) => {
    e.preventDefault();
    if (!name || !phone || !girl || !date || !time) {
      alert('Please fill all required fields');
      return;
    }

    const onSuccess = async (reference) => {
      try {
        // Save the verified payment to Firebase Database
        await addDoc(collection(db, "bookings"), {
          name,
          phone,
          girl,
          type,
          location: type === 'Outcall' ? location : 'Incall',
          date,
          time,
          paymentReference: reference.reference,
          status: reference.status,
          transactionId: reference.trans || reference.transaction,
          amount: 5000,
          createdAt: new Date()
        });

        // Send WhatsApp with the verified Paid Reference
        const msg = `NEW PAID BOOKING 🔥\n\n` +
          `Name: ${name}\n` +
          `Phone: ${phone}\n` +
          `Girl: ${girl}\n` +
          `Service: ${type}\n` +
          `${type === 'Outcall' ? `Location: ${location || 'Hotel/Apartment'}` : 'Location: Incall (arranged)'}\n` +
          `Date: ${date}\n` +
          `Time: ${time}\n\n` +
          `✅ PAYMENT VERIFIED \n` +
          `Ref: ${reference.reference}`;

        window.open(`https://wa.me/254107316236?text=${encodeURIComponent(msg)}`, '_blank');

        alert(`Payment successful! Reference: ${reference.reference}`);
        setIsOpen(false);
        resetForm();
      } catch (err) {
        console.error("Error saving booking:", err);
        alert('Payment successful, but error logging context. Ref: ' + reference.reference);
      }
    };

    const onClose = () => {
      alert('Payment cancelled');
    };

    initializePayment(onSuccess, onClose);
  };

  const resetForm = () => {
    setName(''); setPhone(''); setGirl(''); setLocation(''); setDate(''); setTime('');
  };

  return (
    <>
      <button id="open-booking-popup" onClick={() => setIsOpen(true)} style={{ display: 'none' }} />

      <button onClick={() => setIsOpen(true)} className={styles.trigger}>
        <FaWhatsapp size={34} />
        <span>Book Now</span>
      </button>

      {isOpen && (
        <div className={styles.overlay}>
          <div className={styles.popup}>
            <button onClick={() => setIsOpen(false)} className={styles.close}>
              <FaTimes />
            </button>

            <h2>Book Your Experience</h2>

            <form onSubmit={sendBooking}>
              <input placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} required />
              <input placeholder="Phone Number (e.g. 0712345678)" value={phone} onChange={e => setPhone(e.target.value)} required />

              <select value={girl} onChange={e => setGirl(e.target.value)} required>
                <option value="">Select Girl</option>
                {girls.map(g => <option key={g}>{g}</option>)}
              </select>

              <div className={styles.toggle}>
                <button type="button" className={type === 'Outcall' ? styles.active : ''} onClick={() => setType('Outcall')}>
                  Outcall
                </button>
                <button type="button" className={type === 'Incall' ? styles.active : ''} onClick={() => setType('Incall')}>
                  Incall
                </button>
              </div>

              {type === 'Outcall' && (
                <select value={location} onChange={e => setLocation(e.target.value)}>
                  <option value="">Your Location (Hotel/Apartment)</option>
                  {locations.map(loc => <option key={loc}>{loc}</option>)}
                </select>
              )}

              <input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
              <input
                type="time"
                value={time || ''}
                onChange={e => setTime(e.target.value)}
                step="60"
                required
              />

              <button type="submit" className={styles.submit}>
                <FaWhatsapp /> Send Booking via WhatsApp
              </button>

              <button type="button" onClick={payWithPaystack} className={styles.paystackBtn}>
                Pay with Paystack (Secure)
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}