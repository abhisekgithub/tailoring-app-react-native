import axios from 'axios';

import api, {
  setAuthToken,
  setLogoutHandler,
} from '@/core/client/client';

jest.mock('axios', () => {
  const handlers: {
    request: Array<(cfg: any) => any>;
    responseSuccess: Array<(res: any) => any>;
    responseError: Array<(err: any) => any>;
  } = { request: [], responseSuccess: [], responseError: [] };

  const instance: any = {
    interceptors: {
      request: {
        use: (onFulfilled: (cfg: any) => any) => {
          handlers.request.push(onFulfilled);
        },
      },
      response: {
        use: (onFulfilled: (res: any) => any, onRejected: (err: any) => any) => {
          handlers.responseSuccess.push(onFulfilled);
          handlers.responseError.push(onRejected);
        },
      },
    },
    __handlers: handlers,
  };

  return {
    __esModule: true,
    default: {
      create: jest.fn(() => instance),
    },
  };
});

describe('api client', () => {
  it('attaches bearer token and JSON content-type on requests', async () => {
    setAuthToken('abc.def');
    const handlers = (api as any).__handlers;
    const config = await handlers.request[0]({ headers: {} });
    expect(config.headers.Authorization).toBe('Bearer abc.def');
    expect(config.headers['Content-Type']).toBe('application/json');
  });

  it('does not force JSON content-type for FormData', async () => {
    const handlers = (api as any).__handlers;
    const form = new FormData();
    const config = await handlers.request[0]({ headers: {}, data: form });
    expect(config.headers['Content-Type']).toBeUndefined();
  });

  it('unwraps response data', () => {
    const handlers = (api as any).__handlers;
    expect(handlers.responseSuccess[0]({ data: { ok: true } })).toEqual({
      ok: true,
    });
  });

  it('invokes logout handler on 401', async () => {
    const logout = jest.fn();
    setLogoutHandler(logout);
    const handlers = (api as any).__handlers;
    await expect(
      handlers.responseError[0]({ response: { status: 401 } }),
    ).rejects.toEqual({ response: { status: 401 } });
    expect(logout).toHaveBeenCalled();
  });

  it('exports axios create with 30s timeout', () => {
    expect(axios.create).toHaveBeenCalledWith(
      expect.objectContaining({ timeout: 30000 }),
    );
  });
});
