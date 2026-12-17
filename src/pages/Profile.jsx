import { useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Icon from '../components/common/Icon.jsx';
import { ErrorMessage, Loading } from '../components/common/StateViews.jsx';
import ProfileForm from '../components/profile/ProfileForm.jsx';
import useFetch from '../hooks/useFetch.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getProfile, updateProfile } from '../api/profileApi.js';
import { getInitials } from '../utils/helpers.js';

const themeOptions = [
  { value: 'light', label: 'Light', icon: 'sun', hint: 'Bright and clean' },
  { value: 'dark', label: 'Dark', icon: 'moon', hint: 'Easier on the eyes at night' },
];

export default function Profile() {
  const { data: profile, setData: setProfile, loading, error, refetch } = useFetch(getProfile);
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave(values) {
    setSaving(true);
    try {
      const updated = await updateProfile({ ...profile, ...values });
      setProfile(updated);
      setEditing(false);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  function handleThemeChange(value) {
    setTheme(value);
    showToast(`${value === 'dark' ? 'Dark' : 'Light'} theme applied`);
  }

  let profileContent;
  if (loading) profileContent = <Loading text="Loading profile..." />;
  else if (error) profileContent = <ErrorMessage message={error.message} onRetry={refetch} />;
  else if (editing)
    profileContent = (
      <ProfileForm
        initialValues={profile}
        onSubmit={handleSave}
        onCancel={() => setEditing(false)}
        submitting={saving}
      />
    );
  else
    profileContent = (
      <>
        <div className="profile-head">
          <div className="avatar">{getInitials(profile.name)}</div>
          <div>
            <h3 className="profile-name">{profile.name}</h3>
            <p className="muted">{profile.email}</p>
          </div>
        </div>
        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">University / Faculty</span>
            <span className="detail-value">{profile.university || '-'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Major</span>
            <span className="detail-value">{profile.major || '-'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Academic year</span>
            <span className="detail-value">{profile.academicYear || '-'}</span>
          </div>
        </div>
        <div className="section-sm">
          <span className="detail-label">Bio</span>
          <p className="description">{profile.bio || 'No bio yet.'}</p>
        </div>
      </>
    );

  return (
    <>
      <PageHeader title="Profile & Settings" subtitle="Manage your personal information and preferences." />

      <section className="card">
        <h2 className="card-title">
          Profile information
          {!editing && !loading && !error && (
            <button className="btn btn-secondary" onClick={() => setEditing(true)}>
              <Icon name="edit" size={16} /> Edit profile
            </button>
          )}
        </h2>
        {profileContent}
      </section>

      <section className="card section">
        <h2 className="card-title">Preferences</h2>
        <p className="field-label">Theme</p>
        <div className="theme-options" role="radiogroup" aria-label="Theme">
          {themeOptions.map((option) => (
            <label key={option.value} className={`theme-option ${theme === option.value ? 'active' : ''}`}>
              <input
                type="radio"
                name="theme"
                value={option.value}
                checked={theme === option.value}
                onChange={() => handleThemeChange(option.value)}
              />
              <span className="theme-option-icon">
                <Icon name={option.icon} />
              </span>
              <span>
                <strong>{option.label}</strong>
                <span className="muted small">{option.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </section>
    </>
  );
}
