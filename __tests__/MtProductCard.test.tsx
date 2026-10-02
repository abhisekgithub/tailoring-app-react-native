import React from 'react';
import { render } from '@testing-library/react-native';

import MtProductCard from '@/components/MtProductCard';

describe('MtProductCard', () => {
  it('renders product name', () => {
    const { getByText, getByTestId } = render(
      <MtProductCard productName="Kurta" imageName="kurta.png" />,
    );
    expect(getByTestId('product-card')).toBeTruthy();
    expect(getByText('Kurta')).toBeTruthy();
  });
});
