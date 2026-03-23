/**
 * HabitCard.test.jsx
 *
 * Tests that HabitCard renders correctly and that callbacks fire.
 * All fetch/API calls are mocked — never hits the real API.
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import HabitCard from '../components/HabitCard.jsx';

// Mock the API module so no real network calls are made
vi.mock('../api/checkins', () => ({
  createCheckin: vi.fn().mockResolvedValue({ checkin: { id: 1 }, rewards: {} }),
}));

const baseHabit = {
  id: 1,
  name: 'Morning Run',
  icon: '🏃',
  color: '#6366f1',
  streak: 3,
  checkedInToday: false,
};

describe('HabitCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders the habit name', () => {
    render(<HabitCard habit={baseHabit} todayDate="2026-03-23" />);
    expect(screen.getByText('Morning Run')).toBeInTheDocument();
  });

  test('renders the habit icon', () => {
    render(<HabitCard habit={baseHabit} todayDate="2026-03-23" />);
    expect(screen.getByText('🏃')).toBeInTheDocument();
  });

  test('Check In button is present when not yet checked in', () => {
    render(<HabitCard habit={baseHabit} todayDate="2026-03-23" />);
    expect(screen.getByRole('button', { name: /check in/i })).toBeInTheDocument();
  });

  test('Check In button shows "Checked in" when already checked in', () => {
    const checkedHabit = { ...baseHabit, checkedInToday: true };
    render(<HabitCard habit={checkedHabit} todayDate="2026-03-23" />);
    expect(screen.getByRole('button', { name: /checked in/i })).toBeInTheDocument();
  });

  test('clicking Check In button calls onCheckedIn callback', async () => {
    const onCheckedIn = vi.fn();
    render(
      <HabitCard habit={baseHabit} todayDate="2026-03-23" onCheckedIn={onCheckedIn} />
    );

    fireEvent.click(screen.getByRole('button', { name: /check in/i }));

    await waitFor(() => {
      expect(onCheckedIn).toHaveBeenCalledTimes(1);
    });
  });

  test('clicking the delete button calls onDeleted with the habit id', () => {
    const onDeleted = vi.fn();
    render(
      <HabitCard habit={baseHabit} todayDate="2026-03-23" onDeleted={onDeleted} />
    );

    // The delete button contains "x"
    const deleteBtn = screen.getByTitle('Delete habit');
    fireEvent.click(deleteBtn);

    expect(onDeleted).toHaveBeenCalledWith(baseHabit.id);
  });
});
