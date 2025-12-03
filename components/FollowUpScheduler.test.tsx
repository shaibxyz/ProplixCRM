// FIX: Import Jest globals to fix TypeScript errors like "Cannot find name 'describe'".
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FollowUpScheduler } from './FollowUpScheduler';
import { leads } from '../services/mockData';

// Helper to get a future date string in the format expected by datetime-local input
const getFutureDateTimeLocalString = () => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    d.setHours(10, 30);
    const tzoffset = d.getTimezoneOffset() * 60000;
    const localISOTime = new Date(d.getTime() - tzoffset).toISOString().slice(0, 16);
    return localISOTime;
};

describe('FollowUpScheduler', () => {
    const mockOnSave = jest.fn();
    const mockOnClear = jest.fn();
    const mockOnClose = jest.fn();
    const mockLead = leads[0]; // A lead with a follow-up date

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders with the existing follow-up date', () => {
        render(<FollowUpScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        const input = screen.getByDisplayValue(/.*/);
        expect(input).toBeInTheDocument();
        // Check if the input value corresponds to the lead's followUpAt date
        const leadDate = new Date(mockLead.followUpAt!).toISOString().substring(0, 16);
        const inputDate = new Date((input as HTMLInputElement).value).toISOString().substring(0, 16);
        expect(inputDate).toBe(leadDate);
    });

    it('shows the "Clear Follow-up" button if a date is already set', () => {
        render(<FollowUpScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        expect(screen.getByRole('button', { name: /clear follow-up/i })).toBeInTheDocument();
    });

    it('does not show "Clear Follow-up" button if no date is set', () => {
        const leadWithoutFollowUp = { ...mockLead, followUpAt: undefined };
        render(<FollowUpScheduler lead={leadWithoutFollowUp} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        expect(screen.queryByRole('button', { name: /clear follow-up/i })).not.toBeInTheDocument();
    });

    it('calls onSave with the new date when save is clicked', async () => {
        const user = userEvent.setup();
        const leadWithoutFollowUp = { ...mockLead, followUpAt: undefined };
        render(<FollowUpScheduler lead={leadWithoutFollowUp} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        
        const input = screen.getByDisplayValue(/.*/);
        const futureDate = getFutureDateTimeLocalString();
        
        await user.clear(input);
        await user.type(input, futureDate);

        const saveButton = screen.getByRole('button', { name: /save/i });
        expect(saveButton).toBeEnabled();
        await user.click(saveButton);

        expect(mockOnSave).toHaveBeenCalledTimes(1);
        expect(mockOnSave).toHaveBeenCalledWith(new Date(futureDate).toISOString());
    });

    it('calls onClear when the clear button is clicked', async () => {
        const user = userEvent.setup();
        render(<FollowUpScheduler lead={mockLead} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);
        
        const clearButton = screen.getByRole('button', { name: /clear follow-up/i });
        await user.click(clearButton);
        
        expect(mockOnClear).toHaveBeenCalledTimes(1);
    });

    it('disables the save button for past dates', async () => {
        const user = userEvent.setup();
        const leadWithoutFollowUp = { ...mockLead, followUpAt: undefined };
        render(<FollowUpScheduler lead={leadWithoutFollowUp} onSave={mockOnSave} onClear={mockOnClear} onClose={mockOnClose} />);

        const input = screen.getByDisplayValue(/.*/);
        const pastDate = '2020-01-01T10:00'; // A date in the past
        
        await user.clear(input);
        await user.type(input, pastDate);

        expect(screen.getByRole('button', { name: /save/i })).toBeDisabled();
    });
});
