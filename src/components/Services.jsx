// src/components/Services.jsx
import { Link } from 'react-router-dom';
import styles from '../styles/Services.module.css';

function Services() {
  const services = [
    { name: "Full Service", desc: "Everything you desire – no limits", price: "KSh 8,000 – 15,000/hr" },
    { name: "Anal Sex", desc: "Tight backdoor pleasure – fully prepared", price: "KSh 10,000 – 20,000/hr" },
    { name: "BDSM", desc: "Domination, bondage, spanking & toys", price: "KSh 12,000 – 25,000/hr" },
    { name: "Threesome", desc: "Double the girls, double the fun", price: "From KSh 20,000/hr" },
    { name: "Deep Throat", desc: "Full-length oral – no gag, pure pleasure", price: "KSh 5,000 – 8,000/hr" },
    { name: "French Kissing", desc: "Passionate, real girlfriend-style kissing", price: "Included in GFE" },
    { name: "Girlfriend Experience", desc: "Kissing, cuddling, dates & intimacy", price: "KSh 10,000 – 18,000/hr" },
    { name: "Dinner Date", desc: "Classy dinner + private dessert", price: "KSh 15,000 + dinner" },
    { name: "CIM", desc: "Come in mouth – she swallows", price: "KSh 3,000 – 5,000 extra" },
    { name: "COB", desc: "Come on body or breasts", price: "KSh 2,000 – 4,000 extra" },
    { name: "Lesbian Shows", desc: "Two girls playing while you watch or join", price: "From KSh 20,000/hr" },
    { name: "Foot Fetish", desc: "Worship, licking, massage & footjobs", price: "KSh 5,000 – 10,000/hr" },
    { name: "Face Sitting", desc: "Full oral pleasure with her on top", price: "KSh 6,000 – 10,000/hr" },
    { name: "Golden Shower", desc: "Pee play – giving or receiving", price: "KSh 5,000 – 8,000 extra" },
    { name: "Overnight", desc: "Full night of passion (8hrs+)", price: "KSh 40,000 – 80,000" },
    { name: "Stripping", desc: "Private sexy striptease & lap dance", price: "KSh 6,000 – 12,000/hr" },
    { name: "Webcam Sex", desc: "Naughty live video session", price: "KSh 3,000 – 6,000/session" },
  ];

  return (
    <section className={styles.services}>
      <div className={styles.container}>
        <h1 className={styles.title}>Services</h1>
        <p className={styles.subtitle}>Explore available services and profiles across Nairobi.</p>
        <div className={styles.grid}>
          {services.map((service) => (
            <Link
              key={service.name}
              to={`/service/${service.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              className={styles.card}
            >
              <h3>{service.name}</h3>
              <p className={styles.desc}>{service.desc}</p>
              <p className={styles.price}>{service.price}</p>
            </Link>
          ))}
        </div>

        <div className={styles.bottom}>
          <p>Serving Westlands, Karen, Kileleshwa, Lavington, CBD, Thika Road, and Ruiru.</p>
          <Link to="/profiles" className={styles.bigbtn}>
            Browse profiles
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Services;
