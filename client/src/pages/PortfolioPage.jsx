import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, getInitials } from '../api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  IconMail,
  IconMapPin,
  IconExternal,
  IconCopy,
  IconCheck,
  IconArrowRight,
  IconCode,
  IconFolder
} from '../components/Icons';

const LEVEL_WIDTH = {
  Beginner: '35%',
  Intermediate: '62%',
  Advanced: '84%',
  Expert: '96%'
};

function PortfolioPage({ user, onLogout }) {
  const { userId } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPortfolio() {
      setLoading(true);
      setError('');
      try {
        const endpoint = userId
          ? `/api/public/portfolio/${userId}`
          : '/api/public/portfolio';
        const data = await apiRequest(endpoint);
        if (isMounted) {
          setPortfolio(data);
          document.title = data.profile?.name
            ? `${data.profile.name} — Freelancer Portfolio`
            : 'Freelancer Portfolio Builder';
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load portfolio right now.');
          setPortfolio(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadPortfolio();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  const handleCopyEmail = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar user={user} onLogout={onLogout} />
        <div className="full-page-loader">
          <div className="spinner" />
          <p>Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (error || !portfolio || !portfolio.profile) {
    return (
      <div className="page-wrapper">
        <Navbar user={user} onLogout={onLogout} />
        <main className="empty-portfolio-state container">
          <div className="empty-card">
            <div className="empty-icon-circle">
              <IconFolder />
            </div>
            <h1>No portfolio published yet</h1>
            <p>
              {error ||
                'Run the optional seed script to preview the sample portfolio, or create your own free account to get started.'}
            </p>
            <div className="empty-actions">
              <Link to="/signup" className="btn btn-primary">
                Create Your Portfolio
                <IconArrowRight />
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const { profile, projects = [], skills = [] } = portfolio;

  // Group skill categories cleanly for visual clarity
  const skillCategories = [...new Set(skills.map((s) => s.category || 'General'))];

  return (
    <div className="page-wrapper">
      <Navbar user={user} onLogout={onLogout} portfolioName={profile.name} />

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-content">
              <p className="hero-eyebrow">
                {profile.location ? `Based in ${profile.location}` : 'Independent Freelancer'}
              </p>
              <h1 className="hero-title">{profile.name}</h1>
              <p className="hero-profession">{profile.profession}</p>
              <p className="hero-subtitle">
                {(() => {
                  if (!profile.about) {
                    return 'Crafting clean, responsive web experiences tailored for startups and growing businesses.';
                  }
                  const maxLen = 180;
                  if (profile.about.length <= maxLen) return profile.about;
                  const clipped = profile.about.slice(0, maxLen);
                  const lastSpace = clipped.lastIndexOf(' ');
                  return `${(lastSpace > 120 ? clipped.slice(0, lastSpace) : clipped).trim()}...`;
                })()}
              </p>

              <div className="hero-buttons">
                <a href="#projects" className="btn btn-white btn-lg">
                  Explore Projects
                  <IconArrowRight />
                </a>
                <a href="#contact" className="btn btn-hero-outline btn-lg">
                  Contact Me
                </a>
              </div>

              <div className="hero-metrics">
                <div className="hero-metric">
                  <strong>{projects.length}</strong>
                  <span>{projects.length === 1 ? 'Project' : 'Projects'}</span>
                </div>
                <div className="hero-metric-divider" />
                <div className="hero-metric">
                  <strong>{skills.length}</strong>
                  <span>{skills.length === 1 ? 'Skill' : 'Skills'}</span>
                </div>
                <div className="hero-metric-divider" />
                <div className="hero-metric">
                  <strong>{skillCategories.length || 1}</strong>
                  <span>Focus Areas</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-portrait-card">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.name}
                    className="hero-portrait-img"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className="hero-portrait-fallback"
                  style={{ display: profile.profileImage ? 'none' : 'flex' }}
                >
                  <span>{getInitials(profile.name)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="section">
          <div className="container about-grid">
            <div className="section-heading-col">
              <span className="section-label">About Me</span>
              <h2 className="section-title">Turning ideas into clean, reliable software</h2>
            </div>

            <div className="about-body-col">
              <p className="about-text">
                {profile.about ||
                  'I help founders and teams design and build modern web applications that look sharp and perform smoothly on every device.'}
              </p>

              <div className="about-meta-row">
                {profile.email && (
                  <div className="about-meta-item">
                    <div className="about-meta-icon">
                      <IconMail />
                    </div>
                    <div>
                      <span className="about-meta-label">Email</span>
                      <a href={`mailto:${profile.email}`} className="about-meta-value">
                        {profile.email}
                      </a>
                    </div>
                  </div>
                )}

                {profile.location && (
                  <div className="about-meta-item">
                    <div className="about-meta-icon">
                      <IconMapPin />
                    </div>
                    <div>
                      <span className="about-meta-label">Location</span>
                      <span className="about-meta-value">{profile.location}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section id="skills" className="section section-tinted">
          <div className="container">
            <div className="section-header-center">
              <span className="section-label">Core Expertise</span>
              <h2 className="section-title">Skills & Technologies</h2>
              <p className="section-desc">
                Tools and technologies I use regularly to build modern full-stack applications.
              </p>
            </div>

            {skills.length === 0 ? (
              <div className="inline-empty-box">
                <IconCode />
                <p>No skills added yet. Sign in to the dashboard to showcase your stack.</p>
              </div>
            ) : (
              <div className="skills-grid">
                {skills.map((skill) => (
                  <article key={skill.id} className="skill-card">
                    <div className="skill-card-top">
                      <div>
                        <h3 className="skill-name">{skill.name}</h3>
                        <span className="skill-category">{skill.category}</span>
                      </div>
                      <span className={`level-badge level-${(skill.level || 'Intermediate').toLowerCase()}`}>
                        {skill.level}
                      </span>
                    </div>
                    <div className="skill-bar-track" aria-hidden="true">
                      <div
                        className="skill-bar-fill"
                        style={{ width: LEVEL_WIDTH[skill.level] || '60%' }}
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured Projects Section */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-header-split">
              <div>
                <span className="section-label">Selected Work</span>
                <h2 className="section-title">Featured Projects</h2>
              </div>
              <p className="section-desc-right">
                A curated collection of recent builds crafted with attention to usability and performance.
              </p>
            </div>

            {projects.length === 0 ? (
              <div className="inline-empty-box">
                <IconFolder />
                <p>No projects published yet. Add your first project from the dashboard.</p>
              </div>
            ) : (
              <div className="projects-grid">
                {projects.map((project) => (
                  <article key={project.id} className="project-card">
                    <div className="project-image-wrap">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="project-image"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const fallback = e.currentTarget.nextElementSibling;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div
                        className="project-image-fallback"
                        style={{ display: project.imageUrl ? 'none' : 'flex' }}
                      >
                        <span>{getInitials(project.title)}</span>
                      </div>
                    </div>

                    <div className="project-body">
                      <h3 className="project-title">{project.title}</h3>
                      <p className="project-desc">{project.description}</p>

                      <div className="tech-list">
                        {(project.technologies || []).map((tech, idx) => (
                          <span key={`${project.id}-${tech}-${idx}`} className="tech-tag">
                            {tech}
                          </span>
                        ))}
                      </div>

                      {project.projectLink && (
                        <div className="project-card-footer">
                          <a
                            href={project.projectLink}
                            target="_blank"
                            rel="noreferrer"
                            className="project-link"
                          >
                            <span>View Project</span>
                            <IconExternal />
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="section section-contact">
          <div className="container">
            <div className="contact-banner">
              <div className="contact-banner-text">
                <span className="section-label">Get in Touch</span>
                <h2>Have a project in mind? Let&apos;s work together.</h2>
                <p>
                  Feel free to reach out for freelance collaborations, web development projects, or just to say hello.
                </p>
              </div>

              <div className="contact-banner-actions">
                {profile.email ? (
                  <>
                    <div className="contact-email-box">
                      <IconMail />
                      <span>{profile.email}</span>
                    </div>
                    <div className="contact-btn-group">
                      <a href={`mailto:${profile.email}`} className="btn btn-primary btn-lg">
                        Send an Email
                        <IconArrowRight />
                      </a>
                      <button
                        type="button"
                        className="btn btn-secondary btn-lg"
                        onClick={() => handleCopyEmail(profile.email)}
                      >
                        {copiedEmail ? <IconCheck /> : <IconCopy />}
                        {copiedEmail ? 'Copied!' : 'Copy Email'}
                      </button>
                    </div>
                  </>
                ) : (
                  <Link to="/login" className="btn btn-primary btn-lg">
                    Add Contact Email
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer profile={profile} />
    </div>
  );
}

export default PortfolioPage;
