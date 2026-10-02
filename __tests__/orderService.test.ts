import {
  createOrder,
  listOrders,
  getOrder,
  getOrderInvoice,
  getOrderJobs,
  listInvoices,
  getInvoice,
} from '@/service/orderService';
import api from '@/core/client/client';

jest.mock('@/core/client/client', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

const mockedApi = api as unknown as { get: jest.Mock; post: jest.Mock };

describe('orderService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('createOrder posts payload and unwraps', async () => {
    mockedApi.post.mockResolvedValue({ data: { orderId: 'o1' } });
    await expect(createOrder({ customerId: 'c1' })).resolves.toEqual({
      orderId: 'o1',
    });
  });

  it('listOrders returns array', async () => {
    mockedApi.get.mockResolvedValue({ data: [{ orderId: '1' }] });
    await expect(listOrders()).resolves.toEqual([{ orderId: '1' }]);
  });

  it('getOrder / invoice / jobs hit expected paths', async () => {
    mockedApi.get.mockResolvedValue({ data: { ok: true } });
    await getOrder('10');
    await getOrderInvoice('10');
    await getOrderJobs('10');
    expect(mockedApi.get).toHaveBeenNthCalledWith(1, 'order/10');
    expect(mockedApi.get).toHaveBeenNthCalledWith(2, 'order/10/invoice');
    expect(mockedApi.get).toHaveBeenNthCalledWith(3, 'order/10/jobs');
  });

  it('invoice helpers unwrap data', async () => {
    mockedApi.get.mockResolvedValueOnce({ data: [{ invoiceNumber: 'INV-1' }] });
    mockedApi.get.mockResolvedValueOnce({ data: { invoiceNumber: 'INV-1' } });
    await expect(listInvoices()).resolves.toEqual([{ invoiceNumber: 'INV-1' }]);
    await expect(getInvoice('INV-1')).resolves.toEqual({
      invoiceNumber: 'INV-1',
    });
  });
});
