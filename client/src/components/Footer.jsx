import React from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from './Icons';

function Footer({ profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <LogoMark size={26} />
            <span className="brand-text">
              {profile && profile.name ? profile.name : 'FolioCraft'}
            </span>
          </Link>
          <p className="footer-tagline">
            {profile && profile.profession
              ? profile.profession
              : 'Freelancer Portfolio Builder — Built with React, Express & MongoDB.'}
          </p>
        </div>

        <div className="footer-links">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
          <Link to="/login">Dashboard Login</Link>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {year} {profile && profile.name ? profile.name : 'Freelancer Portfolio Builder'}. All rights reserved.
        </span>
        {profile && profile.email && (
          <a href={`mailto:${profile.email}`} className="footer-email">
            {profile.email}
          </a>
        )}
      </div>
    </footer>
  );
}

export default Footer;
