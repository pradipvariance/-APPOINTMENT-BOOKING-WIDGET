import React, { useState } from 'react';
import { Users, Calendar } from 'lucide-react';
import Loader from './Loader';

export default function SlotsCard({
  slots = [],
  selectedDate,
  onSelectSlot,
  loading,
  error,
  hasSearched,
  onViewBookedUsers
}) {
  const [expandedSlotIndex, setExpandedSlotIndex] = useState(null);

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
    : '';

  const handleSlotClick = (index, slot) => {
    if (expandedSlotIndex === index) {
      setExpandedSlotIndex(null);
    } else {
      setExpandedSlotIndex(index);
    }
  };

  return (
    <div className="bg-white p-6 w-full h-[90vh] flex flex-col">
      {/* Header */}
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        {selectedDate ? formattedDate : 'Select a date'}
      </h3>

      <div className="flex-1 overflow-y-auto pr-2">
        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Loader size="lg" color="blue" />
            <p className="mt-4">Loading slots...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex items-center justify-center h-full text-red-500">
            {error}
          </div>
        )}

        {/* Not searched yet */}
        {!loading && !error && !hasSearched && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 mb-3 opacity-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p>Select a date and click "Check Availability"</p>
          </div>
        )}

        {/* No slots */}
        {!loading && !error && hasSearched && slots.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="font-medium">No slots available</p>
            <p className="text-sm">Please try another date</p>
          </div>
        )}

        {/* Slots list */}
        {!loading && !error && hasSearched && slots.length > 0 && (
          <div className="grid grid-cols-1 gap-3">
            {slots.map((slot, index) => {
              const isFull = slot.totalSlots === 0;
              const isExpanded = expandedSlotIndex === index;

              return (
                <div key={index} className="flex flex-col">
                  <button
                    onClick={() => handleSlotClick(index, slot)}
                    className={`
                      w-full py-3 px-4 rounded-lg border
                      flex justify-between items-center
                      transition-all duration-200
                      ${isFull
                        ? 'border-gray-200 bg-gray-50 opacity-75'
                        : isExpanded ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                      }
                    `}
                  >
                    {/* Time */}
                    <span
                      className={`font-medium ${isFull ? 'text-gray-500' : 'text-blue-600'
                        }`}
                    >
                      {slot.time}
                    </span>

                    {/* Slots Left Badge */}
                    <span
                      className={`
                        text-xs px-3 py-1 rounded-full font-medium
                        ${isFull
                          ? 'bg-gray-200 text-gray-500'
                          : 'bg-blue-100 text-blue-600'
                        }
                      `}
                    >
                      {slot.totalSlots} slot
                      {slot.totalSlots !== 1 ? 's' : ''} left
                    </span>
                  </button>

                  {/* Expanded Actions */}
                  {isExpanded && (
                    <div className="mt-2 flex gap-3 animate-in slide-in-from-top-2 fade-in duration-200">
                      <button
                        onClick={() => onSelectSlot(slot)}
                        disabled={isFull}
                        className={`
                          flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2
                          ${isFull
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                          }
                        `}
                      >
                        <Calendar className="w-4 h-4" />
                        {isFull ? 'Fully Booked' : 'Book Appointment'}
                      </button>
                      <button
                        onClick={() => onViewBookedUsers(slot)}
                        className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Users className="w-4 h-4" />
                        View Booked Users
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
