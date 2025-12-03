// FIX: Import Jest globals to fix TypeScript errors like "Cannot find name 'describe'".
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MobileBottomNav } from './MobileBottomNav';
import { View } from '../types';

describe('MobileBottomNav', () => {
  const mockOnViewChange = jest.fn();
  const mockOnMoreClick = jest.fn();

  const defaultProps = {
    activeView: View.Leads,
    onViewChange: mockOnViewChange,
    onMoreClick: mockOnMoreClick,
    actionsBadge: 3,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all four navigation buttons', () => {
    render(<MobileBottomNav {...defaultProps} />);
    expect(screen.getByRole('button', { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /leads/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /actions/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /more/i })).toBeInTheDocument();
  });

  it('displays the actions badge count correctly', () => {
    render(<MobileBottomNav {...defaultProps} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });
  
  it('displays "99+" for badge counts over 99', () => {
    render(<MobileBottomNav {...defaultProps} actionsBadge={150} />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('calls onViewChange when a view button is clicked', async () => {
    const user = userEvent.setup();
    render(<MobileBottomNav {...defaultProps} />);

    const homeButton = screen.getByRole('button', { name: /home/i });
    await user.click(homeButton);

    expect(mockOnViewChange).toHaveBeenCalledTimes(1);
    expect(mockOnViewChange).toHaveBeenCalledWith(View.Dashboard);
  });
  
  it('calls onMoreClick when the more button is clicked', async () => {
    const user = userEvent.setup();
    render(<MobileBottomNav {...defaultProps} />);

    const moreButton = screen.getByRole('button', { name: /more/i });
    await user.click(moreButton);

    expect(mockOnMoreClick).toHaveBeenCalledTimes(1);
  });

  it('applies active styles to the correct button based on activeView prop', () => {
    render(<MobileBottomNav {...defaultProps} activeView={View.Actions} />);
    
    const actionsButton = screen.getByRole('button', { name: /actions/i });
    const leadsButton = screen.getByRole('button', { name: /leads/i });

    expect(actionsButton).toHaveClass('text-indigo-600');
    expect(leadsButton).toHaveClass('text-gray-500');
    expect(actionsButton).toHaveAttribute('aria-current', 'page');
  });
});
