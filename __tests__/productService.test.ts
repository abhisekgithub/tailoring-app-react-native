import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
} from '@/service/productService';
import api from '@/core/client/client';

jest.mock('@/core/client/client', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const mockedApi = api as unknown as {
  get: jest.Mock;
  post: jest.Mock;
  put: jest.Mock;
};

describe('productService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('listProducts unwraps data arrays', async () => {
    mockedApi.get.mockResolvedValue({ data: [{ productId: '1' }] });
    await expect(listProducts()).resolves.toEqual([{ productId: '1' }]);
  });

  it('getProduct unwraps nested payloads', async () => {
    mockedApi.get.mockResolvedValue({ data: { productId: '9', name: 'Shirt' } });
    await expect(getProduct('9')).resolves.toMatchObject({ name: 'Shirt' });
  });

  it('createProduct posts multipart FormData', async () => {
    mockedApi.post.mockResolvedValue({ ok: true });
    await createProduct({
      name: 'Shirt',
      description: 'Cotton',
      price: 100,
      category: 'TAILORED',
      productKind: 'CUSTOM',
      image: { uri: 'file:///tmp/a.jpg' },
    });
    expect(mockedApi.post).toHaveBeenCalled();
    const form = mockedApi.post.mock.calls[0][1] as FormData;
    expect(form).toBeInstanceOf(FormData);
  });

  it('updateProduct sends JSON body', async () => {
    mockedApi.put.mockResolvedValue({ ok: true });
    await updateProduct('5', {
      name: 'Pant',
      description: 'd',
      price: '200',
      category: 'TAILORED',
    });
    expect(mockedApi.put).toHaveBeenCalledWith(
      'product/5',
      expect.objectContaining({ productId: '5', price: 200 }),
    );
  });
});
