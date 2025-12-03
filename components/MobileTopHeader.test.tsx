// FIX: Import Jest globals to fix TypeScript errors like "Cannot find name 'describe'".
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MobileTopHeader } from './MobileTopHeader';
import { View } from '../types';

describe('MobileTopHeader', () => {
  const mockOnSearchChange = jest.fn();
  // FIX: Add missing mock props for onViewChange and onLogout to satisfy component requirements.
  const mockOnViewChange = jest.fn();
  const mockOnLogout = jest.fn();

  beforeEach(() => {
    mockOnSearchChange.mockClear();
    // FIX: Clear mock calls for new props before each test.
    mockOnViewChange.mockClear();
    mockOnLogout.mockClear();
  });

  it('renders the active view title', () => {
    // FIX: Pass required onViewChange and onLogout props.
    render(<MobileTopHeader activeView={View.Dashboard} onSearchChange={mockOnSearchChange} onViewChange={mockOnViewChange} onLogout={mockOnLogout} />);
    expect(screen.getByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
  });

  it('renders a search input', () => {
    // FIX: Pass required onViewChange and onLogout props.
    render(<MobileTopHeader activeView={View.Dashboard} onSearchChange={mockOnSearchChange} onViewChange={mockOnViewChange} onLogout={mockOnLogout} />);
    expect(screen.getByPlaceholderText(/search leads/i)).toBeInTheDocument();
  });

  it('calls onSearchChange when user types in the search box', async () => {
    const user = userEvent.setup();
    // FIX: Pass required onViewChange and onLogout props.
    render(<MobileTopHeader activeView={View.Leads} onSearchChange={mockOnSearchChange} onViewChange={mockOnViewChange} onLogout={mockOnLogout} />);
    
    const searchInput = screen.getByPlaceholderText(/search leads/i);
    await user.type(searchInput, 'test search');

    expect(mockOnSearchChange).toHaveBeenCalled();
  });
});
