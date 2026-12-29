import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogoMark, IconMenu, IconClose } from './Icons';

function Navbar({ user, onLogout, portfolioName }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isPortfolioView = location.pathname === '/' || location.pathname.startsWith('/portfolio/');

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <LogoMark size={30} />
          <span className="brand-text">
            {portfolioName ? portfolioName : 'FolioCraft'}
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`} aria-label="Primary navigation">
          {isPortfolioView && (
            <div className="nav-anchors">
              <a href="#about" onClick={closeMenu}>About</a>
              <a href="#skills" onClick={closeMenu}>Skills</a>
              <a href="#projects" onClick={closeMenu}>Projects</a>
              <a href="#contact" onClick={closeMenu}>Contact</a>
            </div>
          )}

          <div className="nav-actions">
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Dashboard
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    closeMenu();
                    onLogout();
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Build Yours
                </Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <IconClose /> : <IconMenu />}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
