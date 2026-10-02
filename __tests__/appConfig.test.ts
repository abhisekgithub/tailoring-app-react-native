import APP_CONFIG, {
  API_ENDPOINTS,
  resolveImageUrl,
} from 'const/appConfig';

describe('appConfig', () => {
  it('loads https API and image base URLs from expo config', () => {
    expect(APP_CONFIG.apiBaseUrl).toBe(
      'https://api.test.malakar-tailor.local/api/',
    );
    expect(APP_CONFIG.baseImageUrl).toBe(
      'https://api.test.malakar-tailor.local/images/',
    );
  });

  it('exposes relative API endpoints', () => {
    expect(API_ENDPOINTS.getAllProducts).toBe('product/all');
    expect(API_ENDPOINTS.getOrder('42')).toBe('order/42');
    expect(API_ENDPOINTS.startJob(9)).toBe('worker/jobs/9/start');
  });

  it('resolves relative image paths against baseImageUrl', () => {
    expect(resolveImageUrl('shirt.png')).toBe(
      'https://api.test.malakar-tailor.local/images/shirt.png',
    );
  });

  it('keeps absolute image URLs intact', () => {
    expect(resolveImageUrl('https://cdn.example.com/a.jpg')).toBe(
      'https://cdn.example.com/a.jpg',
    );
  });

  it('returns undefined for empty image names', () => {
    expect(resolveImageUrl(null)).toBeUndefined();
    expect(resolveImageUrl('')).toBeUndefined();
  });
});
