import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, getInitials } from '../api';
import Sidebar from '../components/Sidebar';
import {
  IconMenu,
  IconExternal,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconCheck,
  IconFolder,
  IconCode,
  IconUser,
  IconSearch,
  IconClose,
  IconGlobe
} from '../components/Icons';

const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'Tools', 'Design', 'Other'];
const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const EMPTY_PROJECT_FORM = {
  title: '',
  description: '',
  technologies: '',
  imageUrl: '',
  projectLink: ''
};

const EMPTY_SKILL_FORM = {
  name: '',
  category: 'Frontend',
  level: 'Intermediate'
};

const TAB_TITLES = {
  overview: { title: 'Dashboard Overview', subtitle: 'Track your portfolio status and quick actions.' },
  profile: { title: 'Profile Management', subtitle: 'Update how clients see you on your public portfolio.' },
  projects: { title: 'Project Management', subtitle: 'Add, edit, or remove projects displayed in your portfolio.' },
  skills: { title: 'Skills Management', subtitle: 'Maintain your technical stack and proficiency levels.' }
};

function DashboardPage({ user, onLogout, onUserUpdated }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Portfolio data loaded from MongoDB
  const [profile, setProfile] = useState({
    name: '',
    profession: '',
    about: '',
    email: '',
    location: '',
    profileImage: ''
  });
  const [profileForm, setProfileForm] = useState({
    name: '',
    profession: '',
    about: '',
    email: '',
    location: '',
    profileImage: ''
  });
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);

  // Saving flags
  const [savingProfile, setSavingProfile] = useState(false);

  // Project modal & search
  const [projectSearch, setProjectSearch] = useState('');
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [savingProject, setSavingProject] = useState(false);

  // Skill form
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL_FORM);
  const [savingSkill, setSavingSkill] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current && current.message === message ? null : current));
    }, 3200);
  };

  useEffect(() => {
    document.title = 'Dashboard — Freelancer Portfolio Builder';

    async function loadDashboardData() {
      setLoading(true);
      try {
        const [profileRes, projectsRes, skillsRes] = await Promise.all([
          apiRequest('/api/profile'),
          apiRequest('/api/projects'),
          apiRequest('/api/skills')
        ]);

        const loadedProfile = profileRes.profile || {};
        setProfile(loadedProfile);
        setProfileForm({
          name: loadedProfile.name || '',
          profession: loadedProfile.profession || '',
          about: loadedProfile.about || '',
          email: loadedProfile.email || '',
          location: loadedProfile.location || '',
          profileImage: loadedProfile.profileImage || ''
        });
        setProjects(projectsRes.projects || []);
        setSkills(skillsRes.skills || []);
      } catch (err) {
        if (err.status === 401) {
          onLogout();
          return;
        }
        showToast(err.message || 'Failed to load dashboard data.', 'error');
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [onLogout]);

  // Calculate simple profile completion percentage
  const profileChecks = [
    Boolean(profile.name),
    Boolean(profile.profession),
    Boolean(profile.about && profile.about.length > 20),
    Boolean(profile.email),
    Boolean(profile.profileImage),
    projects.length > 0,
    skills.length > 0
  ];
  const completionPercent = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  const publicPortfolioUrl = `${window.location.origin}/portfolio/${user.id}`;

  const handleCopyPortfolioLink = async () => {
    try {
      await navigator.clipboard.writeText(publicPortfolioUrl);
      setCopiedLink(true);
      showToast('Public portfolio link copied!');
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      showToast('Could not copy link automatically.', 'error');
    }
  };

  // =========================================================
  // Profile Handlers
  // =========================================================

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.profession.trim() || !profileForm.email.trim()) {
      showToast('Name, profession, and email are required.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      const data = await apiRequest('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm)
      });
      setProfile(data.profile);
      if (onUserUpdated && user) {
        onUserUpdated({ ...user, fullName: data.profile.name });
      }
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // =========================================================
  // Project CRUD Handlers
  // =========================================================

  const openAddProjectModal = () => {
    setEditingProjectId(null);
    setProjectForm(EMPTY_PROJECT_FORM);
    setShowProjectModal(true);
  };

  const openEditProjectModal = (project) => {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title || '',
      description: project.description || '',
      technologies: (project.technologies || []).join(', '),
      imageUrl: project.imageUrl || '',
      projectLink: project.projectLink || ''
    });
    setShowProjectModal(true);
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      showToast('Project title is required.', 'error');
      return;
    }
    if (projectForm.description.trim().length < 10) {
      showToast('Please write a description of at least 10 characters.', 'error');
      return;
    }
    if (!projectForm.technologies.trim()) {
      showToast('Enter at least one technology (comma-separated).', 'error');
      return;
    }

    setSavingProject(true);
    try {
      if (editingProjectId) {
        const data = await apiRequest(`/api/projects/${editingProjectId}`, {
          method: 'PUT',
          body: JSON.stringify(projectForm)
        });
        setProjects((prev) =>
          prev.map((item) => (item.id === editingProjectId ? data.project : item))
        );
        showToast('Project updated successfully!');
      } else {
        const data = await apiRequest('/api/projects', {
          method: 'POST',
          body: JSON.stringify(projectForm)
        });
        setProjects((prev) => [data.project, ...prev]);
        showToast('New project added!');
      }
      setShowProjectModal(false);
      setProjectForm(EMPTY_PROJECT_FORM);
      setEditingProjectId(null);
    } catch (err) {
      showToast(err.message || 'Unable to save project.', 'error');
    } finally {
      setSavingProject(false);
    }
  };

  // =========================================================
  // Skill CRUD Handlers
  // =========================================================

  const handleSkillSubmit = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) {
      showToast('Skill name is required.', 'error');
      return;
    }

    setSavingSkill(true);
    try {
      if (editingSkillId) {
        const data = await apiRequest(`/api/skills/${editingSkillId}`, {
          method: 'PUT',
          body: JSON.stringify(skillForm)
        });
        setSkills((prev) =>
          prev.map((item) => (item.id === editingSkillId ? data.skill : item))
        );
        showToast('Skill updated successfully!');
      } else {
        const data = await apiRequest('/api/skills', {
          method: 'POST',
          body: JSON.stringify(skillForm)
        });
        setSkills((prev) => [...prev, data.skill]);
        showToast('Skill added!');
      }
      setEditingSkillId(null);
      setSkillForm(EMPTY_SKILL_FORM);
    } catch (err) {
      showToast(err.message || 'Unable to save skill.', 'error');
    } finally {
      setSavingSkill(false);
    }
  };

  const startEditSkill = (skill) => {
    setEditingSkillId(skill.id);
    setSkillForm({
      name: skill.name,
      category: skill.category || 'Frontend',
      level: skill.level || 'Intermediate'
    });
  };

  const cancelEditSkill = () => {
    setEditingSkillId(null);
    setSkillForm(EMPTY_SKILL_FORM);
  };

  // =========================================================
  // Confirm Delete Handler (Projects & Skills)
  // =========================================================

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      if (deleteTarget.type === 'project') {
        await apiRequest(`/api/projects/${deleteTarget.id}`, { method: 'DELETE' });
        setProjects((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        showToast('Project deleted.');
      } else if (deleteTarget.type === 'skill') {
        await apiRequest(`/api/skills/${deleteTarget.id}`, { method: 'DELETE' });
        setSkills((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        if (editingSkillId === deleteTarget.id) {
          cancelEditSkill();
        }
        showToast('Skill deleted.');
      }
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete item.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredProjects = projects.filter((proj) => {
    const query = projectSearch.trim().toLowerCase();
    if (!query) return true;
    const inTitle = proj.title.toLowerCase().includes(query);
    const inDesc = proj.description.toLowerCase().includes(query);
    const inTech = (proj.technologies || []).some((t) => t.toLowerCase().includes(query));
    return inTitle || inDesc || inTech;
  });

  const techPreviewTags = projectForm.technologies
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const tabMeta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <div className="dashboard-layout">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        profile={profile}
        onLogout={onLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="dashboard-main">
        {/* Topbar */}
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <IconMenu />
            </button>
            <div>
              <h1 className="topbar-title">{tabMeta.title}</h1>
              <p className="topbar-subtitle">{tabMeta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            <Link
              to={`/portfolio/${user.id}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <IconExternal />
              <span>View Portfolio</span>
            </Link>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className={`toast toast-${toast.type}`} role="status">
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              <IconClose />
            </button>
          </div>
        )}

        <main className="dashboard-content">
          {loading ? (
            <div className="dashboard-loader">
              <div className="spinner" />
              <p>Loading your workspace...</p>
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="dashboard-section">
                  <div className="welcome-banner">
                    <div>
                      <span className="welcome-eyebrow">Welcome back</span>
                      <h2>{profile.name || user.fullName}</h2>
                      <p>
                        {profile.profession || 'Set your profession in Profile Management to personalize your portfolio.'}
                      </p>
                    </div>
                    <div className="welcome-actions">
                      <button
                        type="button"
                        className="btn btn-white btn-sm"
                        onClick={() => {
                          setActiveTab('projects');
                          openAddProjectModal();
                        }}
                      >
                        <IconPlus />
                        Add Project
                      </button>
                      <button
                        type="button"
                        className="btn btn-hero-outline btn-sm"
                        onClick={() => setActiveTab('profile')}
                      >
                        Edit Profile
                      </button>
                    </div>
                  </div>

                  {/* Summary Stat Cards */}
                  <div className="stats-grid">
                    <div className="stat-card" onClick={() => setActiveTab('projects')} role="button" tabIndex={0}>
                      <div className="stat-icon-wrap">
                        <IconFolder />
                      </div>
                      <div className="stat-value">{projects.length}</div>
                      <div className="stat-label">Total Projects</div>
                    </div>

                    <div className="stat-card" onClick={() => setActiveTab('skills')} role="button" tabIndex={0}>
                      <div className="stat-icon-wrap">
                        <IconCode />
                      </div>
                      <div className="stat-value">{skills.length}</div>
                      <div className="stat-label">Total Skills</div>
                    </div>

                    <div className="stat-card" onClick={() => setActiveTab('profile')} role="button" tabIndex={0}>
                      <div className="stat-icon-wrap">
                        <IconUser />
                      </div>
                      <div className="stat-value">{completionPercent}%</div>
                      <div className="stat-label">Profile Complete</div>
                    </div>
                  </div>

                  {/* Shareable Public Link */}
                  <div className="panel-card share-card">
                    <div className="share-card-info">
                      <div className="share-icon">
                        <IconGlobe />
                      </div>
                      <div>
                        <h3>Your Public Portfolio URL</h3>
                        <p className="share-url">{publicPortfolioUrl}</p>
                      </div>
                    </div>
                    <div className="share-card-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleCopyPortfolioLink}
                      >
                        {copiedLink ? <IconCheck /> : <IconCopy />}
                        {copiedLink ? 'Copied' : 'Copy Link'}
                      </button>
                      <Link
                        to={`/portfolio/${user.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        Open Live
                        <IconExternal />
                      </Link>
                    </div>
                  </div>

                  {/* Profile Summary + Recent Projects */}
                  <div className="overview-two-col">
                    <div className="panel-card">
                      <div className="panel-header">
                        <h3>Profile Summary</h3>
                        <button
                          type="button"
                          className="text-action-btn"
                          onClick={() => setActiveTab('profile')}
                        >
                          Edit
                        </button>
                      </div>
                      <div className="summary-profile">
                        {profile.profileImage ? (
                          <img
                            src={profile.profileImage}
                            alt={profile.name}
                            className="summary-avatar"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="summary-avatar-fallback">
                            {getInitials(profile.name || user.fullName)}
                          </div>
                        )}
                        <div>
                          <h4>{profile.name || user.fullName}</h4>
                          <p className="muted-text">{profile.profession || 'No profession added'}</p>
                          <p className="muted-text small">{profile.email || user.email}</p>
                        </div>
                      </div>
                      <p className="summary-bio">
                        {profile.about || 'Add an About Me summary so clients understand your strengths and background.'}
                      </p>
                    </div>

                    <div className="panel-card">
                      <div className="panel-header">
                        <h3>Recent Projects</h3>
                        <button
                          type="button"
                          className="text-action-btn"
                          onClick={() => setActiveTab('projects')}
                        >
                          Manage all
                        </button>
                      </div>
                      {projects.length === 0 ? (
                        <div className="mini-empty">
                          <p>You haven&apos;t added any projects yet.</p>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setActiveTab('projects');
                              openAddProjectModal();
                            }}
                          >
                            <IconPlus /> Add First Project
                          </button>
                        </div>
                      ) : (
                        <ul className="recent-list">
                          {projects.slice(0, 4).map((proj) => (
                            <li key={proj.id} className="recent-item">
                              <div>
                                <strong>{proj.title}</strong>
                                <span className="recent-tech">
                                  {(proj.technologies || []).slice(0, 3).join(' · ')}
                                </span>
                              </div>
                              <button
                                type="button"
                                className="icon-btn"
                                title="Edit project"
                                onClick={() => {
                                  setActiveTab('projects');
                                  openEditProjectModal(proj);
                                }}
                              >
                                <IconEdit />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* PROFILE MANAGEMENT TAB */}
              {activeTab === 'profile' && (
                <div className="dashboard-section">
                  <div className="panel-card profile-editor-card">
                    <div className="profile-preview-header">
                      {profileForm.profileImage ? (
                        <img
                          src={profileForm.profileImage}
                          alt="Profile preview"
                          className="profile-editor-avatar"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="profile-editor-avatar-fallback">
                          {getInitials(profileForm.name || user.fullName)}
                        </div>
                      )}
                      <div>
                        <h3>{profileForm.name || 'Your Name'}</h3>
                        <p className="muted-text">{profileForm.profession || 'Your Profession'}</p>
                      </div>
                    </div>

                    <form onSubmit={handleProfileSave} className="editor-form">
                      <div className="form-row-2">
                        <div className="form-group">
                          <label htmlFor="profile-name">Full Name</label>
                          <input
                            id="profile-name"
                            type="text"
                            value={profileForm.name}
                            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                            placeholder="e.g. Aarav Mehta"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="profile-profession">Profession / Headline</label>
                          <input
                            id="profile-profession"
                            type="text"
                            value={profileForm.profession}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, profession: e.target.value })
                            }
                            placeholder="e.g. Full Stack Web Developer"
                            required
                          />
                        </div>
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label htmlFor="profile-email">Contact Email</label>
                          <input
                            id="profile-email"
                            type="email"
                            value={profileForm.email}
                            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                            placeholder="hello@yourdomain.com"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="profile-location">Location (Optional)</label>
                          <input
                            id="profile-location"
                            type="text"
                            value={profileForm.location}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, location: e.target.value })
                            }
                            placeholder="e.g. Mumbai, India"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label htmlFor="profile-image">Profile Image URL</label>
                        <input
                          id="profile-image"
                          type="text"
                          value={profileForm.profileImage}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, profileImage: e.target.value })
                          }
                          placeholder="https://example.com/photo.jpg or /images/avatar-aarav.jpg"
                        />
                        <span className="field-hint">
                          Paste any public image link or leave blank to show your initials.
                        </span>
                      </div>

                      <div className="form-group">
                        <label htmlFor="profile-about">About Me</label>
                        <textarea
                          id="profile-about"
                          rows={5}
                          value={profileForm.about}
                          onChange={(e) => setProfileForm({ ...profileForm, about: e.target.value })}
                          placeholder="Tell visitors about your experience, strengths, and the type of work you love building..."
                        />
                      </div>

                      <div className="form-actions-right">
                        <button type="submit" className="btn btn-primary btn-lg" disabled={savingProfile}>
                          {savingProfile ? 'Saving changes...' : 'Save Profile'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* PROJECT MANAGEMENT TAB */}
              {activeTab === 'projects' && (
                <div className="dashboard-section">
                  <div className="toolbar-row">
                    <div className="search-input-wrap">
                      <IconSearch />
                      <input
                        type="text"
                        placeholder="Search projects by title or tech..."
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                      />
                    </div>
                    <button type="button" className="btn btn-primary" onClick={openAddProjectModal}>
                      <IconPlus />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {filteredProjects.length === 0 ? (
                    <div className="panel-card empty-panel">
                      <div className="empty-icon-circle">
                        <IconFolder />
                      </div>
                      <h3>{projects.length === 0 ? 'No projects yet' : 'No matching projects'}</h3>
                      <p>
                        {projects.length === 0
                          ? 'Add your first project to showcase your skills on your public portfolio.'
                          : 'Try adjusting your search query.'}
                      </p>
                      {projects.length === 0 && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={openAddProjectModal}
                        >
                          <IconPlus /> Add Project
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="dash-projects-grid">
                      {filteredProjects.map((project) => (
                        <article key={project.id} className="dash-project-card">
                          <div className="dash-project-img-wrap">
                            {project.imageUrl ? (
                              <img
                                src={project.imageUrl}
                                alt={project.title}
                                className="dash-project-img"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="dash-project-img-fallback">
                                {getInitials(project.title)}
                              </div>
                            )}
                          </div>

                          <div className="dash-project-body">
                            <h3>{project.title}</h3>
                            <p className="dash-project-desc">{project.description}</p>
                            <div className="tech-list">
                              {(project.technologies || []).map((tech, idx) => (
                                <span key={`${project.id}-${tech}-${idx}`} className="tech-tag">
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <div className="dash-project-actions">
                              {project.projectLink ? (
                                <a
                                  href={project.projectLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-action-btn"
                                >
                                  Live / Repo <IconExternal />
                                </a>
                              ) : (
                                <span className="muted-text small">No link added</span>
                              )}

                              <div className="btn-icon-group">
                                <button
                                  type="button"
                                  className="icon-btn"
                                  title="Edit project"
                                  onClick={() => openEditProjectModal(project)}
                                >
                                  <IconEdit />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn danger"
                                  title="Delete project"
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: 'project',
                                      id: project.id,
                                      label: project.title
                                    })
                                  }
                                >
                                  <IconTrash />
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SKILLS MANAGEMENT TAB */}
              {activeTab === 'skills' && (
                <div className="dashboard-section skills-workspace">
                  <div className="panel-card skill-form-card">
                    <h3>{editingSkillId ? 'Edit Skill' : 'Add New Skill'}</h3>
                    <p className="muted-text small">
                      {editingSkillId
                        ? 'Update the selected skill details below.'
                        : 'Add technologies, frameworks, and tools you know.'}
                    </p>

                    <form onSubmit={handleSkillSubmit} className="editor-form">
                      <div className="form-group">
                        <label htmlFor="skill-name">Skill Name</label>
                        <input
                          id="skill-name"
                          type="text"
                          placeholder="e.g. React.js"
                          value={skillForm.name}
                          onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="skill-category">Category</label>
                        <select
                          id="skill-category"
                          value={skillForm.category}
                          onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                        >
                          {SKILL_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="skill-level">Proficiency Level</label>
                        <select
                          id="skill-level"
                          value={skillForm.level}
                          onChange={(e) => setSkillForm({ ...skillForm, level: e.target.value })}
                        >
                          {SKILL_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>{lvl}</option>
                          ))}
                        </select>
                      </div>

                      <div className="skill-form-btns">
                        <button type="submit" className="btn btn-primary btn-full" disabled={savingSkill}>
                          {savingSkill
                            ? 'Saving...'
                            : editingSkillId
                              ? 'Update Skill'
                              : 'Add Skill'}
                        </button>
                        {editingSkillId && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-full"
                            onClick={cancelEditSkill}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  <div className="panel-card skills-list-card">
                    <div className="panel-header">
                      <h3>Your Skills ({skills.length})</h3>
                    </div>

                    {skills.length === 0 ? (
                      <div className="mini-empty">
                        <p>No skills added yet. Use the form to add your first skill.</p>
                      </div>
                    ) : (
                      <div className="table-responsive">
                        <table className="skills-table">
                          <thead>
                            <tr>
                              <th>Skill</th>
                              <th>Category</th>
                              <th>Proficiency</th>
                              <th className="align-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {skills.map((skill) => (
                              <tr key={skill.id} className={editingSkillId === skill.id ? 'row-editing' : ''}>
                                <td className="skill-cell-name">{skill.name}</td>
                                <td>
                                  <span className="tech-tag">{skill.category}</span>
                                </td>
                                <td>
                                  <span
                                    className={`level-badge level-${(skill.level || 'Intermediate').toLowerCase()}`}
                                  >
                                    {skill.level}
                                  </span>
                                </td>
                                <td className="align-right">
                                  <div className="btn-icon-group justify-end">
                                    <button
                                      type="button"
                                      className="icon-btn"
                                      title="Edit skill"
                                      onClick={() => startEditSkill(skill)}
                                    >
                                      <IconEdit />
                                    </button>
                                    <button
                                      type="button"
                                      className="icon-btn danger"
                                      title="Delete skill"
                                      onClick={() =>
                                        setDeleteTarget({
                                          type: 'skill',
                                          id: skill.id,
                                          label: skill.name
                                        })
                                      }
                                    >
                                      <IconTrash />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Project Modal */}
      {showProjectModal && (
        <div className="modal-overlay" onClick={() => setShowProjectModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2>{editingProjectId ? 'Edit Project' : 'Add New Project'}</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close modal"
                onClick={() => setShowProjectModal(false)}
              >
                <IconClose />
              </button>
            </div>

            <form onSubmit={handleProjectSubmit} className="editor-form">
              <div className="form-group">
                <label htmlFor="proj-title">Project Title</label>
                <input
                  id="proj-title"
                  type="text"
                  placeholder="e.g. ShopNest E-Commerce App"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="proj-desc">Description</label>
                <textarea
                  id="proj-desc"
                  rows={4}
                  placeholder="Describe what the project does, key features, and your role..."
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="proj-tech">Technologies Used</label>
                <input
                  id="proj-tech"
                  type="text"
                  placeholder="e.g. React, Node.js, Express, MongoDB"
                  value={projectForm.technologies}
                  onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                  required
                />
                <span className="field-hint">Separate multiple technologies with commas.</span>
                {techPreviewTags.length > 0 && (
                  <div className="tech-list preview-tags">
                    {techPreviewTags.map((tag, idx) => (
                      <span key={`${tag}-${idx}`} className="tech-tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="proj-image">Project Image URL (Optional)</label>
                <input
                  id="proj-image"
                  type="text"
                  placeholder="https://example.com/screenshot.png or /images/project-ecommerce.jpg"
                  value={projectForm.imageUrl}
                  onChange={(e) => setProjectForm({ ...projectForm, imageUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="proj-link">Project Link (Optional)</label>
                <input
                  id="proj-link"
                  type="text"
                  placeholder="https://github.com/yourname/project"
                  value={projectForm.projectLink}
                  onChange={(e) => setProjectForm({ ...projectForm, projectLink: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowProjectModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingProject}>
                  {savingProject
                    ? 'Saving...'
                    : editingProjectId
                      ? 'Save Changes'
                      : 'Add Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2>Confirm Delete</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close modal"
                onClick={() => setDeleteTarget(null)}
              >
                <IconClose />
              </button>
            </div>
            <p className="confirm-text">
              Are you sure you want to delete <strong>{deleteTarget.label}</strong>? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
