import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App (WebGL unavailable in jsdom -> 2D fallback)', () => {
  it('shows hero, fallback note and real project links', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /haleema sadia/i })).toBeInTheDocument();
    expect(screen.getByText(/could not start WebGL/i)).toBeInTheDocument();
    expect(screen.getByText('Task Board')).toBeInTheDocument();
    expect(screen.getByText('TapMate')).toBeInTheDocument();
    const liveLinks = screen.getAllByRole('link', { name: /live demo/i });
    expect(liveLinks.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('link', { name: /haleemaa\.sadiaa\.official@gmail\.com/i })).toHaveAttribute(
      'href',
      'mailto:haleemaa.sadiaa.official@gmail.com',
    );
  });

  it('opens the detail panel from a card and closes it', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Details' })[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('filters to live demos only', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Live demos' }));
    expect(screen.getByText('Task Board')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('TapMate')).not.toBeInTheDocument());
  });
});
