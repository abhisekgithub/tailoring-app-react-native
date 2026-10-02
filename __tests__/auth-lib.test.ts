import loginWithCredentials from '@/auth/auth-lib';
import api from '@/core/client/client';

jest.mock('@/core/client/client', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

const mockedApi = api as unknown as { post: jest.Mock };

describe('loginWithCredentials', () => {
  beforeEach(() => {
    mockedApi.post.mockReset();
  });

  it('returns nested CURDResponse data when present', async () => {
    mockedApi.post.mockResolvedValue({
      data: {
        jwtToken: 'token-1',
        userRes: { email: 'a@b.com', role: 'OWNER' },
      },
    });

    const result = await loginWithCredentials('a@b.com', 'secret');
    expect(mockedApi.post).toHaveBeenCalledWith('auth/login', {
      userName: 'a@b.com',
      password: 'secret',
    });
    expect(result.jwtToken).toBe('token-1');
  });

  it('returns flat login payload when not wrapped', async () => {
    mockedApi.post.mockResolvedValue({
      jwtToken: 'token-2',
      userRes: { email: 'w@b.com', role: 'WORKER' },
    });

    const result = await loginWithCredentials('w@b.com', 'secret');
    expect(result.jwtToken).toBe('token-2');
  });

  it('throws LoginError when token is missing', async () => {
    mockedApi.post.mockResolvedValue({ message: 'bad credentials' });
    await expect(loginWithCredentials('x', 'y')).rejects.toMatchObject({
      name: 'LoginError',
      message: 'bad credentials',
    });
  });

  it('maps axios error messages', async () => {
    mockedApi.post.mockRejectedValue({
      response: { data: { message: 'Invalid user' } },
    });
    await expect(loginWithCredentials('x', 'y')).rejects.toThrow('Invalid user');
  });
});
