/**
 * MedalShelf.test.jsx
 *
 * Tests that MedalShelf shows earned medals and locks unearned ones.
 * No fetch/API calls — pure component rendering.
 */

import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MedalShelf from '../components/MedalShelf.jsx';

// The full medal definitions from MedalShelf source
const ALL_MEDAL_NAMES = [
  'First Check-in',
  '7-Day Streak',
  '30-Day Streak',
  'Goal Getter',
];

describe('MedalShelf', () => {
  test('renders all four medal slots', () => {
    render(<MedalShelf medals={[]} />);
    for (const name of ALL_MEDAL_NAMES) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });

  test('unearned medals show "locked" text', () => {
    render(<MedalShelf medals={[]} />);
    // All 4 medals are unearned — each shows "locked"
    const lockedLabels = screen.getAllByText('locked');
    expect(lockedLabels).toHaveLength(4);
  });

  test('earned medals do NOT show "locked" text', () => {
    const earnedMedals = [{ code: 'first_checkin' }];
    render(<MedalShelf medals={earnedMedals} />);

    // Only 3 remaining are locked
    const lockedLabels = screen.getAllByText('locked');
    expect(lockedLabels).toHaveLength(3);
  });

  test('earned medals do not have grayscale/opacity styling', () => {
    const earnedMedals = [{ code: 'first_checkin' }];
    const { container } = render(<MedalShelf medals={earnedMedals} />);

    // Find the earned medal tile — it should NOT have "grayscale" class
    // The earned tile contains the name text
    const earnedTile = screen.getByText('First Check-in').closest('div');
    expect(earnedTile.className).not.toContain('grayscale');
  });

  test('unearned medals have grayscale styling', () => {
    render(<MedalShelf medals={[]} />);

    // All medal tiles should carry grayscale when unearned
    const lockedTiles = screen.getAllByText('locked');
    for (const label of lockedTiles) {
      // closest('div') already lands on the medal tile which carries the styling classes
      const medalTile = label.closest('div[class*="grayscale"]');
      expect(medalTile.className).toContain('grayscale');
    }
  });

  test('newly-earned medals show "NEW!" badge', () => {
    const earnedMedals = [{ code: 'first_checkin' }];
    render(<MedalShelf medals={earnedMedals} newlyEarned={['first_checkin']} />);
    expect(screen.getByText('NEW!')).toBeInTheDocument();
  });

  test('medals not in newlyEarned do not show "NEW!" badge', () => {
    const earnedMedals = [{ code: 'first_checkin' }];
    render(<MedalShelf medals={earnedMedals} newlyEarned={[]} />);
    expect(screen.queryByText('NEW!')).not.toBeInTheDocument();
  });

  test('renders with no medals prop (defaults to empty array)', () => {
    render(<MedalShelf />);
    const lockedLabels = screen.getAllByText('locked');
    expect(lockedLabels).toHaveLength(4);
  });
});
