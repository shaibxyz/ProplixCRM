// FIX: Import Jest globals to fix TypeScript errors like "Cannot find name 'describe'".
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActionScheduler } from './ActionScheduler';
import { leads } from '../services/mockData';
import { ActivityType } from '../types';

// Helper to get a future date string in the format expected by datetime-local input
const getFutureDateTimeLocalString = () => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    d.setHours(10, 30);
    const tzoffset = d.getTimezoneOffset() * 60000;
    const localISOTime = new Date(d.getTime() - tzoffset).toISOString().slice(0, 16);
    return localISOTime;
};

describe('ActionScheduler', () => {
    const mockOnSave = jest.fn();
    const mockOnClear = jest.fn();
    const mockOnClose = jest.fn();
    const mockLead = leads[0]; // A lead with a follow-up date

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders with default action type selected (Call)', () => {
        render(<ActionScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        const callButton = screen.getByRole('button', { name: /call/i });
        expect(callButton).toHaveClass('border-indigo-500');
    });

    it('allows changing the action type', async () => {
        const user = userEvent.setup();
        render(<ActionScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        
        const meetingButton = screen.getByRole('button', { name: /meeting/i });
        await user.click(meetingButton);
        
        expect(meetingButton).toHaveClass('border-indigo-500');
        expect(screen.getByRole('button', { name: /call/i })).not.toHaveClass('border-indigo-500');
    });

    it('calls onSave with the new action details when save is clicked', async () => {
        const user = userEvent.setup();
        const leadWithoutAction = { ...mockLead, followUpAt: undefined };
        render(<ActionScheduler lead={leadWithoutAction} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        
        const whatsAppButton = screen.getByRole('button', { name: /whatsapp/i });
        await user.click(whatsAppButton);

        const notesInput = screen.getByPlaceholderText(/e.g., Discuss final pricing/i);
        await user.type(notesInput, 'Send new brochure');

        const dateInput = screen.getByLabelText(/date & time/i);
        const futureDate = getFutureDateTimeLocalString();
        await user.clear(dateInput);
        await user.type(dateInput, futureDate);

        const saveButton = screen.getByRole('button', { name: /save/i });
        await user.click(saveButton);

        expect(mockOnSave).toHaveBeenCalledTimes(1);
        expect(mockOnSave).toHaveBeenCalledWith({
            followUpAt: new Date(futureDate).toISOString(),
            actionType: ActivityType.WhatsApp,
            notes: 'Send new brochure',
        });
    });

    it('calls onClear when the clear button is clicked', async () => {
        const user = userEvent.setup();
        render(<ActionScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        
        const clearButton = screen.getByRole('button', { name: /clear action/i });
        await user.click(clearButton);
        
        expect(mockOnClear).toHaveBeenCalledTimes(1);
    });

    it('disables the save button for past dates', async () => {
        const user = userEvent.setup();
        render(<ActionScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);

        const dateInput = screen.getByLabelText(/date & time/i);
        const pastDate = '2020-01-01T10:00';
        
        await user.clear(dateInput);
        await user.type(dateInput, pastDate);

        expect(screen.getByRole('button', { name: /save/i })).toBeDisabled();
    });
    
    it('updates date correctly when quick-set buttons are used', async () => {
        const user = userEvent.setup();
        render(<ActionScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        
        const tomorrowButton = screen.getByRole('button', { name: /tomorrow/i });
        await user.click(tomorrowButton);
        
        const dateInput = screen.getByLabelText<HTMLInputElement>(/date & time/i);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        expect(new Date(dateInput.value).getDate()).toBe(tomorrow.getDate());
    });
});
