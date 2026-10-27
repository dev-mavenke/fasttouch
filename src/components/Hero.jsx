// src/components/Hero.jsx
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import styles from '../styles/Hero.module.css';

const slides = [
  '/images/Hero-slides1.jpg',
  '/images/Hero-slides2.jpg',
  '/images/Hero-slides3.jpg',
  '/images/Hero-slides4.jpg',
  '/images/Hero-slides5.jpg',
  '/images/Hero-slides6.jpg',
  '/images/Hero-slides7.jpg',
  '/images/Hero-slides8.jpg',
  '/images/Hero-slides9.jpg',
];

export default function Hero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className={styles.hero}>
      {/* Left: Text */}
      <div className={styles.left}>
        <h1 className={styles.title}>
          A quieter kind of night out.
          <span className={styles.highlight}> Meet Nairobi’s independent providers.</span>
        </h1>
        <p className={styles.description}>
          Browse profiles, compare services, and make a booking directly. Incall and outcall appointments are available across Nairobi.
        </p>
        <Link to="/profiles" className={styles.cta}>
          Browse profiles
        </Link>
      </div>

      {/* Right: Rotating Photos */}
      <div className={styles.right}>
        {slides.map((src, index) => (
          <img
            key={index}
            src={src}
            alt=""
            className={`${styles.slide} ${index === current ? styles.activeSlide : ''}`}
            loading="lazy"
          />
        ))}
      </div>
    </section>
  );
}
