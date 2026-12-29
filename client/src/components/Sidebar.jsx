import React from 'react';
import { Link } from 'react-router-dom';
import {
  LogoMark,
  IconGrid,
  IconUser,
  IconFolder,
  IconCode,
  IconExternal,
  IconLogout,
  IconClose
} from './Icons';
import { getInitials } from '../api';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: IconGrid },
  { id: 'profile', label: 'Profile', icon: IconUser },
  { id: 'projects', label: 'Projects', icon: IconFolder },
  { id: 'skills', label: 'Skills', icon: IconCode }
];

function Sidebar({
  activeTab,
  onSelectTab,
  user,
  profile,
  onLogout,
  mobileOpen,
  onCloseMobile
}) {
  const displayName = (profile && profile.name) || (user && user.fullName) || 'Freelancer';
  const displayEmail = (user && user.email) || '';
  const avatarUrl = profile && profile.profileImage;

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand" onClick={onCloseMobile}>
            <LogoMark size={28} />
            <span className="brand-text">FolioCraft</span>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close sidebar"
            onClick={onCloseMobile}
          >
            <IconClose />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
              >
                <Icon />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-section-label">PUBLIC PAGE</div>
        <div className="sidebar-nav">
          <Link
            to={user ? `/portfolio/${user.id}` : '/'}
            className="sidebar-link"
            target="_blank"
            rel="noreferrer"
            onClick={onCloseMobile}
          >
            <IconExternal />
            <span>View My Portfolio</span>
          </Link>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="sidebar-avatar"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="sidebar-avatar-fallback">{getInitials(displayName)}</div>
            )}
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{displayName}</div>
              <div className="sidebar-user-email">{displayEmail}</div>
            </div>
          </div>

          <button type="button" className="sidebar-logout" onClick={onLogout}>
            <IconLogout />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
