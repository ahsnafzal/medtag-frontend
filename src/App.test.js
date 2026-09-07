import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the public application shell', () => {
  render(<App />);
  expect(screen.getAllByText(/MedTag/i).length).toBeGreaterThan(0);
});
