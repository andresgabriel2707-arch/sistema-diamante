import { act, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  sessionStorage.clear();
});

test('muestra el enlace al panel cuando cambia la autenticación', () => {
  render(<App />);

  expect(screen.getByText(/Login/i)).toBeInTheDocument();

  act(() => {
    sessionStorage.setItem('token', 'demo-token');
    window.dispatchEvent(new Event('auth-change'));
  });

  expect(screen.getByText(/Panel de Admin/i)).toBeInTheDocument();
});
