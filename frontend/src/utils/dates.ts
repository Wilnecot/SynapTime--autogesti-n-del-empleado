export function calculateBusinessDays(startDate: Date, endDate: Date, holidays: Date[] = []): number {
  let count = 0;
  const current = new Date(startDate);
  const end = new Date(endDate);
  
  // Normalize dates to midnight
  current.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const holidayStrings = holidays.map(h => {
    const d = new Date(h);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().split('T')[0];
  });

  while (current <= end) {
    const dayOfWeek = current.getDay();
    const dateString = current.toISOString().split('T')[0];
    
    // Skip weekends (0 = Sunday, 6 = Saturday) and holidays
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidayStrings.includes(dateString)) {
      count++;
    }
    
    current.setDate(current.getDate() + 1);
  }
  
  return count;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

export function toISODate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

export function parseISODate(isoString: string): Date {
  return new Date(isoString + 'T00:00:00');
}
