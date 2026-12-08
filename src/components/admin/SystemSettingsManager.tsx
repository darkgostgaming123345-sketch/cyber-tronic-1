import React, { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AdminUserRecord, SiteSettings } from '../../types/cms';
import { BOOTSTRAPPED_SUPER_ADMIN_EMAIL } from '../../lib/firebase';

export const SystemSettingsManager: React.FC<{
  mode: 'navigation' | 'contact' | 'appearance' | 'users_backup';
}> = ({ mode }) => {
  const {
    siteSettings,
    pages,
    banners,
    themes,
    effects,
    products,
    categories,
    projects,
    faqs,
    admins,
    activityLogs,
    isSuperAdmin,
    saveSiteSettings,
    saveAdminUser,
    deleteAdminUser,
    setThemeModeDirect,
  } = useApp();

  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [savedMsg, setSavedMsg] = useState('');

  // Admin provisioning state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminUserRecord['role']>('editor');
  const [restoreError, setRestoreError] = useState('');

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await saveSiteSettings(form);
    if (mode === 'appearance') {
      setThemeModeDirect(form.defaultThemeMode);
    }
    setSavedMsg('Settings saved live to Firestore.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      platform: 'CYBER TRONIC CMS',
      siteSettings,
      pages,
      banners,
      themes,
      effects,
      products,
      categories,
      projects,
      faqs,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyber-tronic-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoreError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { siteSettings?: SiteSettings };
      if (parsed.siteSettings && parsed.siteSettings.companyName) {
        await saveSiteSettings(parsed.siteSettings);
        setForm(parsed.siteSettings);
        setSavedMsg('Restored siteSettings from JSON backup.');
      } else {
        throw new Error('Invalid backup format: missing siteSettings object.');
      }
    } catch (err) {
      setRestoreError(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    await saveAdminUser({
      uid: newAdminUid.trim(),
      email: newAdminEmail.trim(),
      displayName: newAdminName.trim() || newAdminEmail.trim(),
      role: newAdminRole,
      permissions:
        newAdminRole === 'super_admin'
          ? ['all']
          : ['pages', 'banners', 'themes', 'effects', 'products', 'orders', 'media', 'projects', 'faqs'],
    });
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminName('');
    setSavedMsg('Admin role record provisioned in Firestore.');
  };

  return (
    <div className="flex flex-col gap-6">
      {savedMsg && (
        <div className="px-4 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-success" />
          <span>{savedMsg}</span>
        </div>
      )}

      {mode === 'navigation' && (
        <form onSubmit={handleSaveSettings} className="flex flex-col gap-6">
          <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-base font-semibold">Header Navigation Items</h3>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    navigation: [
                      ...form.navigation,
                      { id: `nav-${Date.now()}`, label: 'New Link', path: '/', visible: true },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent text-on-accent text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Menu Link
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {form.navigation.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...form.navigation];
                      next[idx] = { ...item, label: e.target.value };
                      setForm({ ...form, navigation: next });
                    }}
                    className="sm:col-span-4 px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                  />
                  <input
                    type="text"
                    value={item.path}
                    onChange={(e) => {
                      const next = [...form.navigation];
                      next[idx] = { ...item, path: e.target.value };
                      setForm({ ...form, navigation: next });
                    }}
                    className="sm:col-span-5 px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                  />
                  <label className="sm:col-span-2 flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(e) => {
                        const next = [...form.navigation];
                        next[idx] = { ...item, visible: e.target.checked };
                        setForm({ ...form, navigation: next });
                      }}
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        navigation: form.navigation.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 text-error p-1 justify-self-end"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
            <h3 className="font-headline text-base font-semibold">Footer Copy</h3>
            <input
              type="text"
              value={form.footerText}
              onChange={(e) => setForm({ ...form, footerText: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
          </div>

          <button type="submit" className="self-start px-6 py-2.5 rounded-full bg-accent text-on-accent text-xs font-semibold">
            Save Navigation &amp; Footer
          </button>
        </form>
      )}

      {mode === 'contact' && (
        <form onSubmit={handleSaveSettings} className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
          <h3 className="font-headline text-base font-semibold">Company Identity, Contact Desk &amp; Mandatory Branding</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Company Name</span>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Tagline</span>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Branding Line 1</span>
              <input
                type="text"
                value={form.brandingLine1}
                onChange={(e) => setForm({ ...form, brandingLine1: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Branding Line 2</span>
              <input
                type="text"
                value={form.brandingLine2}
                onChange={(e) => setForm({ ...form, brandingLine2: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Telephone</span>
              <input
                type="text"
                value={form.telephone}
                onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">WhatsApp Number</span>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Business Hours</span>
              <input
                type="text"
                value={form.businessHours}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Studio Address</span>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="Facebook URL"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
            <input
              type="text"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              placeholder="YouTube URL"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
            <input
              type="text"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="Instagram URL"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
            <input
              type="text"
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              placeholder="Google Maps Embed / Pin URL"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
          </div>
          <button type="submit" className="self-start px-6 py-2.5 rounded-full bg-accent text-on-accent text-xs font-semibold">
            Save Contact &amp; Branding
          </button>
        </form>
      )}

      {mode === 'appearance' && (
        <form onSubmit={handleSaveSettings} className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
          <h3 className="font-headline text-base font-semibold">Appearance, Theme &amp; Global SEO</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Default Theme Mode</span>
              <select
                value={form.defaultThemeMode}
                onChange={(e) => setForm({ ...form, defaultThemeMode: e.target.value as 'light' | 'dark' })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="light">Light Editorial</option>
                <option value="dark">Dark Studio</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Primary Accent Color</span>
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="w-full h-9 rounded border border-light-outline dark:border-dark-outline"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Display Font</span>
              <select
                value={form.displayFont}
                onChange={(e) => setForm({ ...form, displayFont: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="Red Hat Text">Red Hat Text</option>
                <option value="Instrument Sans">Instrument Sans</option>
                <option value="Red Hat Mono">Red Hat Mono</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Body Font</span>
              <select
                value={form.bodyFont}
                onChange={(e) => setForm({ ...form, bodyFont: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="Instrument Sans">Instrument Sans</option>
                <option value="Red Hat Text">Red Hat Text</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Global SEO Title</span>
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Global Meta Description</span>
              <textarea
                rows={2}
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">OpenGraph Share Image URL</span>
              <input
                type="text"
                value={form.ogImageUrl}
                onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </label>
          </div>
          <button type="submit" className="self-start px-6 py-2.5 rounded-full bg-accent text-on-accent text-xs font-semibold">
            Save Appearance &amp; SEO
          </button>
        </form>
      )}

      {mode === 'users_backup' && (
        <div className="flex flex-col gap-6">
          {/* Backup & Restore */}
          <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-headline text-base font-semibold">JSON Backup &amp; Restore</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Download a full JSON snapshot of pages, banners, themes, effects, products, projects, and FAQs.
              </p>
              {restoreError && <p className="text-xs text-error mt-1">{restoreError}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Export Full JSON Backup
              </button>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Restore Site Settings JSON
                <input type="file" accept="application/json" onChange={handleRestoreBackup} className="hidden" />
              </label>
            </div>
          </div>

          {/* Admin Users (Super Admin only) */}
          <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
            <div>
              <h3 className="font-headline text-base font-semibold">Admin Access &amp; Roles (Private CMS)</h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Public registration is disabled. Root Super Admin: <span className="font-mono">{BOOTSTRAPPED_SUPER_ADMIN_EMAIL}</span>.
              </p>
            </div>

            {isSuperAdmin ? (
              <>
                <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-12 gap-2">
                  <input
                    type="text"
                    required
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="Firebase Auth UID"
                    className="md:col-span-3 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                  />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Verified Google Email"
                    className="md:col-span-4 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                  />
                  <input
                    type="text"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Display Name"
                    className="md:col-span-2 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                  />
                  <select
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value as AdminUserRecord['role'])}
                    className="md:col-span-2 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                  >
                    <option value="editor">Editor</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                  <button
                    type="submit"
                    className="md:col-span-1 px-3 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
                  >
                    Add
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {admins.map((a) => (
                    <div
                      key={a.uid}
                      className="p-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-semibold">{a.displayName || a.email}</span>
                        <span className="ml-2 font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {a.email} · UID: {a.uid}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container font-mono text-[10px] uppercase">
                          {a.role}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteAdminUser(a.uid)}
                          className="text-error p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-warning">
                Only Super Admins can provision or revoke additional Admin accounts.
              </p>
            )}
          </div>

          {/* Activity Logs */}
          <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
            <h3 className="font-headline text-base font-semibold">Admin Activity Logs</h3>
            <div className="max-h-72 overflow-y-auto flex flex-col gap-1.5 text-xs">
              {activityLogs.length === 0 ? (
                <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Admin actions recorded during this session appear here and persist to Firestore.
                </p>
              ) : (
                activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-2 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container mr-2">
                        {log.module}
                      </span>
                      <span>{log.summary}</span>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      {log.actorEmail}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
