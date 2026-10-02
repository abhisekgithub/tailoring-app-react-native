import api from '@/core/client/client';
import { API_ENDPOINTS } from 'const/appConfig';

export async function listWorkflows() {
  const res: any = await api.get(API_ENDPOINTS.listWorkflows);
  return res?.data ?? res ?? [];
}

export async function createWorkflow(payload: any) {
  const res: any = await api.post(API_ENDPOINTS.createWorkflow, payload);
  return res?.data ?? res;
}

export async function listSkills() {
  const res: any = await api.get(API_ENDPOINTS.listSkills);
  return res?.data ?? res ?? [];
}

export async function createSkill(skillName: string) {
  const res: any = await api.post(API_ENDPOINTS.createSkill, { skillName });
  return res?.data ?? res;
}

export async function assignSkills(workerId: string, skillIds: number[]) {
  return api.post(API_ENDPOINTS.assignSkills, {
    workerId,
    skillMaps: skillIds.map((skillId) => ({ skillId })),
  });
}

export async function myJobs() {
  const res: any = await api.get(API_ENDPOINTS.myJobs);
  return res?.data ?? res ?? [];
}

export async function startJob(jobId: number) {
  const res: any = await api.post(API_ENDPOINTS.startJob(jobId));
  return res?.data ?? res;
}

export async function completeJob(jobId: number) {
  const res: any = await api.post(API_ENDPOINTS.completeJob(jobId));
  return res?.data ?? res;
}
