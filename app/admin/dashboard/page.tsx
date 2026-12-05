'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  ActivityCategory,
  ActivityLogRecord,
  ActivityOverviewStats,
  CmsProcessStep,
  CmsProject,
  CmsSkill,
  ContactMessageRecord,
  DataSource,
  MessageStatus,
  SiteSettings,
} from '@/server/types/portfolio';
import { AdminShell, type AdminTabId } from '@/frontend/components/admin/AdminShell';
import { OverviewTab } from '@/frontend/components/admin/OverviewTab';
import { SettingsTab } from '@/frontend/components/admin/SettingsTab';
import { ProjectsTab } from '@/frontend/components/admin/ProjectsTab';
import { SkillsProcessTab } from '@/frontend/components/admin/SkillsProcessTab';
import { MessagesTab } from '@/frontend/components/admin/MessagesTab';

const DEFAULT_STATS: ActivityOverviewStats = {
  pageViews7d: 0,
  pageViews30d: 0,
  projectClicks: 0,
  resumeClicks: 0,
  unreadMessages: 0,
  totalMessages: 0,
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState<DataSource>('fallback');

  const [stats, setStats] = useState<ActivityOverviewStats>(DEFAULT_STATS);
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [projects, setProjects] = useState<CmsProject[]>([]);
  const [skills, setSkills] = useState<CmsSkill[]>([]);
  const [processSteps, setProcessSteps] = useState<CmsProcessStep[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const notify = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const authFetch = useCallback(
    async (input: string, init?: RequestInit) => {
      const res = await fetch(input, { ...init, credentials: 'include' });
      if (res.status === 401) {
        router.replace('/admin');
        throw new Error('Unauthorized');
      }
      return res;
    },
    [router],
  );

  const loadAll = useCallback(async () => {
    try {
      const [settingsRes, projectsRes, skillsRes, processRes, msgRes, actRes] = await Promise.all([
        authFetch('/api/admin/settings'),
        authFetch('/api/admin/projects'),
        authFetch('/api/admin/skills'),
        authFetch('/api/admin/process'),
        authFetch('/api/admin/messages'),
        authFetch('/api/admin/activity'),
      ]);

      const [settingsJson, projectsJson, skillsJson, processJson, msgJson, actJson] =
        await Promise.all([
          settingsRes.json(),
          projectsRes.json(),
          skillsRes.json(),
          processRes.json(),
          msgRes.json(),
          actRes.json(),
        ]);

      setSettings(settingsJson.settings);
      setStorageMode(settingsJson.source || 'fallback');
      setProjects(projectsJson.projects || []);
      setSkills(skillsJson.skills || []);
      setProcessSteps(processJson.processSteps || []);
      setMessages(msgJson.messages || []);
      setStats(actJson.stats || DEFAULT_STATS);
      setLogs(actJson.logs || []);
    } catch (err) {
      if (err instanceof Error && err.message !== 'Unauthorized') {
        notify('Failed to load dashboard data.', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch, notify]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function refreshActivity(category?: ActivityCategory) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await authFetch(`/api/admin/activity${query}`);
    const data = await res.json();
    setStats(data.stats || DEFAULT_STATS);
    setLogs(data.logs || []);
  }

  async function clearOldLogs(olderThanDays: number) {
    await authFetch(`/api/admin/activity?olderThanDays=${olderThanDays}`, { method: 'DELETE' });
    await refreshActivity();
    notify(olderThanDays === 0 ? 'Cleared all activity logs.' : 'Cleared logs older than 30 days.');
  }

  async function saveSettings(next: SiteSettings) {
    const res = await authFetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not save settings.', 'error');
      return;
    }
    setSettings(data.settings);
    await refreshActivity();
    notify('Saved site settings.');
  }

  async function saveProject(project: Partial<CmsProject> & { title: string; summary: string }) {
    const res = await authFetch('/api/admin/projects', {
      method: project.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not save project.', 'error');
      return;
    }
    const listRes = await authFetch('/api/admin/projects');
    const listJson = await listRes.json();
    setProjects(listJson.projects || []);
    await refreshActivity();
    notify(`Saved "${data.project?.title || project.title}".`);
  }

  async function deleteProject(id: string) {
    const res = await authFetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      notify('Could not delete project.', 'error');
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    await refreshActivity();
    notify('Deleted project.');
  }

  async function reorderProjects(orderedIds: string[]) {
    await authFetch('/api/admin/projects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder', orderedIds }),
    });
    const listRes = await authFetch('/api/admin/projects');
    const listJson = await listRes.json();
    setProjects(listJson.projects || []);
    notify('Updated project order.');
  }

  async function saveSkill(skill: Partial<CmsSkill> & { name: string }) {
    const res = await authFetch('/api/admin/skills', {
      method: skill.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(skill),
    });
    if (!res.ok) {
      notify('Could not save skill.', 'error');
      return;
    }
    const listRes = await authFetch('/api/admin/skills');
    const listJson = await listRes.json();
    setSkills(listJson.skills || []);
    await refreshActivity();
    notify(`Saved skill "${skill.name}".`);
  }

  async function deleteSkill(id: string) {
    const res = await authFetch(`/api/admin/skills?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      notify('Could not remove skill.', 'error');
      return;
    }
    setSkills((prev) => prev.filter((s) => s.id !== id));
    await refreshActivity();
    notify('Removed skill.');
  }

  async function reorderSkills(orderedIds: string[]) {
    await authFetch('/api/admin/skills', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reorder', orderedIds }),
    });
    const listRes = await authFetch('/api/admin/skills');
    const listJson = await listRes.json();
    setSkills(listJson.skills || []);
    notify('Updated skill order.');
  }

  async function saveProcess(steps: CmsProcessStep[]) {
    const res = await authFetch('/api/admin/process', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ processSteps: steps }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not update process.', 'error');
      return;
    }
    setProcessSteps(data.processSteps || []);
    await refreshActivity();
    notify('Updated Process steps.');
  }

  async function refreshMessages() {
    const res = await authFetch('/api/admin/messages');
    const data = await res.json();
    setMessages(data.messages || []);
    await refreshActivity();
  }

  async function updateMessageStatus(id: string, status: MessageStatus) {
    const res = await authFetch('/api/admin/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      notify('Failed to update status.', 'error');
      return;
    }
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    await refreshActivity();
    notify(`Marked as ${status}.`);
  }

  async function deleteMessage(id: string) {
    const res = await authFetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      notify('Failed to delete message.', 'error');
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== id));
    await refreshActivity();
    notify('Deleted message.');
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    router.push('/admin');
    router.refresh();
  }

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-[#070707] text-[#A8A298] flex items-center justify-center font-mono text-xs uppercase tracking-[0.18em]">
        Loading workspace...
      </div>
    );
  }

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <AdminShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      unreadCount={unreadCount}
      storageMode={storageMode}
      toast={toast}
      onLogout={handleLogout}
    >
      {activeTab === 'overview' && (
        <OverviewTab
          stats={stats}
          logs={logs}
          onRefresh={refreshActivity}
          onClearOldLogs={clearOldLogs}
          onGoToMessages={() => setActiveTab('messages')}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsTab settings={settings} onSave={saveSettings} />
      )}

      {activeTab === 'projects' && (
        <ProjectsTab
          projects={projects}
          onSaveProject={saveProject}
          onDeleteProject={deleteProject}
          onReorderProjects={reorderProjects}
        />
      )}

      {activeTab === 'skills' && (
        <SkillsProcessTab
          skills={skills}
          processSteps={processSteps}
          onSaveSkill={saveSkill}
          onDeleteSkill={deleteSkill}
          onReorderSkills={reorderSkills}
          onSaveProcess={saveProcess}
        />
      )}

      {activeTab === 'messages' && (
        <MessagesTab
          messages={messages}
          onUpdateStatus={updateMessageStatus}
          onDelete={deleteMessage}
          onRefresh={refreshMessages}
        />
      )}
    </AdminShell>
  );
}
