
import React, { useState } from 'react';
import { CalendarEvent, Todo, Expense } from '../types';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import MonthlySummary from './MonthlySummary';

interface CalendarViewProps {
  events: CalendarEvent[];
  todos: Todo[];
  expenses: Expense[];
  onDayClick: (date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ events, todos, expenses, onDayClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const changeMonth = (amount: number) => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + amount, 1));
  };

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  // Start week on Sunday (0)
  const startDate = new Date(startOfMonth);
  startDate.setDate(startDate.getDate() - startDate.getDay());
  
  const endDate = new Date(endOfMonth);
  endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

  const days = [];
  let day = new Date(startDate);

  while (day <= endDate) {
    days.push(new Date(day));
    day.setDate(day.getDate() + 1);
  }
  
  const today = new Date();
  today.setHours(0,0,0,0);

  const monthName = currentDate.toLocaleString('en-US', { month: 'long' }).toUpperCase();
  const year = currentDate.getFullYear();

  return (
    <div className="bg-white dark:bg-black p-4 md:p-6 rounded-xl shadow-lg text-gray-900 dark:text-gray-100">
      <div className="flex">
        {/* Vertical Month and Year for Desktop */}
        <div className="hidden md:flex flex-col items-center justify-center pr-6 border-r border-gray-200 dark:border-gray-700">
          <div className="relative h-full flex items-center">
            <span className="transform -rotate-90 text-sm font-semibold text-gray-400 dark:text-gray-500 whitespace-nowrap" style={{ transformOrigin: 'center' }}>{year}</span>
            <h2 className="font-serif font-black text-7xl tracking-widest" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
              {monthName}
            </h2>
          </div>
        </div>

        <div className="flex-1 md:pl-6">
          {/* Horizontal Header for Mobile */}
          <div className="flex items-center justify-between mb-4 md:hidden">
            <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              <ChevronLeftIcon className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold">
              {currentDate.toLocaleString('en-US', { month: 'long' })} {year}
            </h2>
            <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              <ChevronRightIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Day of Week Header */}
          <div className="grid grid-cols-7 gap-px text-center text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(dayName => (
              <div key={dayName} className="py-2">{dayName}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-px">
            {days.map((d, index) => {
              const dayEvents = events.filter(e => new Date(e.date).toDateString() === d.toDateString());
              const isCurrentMonth = d.getMonth() === currentDate.getMonth();
              const isToday = d.getTime() === today.getTime();
              
              return (
                <button
                  key={index}
                  onClick={() => onDayClick(d)}
                  className={`relative p-2 border border-gray-200 dark:border-gray-700 transition-colors duration-200 aspect-square ${
                    !isCurrentMonth 
                      ? 'bg-gray-50 dark:bg-gray-900/50 text-gray-400 dark:text-gray-600' 
                      : 'bg-white dark:bg-black hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <div className={`text-xl font-medium text-center ${isToday ? 'bg-black text-white dark:bg-white dark:text-black rounded-full w-8 h-8 flex items-center justify-center mx-auto' : ''}`}>
                    {d.getDate()}
                  </div>
                  <div className="mt-1 space-y-1 overflow-hidden">
                    {dayEvents.map(event => (
                      <div key={event.id} className="flex items-center text-left" title={event.title}>
                        <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 mr-2"></span>
                        <span className="text-xs text-red-700 dark:text-red-400 truncate">{event.title}</span>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <MonthlySummary currentDate={currentDate} todos={todos} expenses={expenses} />
    </div>
  );
};

export default CalendarView;
