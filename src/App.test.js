import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const SIX = ['MorningBird', 'Claude for small businesses', 'PulseClass', 'ReelCap', 'Nightdesk', 'Night Noises'];

test('shows the six projects and nothing else', () => {
  render(<App />);
  expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual(SIX);
});

test('links to our own pages are relative, so they work under /ryPage/ too', () => {
  const { container } = render(<App />);
  const own = [...container.querySelectorAll('a.go')].map(a => a.getAttribute('href')).filter(h => h.startsWith('.'));
  expect(own).toEqual(['./morningbird/', './reelcap/', './nightdesk/', './nightnoises/']);
});

test('pressing a noise names it', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /The Trombone/ }));
  expect(screen.getByText('The Trombone')).toBeInTheDocument();
});
