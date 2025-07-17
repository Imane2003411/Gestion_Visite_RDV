// src/components/Footer.js
import React from 'react';
import { FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div>
        <h4>Contact</h4>
        <p><FaMapMarkerAlt /> 123 Rue de l'Entreprise, Fès</p>
        <p><FaPhoneAlt /> +212 6 12 34 56 78</p>
        <p>Email : contact@entreprise.com</p>
      </div>
      <div className="footer-copy">
        &copy; 2025 VISIT US - Tous droits réservés.
      </div>
    </footer>
  );
}
