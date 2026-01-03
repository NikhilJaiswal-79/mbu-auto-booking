import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HolidayCalendarProps {
  holidays: Array<{
    id: string;
    holiday_date: string;
    holiday_name?: string;
  }>;
  onDateClick?: (date: string, isHoliday: boolean) => void;
  editMode?: boolean;
}

export default function HolidayCalendar({ holidays, onDateClick, editMode = false }: HolidayCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Get holidays as a Set for quick lookup
  const holidayDates = new Set(
    holidays.map(h => new Date(h.holiday_date).toDateString())
  );

  // Get holiday name for a specific date
  const getHolidayName = (date: Date) => {
    const holiday = holidays.find(
      h => new Date(h.holiday_date).toDateString() === date.toDateString()
    );
    return holiday?.holiday_name || 'Holiday';
  };

  // Get days in month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  // Navigate months
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Check if date is a holiday
  const isHoliday = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return holidayDates.has(date.toDateString());
  };

  // Check if date is weekend
  const isWeekend = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dayOfWeek = date.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
  };

  // Check if date is today
  const isToday = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-3">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={previousMonth}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="text-base font-semibold">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={nextMonth}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Day names */}
        {dayNames.map(day => (
          <div
            key={day}
            className="text-center text-xs font-medium text-muted-foreground py-1"
          >
            {day}
          </div>
        ))}

        {/* Empty cells for days before month starts */}
        {Array.from({ length: startingDayOfWeek }).map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square" />
        ))}

        {/* Days of the month */}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const day = index + 1;
          const holiday = isHoliday(day);
          const weekend = isWeekend(day);
          const today = isToday(day);
          const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
          const dateStr = date.toISOString().split('T')[0];

          return (
            <div
              key={day}
              className={`
                aspect-square flex items-center justify-center rounded text-xs
                ${today ? 'ring-2 ring-primary font-semibold' : ''}
                ${holiday || weekend ? 'bg-green-500 text-white font-semibold' : ''}
                ${!holiday && !weekend ? 'hover:bg-accent' : ''}
                ${editMode ? 'cursor-pointer' : ''}
                transition-colors
              `}
              title={holiday ? getHolidayName(date) : weekend ? 'Weekend' : ''}
              onClick={() => {
                if (editMode && onDateClick && !weekend) {
                  onDateClick(dateStr, holiday);
                }
              }}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-green-500" />
          <span>Holiday / Weekend</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded ring-2 ring-primary" />
          <span>Today</span>
        </div>
      </div>
    </div>
  );
}
