// FIX: Import Jest globals to fix TypeScript errors like "Cannot find name 'describe'".
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddLeadModal } from './AddLeadModal';
import { users, projects } from '../services/mockData';

describe('AddLeadModal', () => {
  const mockOnClose = jest.fn();
  const mockOnAddLead = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the modal when open', () => {
    render(<AddLeadModal isOpen={true} onClose={mockOnClose} onAddLead={mockOnAddLead} users={users} projects={projects} />);
    expect(screen.getByRole('heading', { name: /add new lead/i })).toBeInTheDocument();
  });

  it('should not render the modal when closed', () => {
    const { container } = render(<AddLeadModal isOpen={false} onClose={mockOnClose} onAddLead={mockOnAddLead} users={users} projects={projects} />);
    expect(container.firstChild).toBeNull();
  });

  it('should have the "Add Lead" button disabled initially', () => {
    render(<AddLeadModal isOpen={true} onClose={mockOnClose} onAddLead={mockOnAddLead} users={users} projects={projects} />);
    expect(screen.getByRole('button', { name: /add lead/i })).toBeDisabled();
  });
  
  it('should show an error message for an invalid phone number', async () => {
    const user = userEvent.setup();
    render(<AddLeadModal isOpen={true} onClose={mockOnClose} onAddLead={mockOnAddLead} users={users} projects={projects} />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    await user.type(phoneInput, '12345');

    expect(await screen.findByText('Invalid phone number for India.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add lead/i })).toBeDisabled();
  });

  it('should enable the "Add Lead" button when required fields are valid', async () => {
    const user = userEvent.setup();
    render(<AddLeadModal isOpen={true} onClose={mockOnClose} onAddLead={mockOnAddLead} users={users} projects={projects} />);
    
    const nameInput = screen.getByLabelText(/full name/i);
    const phoneInput = screen.getByLabelText(/phone number/i);

    await user.type(nameInput, 'Test User');
    await user.type(phoneInput, '+919876543210');
    
    expect(screen.queryByText('Invalid phone number for India.')).not.toBeInTheDocument();
    expect(screen.queryByText('Name is required.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add lead/i })).toBeEnabled();
  });

  it('should call onAddLead with form data when submitted with valid data', async () => {
    const user = userEvent.setup();
    render(<AddLeadModal isOpen={true} onClose={mockOnClose} onAddLead={mockOnAddLead} users={users} projects={projects} />);

    const nameInput = screen.getByLabelText(/full name/i);
    const phoneInput = screen.getByLabelText(/phone number/i);
    const emailInput = screen.getByLabelText(/email address/i);

    await user.type(nameInput, 'Test User');
    await user.type(phoneInput, '+919876543210');
    await user.type(emailInput, 'test@example.com');
    
    const addButton = screen.getByRole('button', { name: /add lead/i });
    expect(addButton).toBeEnabled();
    
    await user.click(addButton);

    expect(mockOnAddLead).toHaveBeenCalledTimes(1);
    expect(mockOnAddLead).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Test User',
      phone: '+919876543210',
      email: 'test@example.com',
    }));
  });
});
