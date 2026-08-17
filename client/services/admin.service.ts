import { api } from '@/lib/api';
import type { AdminConfig, Lead } from '@/types';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function login(username: string, password: string): Promise<void> {
  await api.post('/auth/login', { username, password });
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout', {});
}

export async function getMe(): Promise<{ authenticated: boolean; username: string }> {
  return api.get('/auth/me');
}

// ─── Config ───────────────────────────────────────────────────────────────────

export async function getAdminConfig(): Promise<AdminConfig> {
  return api.get<AdminConfig>('/admin/config');
}

export async function updateAdminConfig(
  config: Pick<AdminConfig, 'business' | 'questions' | 'modifiers'>
): Promise<{ message: string; config_version: number }> {
  return api.put('/admin/config', config);
}

// ─── Leads ────────────────────────────────────────────────────────────────────

export async function getLeads(): Promise<Lead[]> {
  return api.get<Lead[]>('/admin/leads');
}

export async function getLeadById(id: string): Promise<Lead> {
  return api.get<Lead>(`/admin/leads/${id}`);
}
