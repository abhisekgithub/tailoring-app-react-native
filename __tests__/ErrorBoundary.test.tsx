import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

import ErrorBoundary from '@/components/ErrorBoundary';

function Boom(): React.ReactElement {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterAll(() => {
    spy.mockRestore();
  });

  it('renders fallback UI when a child throws', () => {
    const { getByTestId, getByText } = render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(getByTestId('error-boundary')).toBeTruthy();
    expect(getByText('Something went wrong')).toBeTruthy();
  });

  it('can reset after an error', () => {
    let shouldThrow = true;
    function Flaky() {
      if (shouldThrow) {
        throw new Error('flaky');
      }
      return null;
    }

    const { getByTestId, queryByTestId } = render(
      <ErrorBoundary
        onReset={() => {
          shouldThrow = false;
        }}
      >
        <Flaky />
      </ErrorBoundary>,
    );
    expect(getByTestId('error-boundary')).toBeTruthy();
    shouldThrow = false;
    fireEvent.press(getByTestId('error-boundary-retry'));
    expect(queryByTestId('error-boundary')).toBeNull();
  });
});
