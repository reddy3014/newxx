import React, { useMemo } from 'react';
import { Filter } from 'lucide-react';
import { TimeRange } from '../types';
import { getDateRangeLabel } from '../services/storage';

interface DateFilterProps {
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  customStart: string;
  setCustomStart: (date: string) => void;
  customEnd: string;
  setCustomEnd: (date: string) => void;
}

export const DateFilter: React.FC<DateFilterProps> = ({
  timeRange,
  setTimeRange,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd
}) => {
  const dateLabel = useMemo(() => {
    return getDateRangeLabel(timeRange, customStart, customEnd);
  }, [timeRange, customStart, customEnd]);

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-col sm:flex-row gap-2 justify-end items-center">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter size={16} className="text-gray-400" />
          </div>
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="pl-10 pr-8 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white appearance-none cursor-pointer w-full sm:w-auto"
          >
            <option value="this-month">This Month</option>
            <option value="last-month">Last Month</option>
            <option value="last-3-months">Last 3 Months</option>
            <option value="last-6-months">Last 6 Months</option>
            <option value="last-1-year">Last 1 Year</option>
            <option value="all-time">All Time</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        
        {timeRange === 'custom' && (
          <div className="flex gap-2 items-center bg-white dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700 animate-fade-in">
            <input 
              type="date" 
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="bg-transparent text-sm p-1 focus:outline-none dark:text-white w-28 sm:w-auto"
            />
            <span className="text-gray-400">-</span>
            <input 
              type="date" 
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="bg-transparent text-sm p-1 focus:outline-none dark:text-white w-28 sm:w-auto"
            />
          </div>
        )}
      </div>
      {dateLabel && (
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium px-1">
            {dateLabel}
        </span>
      )}
    </div>
  );
};