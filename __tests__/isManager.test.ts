import { isManager } from '@/utils/roles';

describe('isManager', () => {
  it('returns true only for OWNER and ADMIN', () => {
    expect(isManager('OWNER')).toBe(true);
    expect(isManager('ADMIN')).toBe(true);
    expect(isManager('WORKER')).toBe(false);
    expect(isManager('CUSTOMER')).toBe(false);
    expect(isManager(undefined)).toBe(false);
  });
});
