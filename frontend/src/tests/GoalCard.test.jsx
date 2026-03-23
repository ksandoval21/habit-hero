/**
 * GoalCard.test.jsx
 *
 * Tests that GoalCard renders progress bar and status badges correctly.
 * No fetch/API calls — pure component rendering.
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import GoalCard from '../components/GoalCard.jsx';

const baseGoal = {
  id: 1,
  habit_id: 1,
  habit_name: 'Morning Run',
  title: 'Run 5 days this week',
  type: 'frequency',
  target_days: 5,
  checkin_days: 2,
  period_days: 7,
  start_date: '2026-03-01',
  end_date: '2099-12-31', // far future so days_remaining > 0
  status: 'active',
  progress_pct: 40,
};

describe('GoalCard', () => {
  test('renders the goal title', () => {
    render(<GoalCard goal={baseGoal} />);
    expect(screen.getByText('Run 5 days this week')).toBeInTheDocument();
  });

  test('renders the progress bar with correct label', () => {
    render(<GoalCard goal={baseGoal} />);
    // ProgressBar renders "<checkin_days> / <target_days> days"
    expect(screen.getByText('2 / 5 days')).toBeInTheDocument();
  });

  test('shows percentage text inside the progress bar', () => {
    render(<GoalCard goal={baseGoal} />);
    // 2/5 = 40%
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  test('shows "Active" status badge for active goal', () => {
    render(<GoalCard goal={baseGoal} />);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  test('shows "Completed" status badge for completed goal', () => {
    const completedGoal = { ...baseGoal, status: 'completed' };
    render(<GoalCard goal={completedGoal} />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  test('shows "Failed" status badge for failed goal', () => {
    const failedGoal = { ...baseGoal, status: 'failed' };
    render(<GoalCard goal={failedGoal} />);
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  test('shows goal type label', () => {
    render(<GoalCard goal={baseGoal} />);
    // type 'frequency' renders as 'Long-term' — check what source says:
    // goal.type === 'short' ? 'Short-term' : 'Long-term'
    expect(screen.getByText(/Long-term/)).toBeInTheDocument();
  });

  test('calls onDeleted with goal id when delete button is clicked', () => {
    const onDeleted = vi.fn();
    render(<GoalCard goal={baseGoal} onDeleted={onDeleted} />);
    const deleteBtn = screen.getByTitle('Delete goal');
    deleteBtn.click();
    expect(onDeleted).toHaveBeenCalledWith(baseGoal.id);
  });
});
