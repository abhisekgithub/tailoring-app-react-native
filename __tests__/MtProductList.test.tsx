import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';

import MtProductList from '@/core/MtProductList';
import { listProducts } from '@/service/productService';

jest.mock('@/service/productService', () => ({
  listProducts: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb: () => void | (() => void)) => {
    const React = require('react');
    React.useEffect(() => {
      const cleanup = cb();
      return typeof cleanup === 'function' ? cleanup : undefined;
      // Intentionally run once on mount for unit tests.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
  },
}));

const mockedList = listProducts as jest.MockedFunction<typeof listProducts>;

describe('MtProductList', () => {
  const navigation = { navigate: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows empty state', async () => {
    mockedList.mockResolvedValue([]);
    const { getByText } = render(<MtProductList navigation={navigation} />);
    await waitFor(() => expect(getByText('No products available.')).toBeTruthy());
  });

  it('renders products and navigates on press', async () => {
    mockedList.mockResolvedValue([
      {
        productId: 'p1',
        name: 'Shirt',
        price: 200,
        productKind: 'READY_MADE',
        image: 'shirt.png',
      },
    ]);
    const { getByText, getByTestId, getAllByText } = render(
      <MtProductList navigation={navigation} />,
    );
    await waitFor(() => expect(getByTestId('product-row-p1')).toBeTruthy());
    expect(getAllByText('Shirt').length).toBeGreaterThan(0);
    fireEvent.press(getByTestId('product-row-p1'));
    expect(navigation.navigate).toHaveBeenCalledWith('EditProduct', {
      productId: 'p1',
    });
  });

  it('shows retry UI on failure', async () => {
    mockedList.mockRejectedValue(new Error('network'));
    const { getByTestId, getByText } = render(
      <MtProductList navigation={navigation} />,
    );
    await waitFor(() =>
      expect(getByText(/Could not load products/)).toBeTruthy(),
    );
    mockedList.mockResolvedValue([]);
    fireEvent.press(getByTestId('products-retry'));
    await waitFor(() => expect(mockedList).toHaveBeenCalledTimes(2));
  });
});
