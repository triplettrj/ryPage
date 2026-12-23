import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { ALL } from './components/projects';

test('menu numbers run 1 to N with no gaps', () => {
  expect(ALL.map(p => p.no)).toEqual(ALL.map((_, i) => i + 1));
});

test('picking a number adds it to the order email', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /^Number 2, Donut City/ }));
  const href = decodeURIComponent(screen.getByRole('link', { name: 'Email it' }).href);
  expect(href).toContain('No. 2  Donut City');
  fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
  expect(screen.queryByRole('link', { name: 'Email it' })).toBeNull();
});
