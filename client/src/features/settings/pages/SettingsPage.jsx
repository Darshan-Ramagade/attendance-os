import { useState, useEffect } from 'react';
import { settingsApi } from '../api';
import { triggerDownload } from '../../reports/api';
import { useToast } from '../../../components/Toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import PageHeader from '../../../components/ui/PageHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useTheme } from '../../../contexts/ThemeContext';

export default function SettingsPage() {
  const { showToast } = useToast();
  const { refreshProfile } = useAuth();
  const { setTheme } = useTheme();
  const [profile, setProfile] = useState({ name: '', department: '', college: '' });
  const [settings, setSettings] = useState({ theme: 'light', defaulterThreshold: 75, lateCountsAsPresent: true });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    settingsApi.getProfile().then(({ data }) => {
      setProfile({ name: data.data.name, department: data.data.department, college: data.data.college });
      setSettings(data.data.settings);
    });
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await settingsApi.updateProfile(profile);
      await refreshProfile();
      showToast('Profile updated');
    } catch {
      showToast('Failed to update profile', 'error');
    }
  };

  const saveSettings = async (updated) => {
    setSettings(updated);
    if (updated.theme) setTheme(updated.theme);
    try {
      await settingsApi.updateSettings(updated);
      showToast('Preferences saved');
    } catch {
      showToast('Failed to save preferences', 'error');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await settingsApi.changePassword(passwordForm);
      showToast('Password changed. Please log in again.');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to change password', 'error');
    }
  };

  const handleBackupExport = async () => {
    try {
      const { data } = await settingsApi.exportBackup();
      triggerDownload(data, 'attendanceos-backup.json');
      showToast('Backup downloaded');
    } catch {
      showToast('Backup failed', 'error');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl w-full space-y-6">
      <PageHeader title="Settings" description="Manage your profile, preferences, and account." />

      <Card>
        <h2 className="font-semibold mb-4">Profile</h2>
        <form onSubmit={saveProfile} className="space-y-3">
          <input placeholder="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm" />
          <input placeholder="Department" value={profile.department} onChange={(e) => setProfile({ ...profile, department: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm" />
          <input placeholder="College" value={profile.college} onChange={(e) => setProfile({ ...profile, college: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm" />
          <Button type="submit">Save Profile</Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold mb-4">Preferences</h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between text-sm gap-4">
            <span>Theme</span>
            <select value={settings.theme} onChange={(e) => saveSettings({ ...settings, theme: e.target.value })}
              className="w-28 shrink-0 px-2 py-1 border border-border rounded-lg bg-paper text-ink">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <label className="flex items-center justify-between text-sm gap-4">
            <span>Defaulter threshold (%)</span>
            <input type="number" value={settings.defaulterThreshold}
              onChange={(e) => saveSettings({ ...settings, defaulterThreshold: Number(e.target.value) })}
              className="w-20 shrink-0 px-2 py-1 border border-border rounded-lg bg-paper text-ink" />
          </label>
          <label className="flex items-center justify-between text-sm gap-4">
            <span>Late counts as present</span>
            <input type="checkbox" checked={settings.lateCountsAsPresent}
              onChange={(e) => saveSettings({ ...settings, lateCountsAsPresent: e.target.checked })}
              className="shrink-0" />
          </label>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-4">Change Password</h2>
        <form onSubmit={changePassword} className="space-y-3">
          <input type="password" placeholder="Current password" value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm" required />
          <input type="password" placeholder="New password (min 8 chars)" value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            className="w-full px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm" required />
          <Button type="submit">Change Password</Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold mb-4">Backup</h2>
        <Button onClick={handleBackupExport}>Export Full Backup</Button>
      </Card>
    </div>
  );
}