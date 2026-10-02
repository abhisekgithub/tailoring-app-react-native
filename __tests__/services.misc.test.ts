import { createUser, listUsers } from '@/service/userService';
import {
  fetchDashboardStats,
} from '@/service/dashboardService';
import {
  listWorkflows,
  createWorkflow,
  listSkills,
  createSkill,
  assignSkills,
  myJobs,
  startJob,
  completeJob,
} from '@/service/workflowService';
import api from '@/core/client/client';

jest.mock('@/core/client/client', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

const mockedApi = api as unknown as { get: jest.Mock; post: jest.Mock };

describe('userService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('createUser posts to provided path', async () => {
    mockedApi.post.mockResolvedValue({ ok: true });
    await createUser('worker/create', {
      name: 'W',
      email: 'w@t.com',
      phone: '1',
      password: 'pass1234',
    });
    expect(mockedApi.post).toHaveBeenCalledWith(
      'worker/create',
      expect.objectContaining({ email: 'w@t.com' }),
    );
  });

  it('listUsers unwraps arrays', async () => {
    mockedApi.get.mockResolvedValue({ data: [{ userId: '1' }] });
    await expect(listUsers('worker/all')).resolves.toEqual([{ userId: '1' }]);
  });
});

describe('dashboardService', () => {
  it('fetchDashboardStats unwraps payload', async () => {
    mockedApi.get.mockResolvedValue({
      data: { salesTodayCount: 3, totalWorkers: 2 },
    });
    await expect(fetchDashboardStats()).resolves.toMatchObject({
      salesTodayCount: 3,
    });
  });
});

describe('workflowService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('lists and creates workflows/skills', async () => {
    mockedApi.get.mockResolvedValue({ data: [] });
    mockedApi.post.mockResolvedValue({ data: { id: 1 } });
    await expect(listWorkflows()).resolves.toEqual([]);
    await expect(listSkills()).resolves.toEqual([]);
    await expect(createWorkflow({ name: 'Stitch' })).resolves.toEqual({ id: 1 });
    await expect(createSkill('Cutting')).resolves.toEqual({ id: 1 });
  });

  it('assigns skills and manages worker jobs', async () => {
    mockedApi.post.mockResolvedValue({ data: { ok: true } });
    mockedApi.get.mockResolvedValue({ data: [{ jobId: 7 }] });
    await assignSkills('w1', [1, 2]);
    expect(mockedApi.post).toHaveBeenCalledWith(
      'skill/assign',
      expect.objectContaining({
        workerId: 'w1',
        skillMaps: [{ skillId: 1 }, { skillId: 2 }],
      }),
    );
    await expect(myJobs()).resolves.toEqual([{ jobId: 7 }]);
    await startJob(7);
    await completeJob(7);
    expect(mockedApi.post).toHaveBeenCalledWith('worker/jobs/7/start');
    expect(mockedApi.post).toHaveBeenCalledWith('worker/jobs/7/complete');
  });
});
