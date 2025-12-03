export const isOverdue = (dateString: string): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set time to the beginning of today.
    const date = new Date(dateString);
    date.setHours(0, 0, 0, 0); // Set time to beginning of the follow-up day.
    return date < today;
};

export const isToday = (dateString: string): boolean => {
    const today = new Date();
    const date = new Date(dateString);
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
};
