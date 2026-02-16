import React, { useState } from "react";

export default function BookingForm({ slot, onBack, onSubmit }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const timeStr = new Date(slot.time || slot).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-lg mx-auto w-full">
      <h2 className="text-2xl font-bold mb-2 text-gray-800">Confirm Booking</h2>
      <p className="text-gray-600 mb-6 flex flex-col gap-1">
        <span className="text-sm text-gray-500">with {slot.doctorName}</span>
        <span className="text-xs text-gray-400">at {slot.hospitalName}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Auto-filled details (ReadOnly) */}
        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-md border border-gray-100 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-500">
              Doctor
            </label>
            <p className="text-sm font-semibold text-gray-700">
              {slot.doctorName}
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500">
              Hospital
            </label>
            <p className="text-sm font-semibold text-gray-700">
              {slot.hospitalName}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            required
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
          />
        </div>

        <div className="flex gap-4 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium transition-colors"
          >
            Back
          </button>
          <button
            type="submit"
            className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium shadow-sm transition-colors"
          >
            Book Appointment
          </button>
        </div>
      </form>
    </div>
  );
}
