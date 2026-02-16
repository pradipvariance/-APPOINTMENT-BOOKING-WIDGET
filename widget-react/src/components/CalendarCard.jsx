import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function CalendarCard({
  selectedDate,
  onChange,
  timezone,
  onTimezoneChange,
  onSubmit,
  loading,
}) {
  return (
    <div className="bg-white p-6 border-r border-gray-200 w-full h-full flex flex-col items-center">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        Select a Date
      </h3>

      <div className="mb-4 w-full flex justify-center custom-calendar-wrapper">
        <DatePicker
          selected={selectedDate}
          onChange={(date) => onChange(date)}
          inline
          calendarClassName="border-0 shadow-none"
        />
      </div>

      <div className="w-full mt-auto space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Timezone
          </label>

          <select
            value={timezone}
            onChange={(e) => onTimezoneChange(e.target.value)}
            className="w-full p-2 text-sm bg-gray-100 text-gray-700 border border-blue-100 rounded-md"
          >
            <option value="Asia/Kolkata">Asia/Kolkata</option>
            <option value="Asia/Dhaka">Asia/Dhaka</option>
          </select>
        </div>

        <button
          onClick={() => onSubmit({ date: selectedDate, timezone })}
          disabled={loading || !selectedDate || !timezone}
          className={`w-full py-2 px-4 rounded-md text-white font-medium transition-colors ${
            loading || !selectedDate || !timezone
              ? "bg-blue-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
          }`}
        >
          {loading ? "Checking..." : "Check Availability"}
        </button>
      </div>
    </div>
  );
}
