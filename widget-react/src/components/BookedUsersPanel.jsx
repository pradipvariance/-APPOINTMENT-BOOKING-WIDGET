import React, { useState, useEffect } from 'react';
import { X, Edit2, Save, Clock, Users, Mail, Phone, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function BookedUsersPanel({
    isOpen,
    onClose,
    slot,
    date,
    timezone
}) {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const { user } = useAuth();

    useEffect(() => {
        if (isOpen && slot && date) {
            fetchAppointments();
        }
    }, [isOpen, slot, date]);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            // Calculate start and end time for the slot
            // We need to send ISO strings
            // slot.slotStartUtc is what we have from the backend response in slot.service.ts

            // Wait, let's verify what slot object has. 
            // In slot.service.ts: slotStartUtc: currentSlotUtc.toISOString()

            const start = slot.slotStartUtc;
            // Assuming 30 mins duration, or we can just fetch strictly by start time equality if we want.
            // But getAppointments uses range.
            // Let's use the start time and add 30 mins for safety, or just ask for appointments starting at this time.
            // Actually the backend `getAppointments` does range check: appointmentStart >= start && appointmentEnd <= end
            // So let's pass the exact slot window.

            const startTime = new Date(start);
            const endTime = new Date(startTime.getTime() + 30 * 60000);

            const response = await axios.get('http://localhost:3000/appointment', {
                params: {
                    start: startTime.toISOString(),
                    end: endTime.toISOString()
                }
            });
            setAppointments(response.data);
        } catch (error) {
            console.error('Failed to fetch appointments', error);
        } finally {
            setLoading(false);
        }
    };

    const startEditing = (appt) => {
        setEditingId(appt.id);

        setEditForm({
            name: appt.patientName,
            email: appt.patientEmail,
            phone: appt.patientPhone
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm({});
    };

    const saveEdit = async (id) => {
        try {
            await axios.put(`http://localhost:3000/appointment/${id}`, editForm);

            // Re-fetch or manually update. Since time might change, re-fetch is safer for list order/consistency
            fetchAppointments();
            setEditingId(null);
        } catch (error) {
            alert('Failed to update: ' + (error.response?.data?.error || error.message));
        }
    };

    const deleteAppointment = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
        try {
            await axios.delete(`http://localhost:3000/appointment/${id}`);
            // Remove from list immediately
            setAppointments(prev => prev.filter(appt => appt.id !== id));
        } catch (error) {
            alert('Failed to cancel: ' + (error.response?.data?.error || error.message));
        }
    };

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            {/* Side Panel */}
            <div
                className={`
                    fixed inset-y-0 left-0 bg-white shadow-2xl z-50 
                    transform transition-transform duration-300 ease-in-out 
                    w-full max-w-md flex flex-col border-r border-gray-100
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Booked Users</h2>
                        <p className="text-sm text-gray-500 mt-1">Manage appointments for this slot</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 -mr-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Slot Info Card */}
                <div className="p-6 bg-blue-50/50 border-b border-blue-100">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                            <Clock className="w-6 h-6" />
                        </div>
                        <div>
                            <div className="font-semibold text-gray-900 text-lg">
                                {slot ? slot.time : '--:--'}
                            </div>
                            <div className="text-sm text-blue-600 font-medium">
                                {date ? date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Users List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-40">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                            <p className="text-sm text-gray-500">Loading bookings...</p>
                        </div>
                    ) : appointments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center p-6 border-2 border-dashed border-gray-200 rounded-xl bg-white">
                            <div className="p-4 bg-gray-50 rounded-full mb-3">
                                <Users className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-gray-900 font-medium mb-1">No Bookings Yet</h3>
                            <p className="text-sm text-gray-500">This time slot is currently empty.</p>
                        </div>
                    ) : (
                        appointments.map(appt => (
                            <div
                                key={appt.id}
                                className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 overflow-hidden"
                            >
                                {editingId === appt.id ? (
                                    <div className="p-4 space-y-4 bg-blue-50/30">
                                        <div className="grid gap-3">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                                                <input
                                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm py-2"
                                                    value={editForm.name}
                                                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                                    placeholder="Enter name"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Email Address</label>
                                                <input
                                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm py-2"
                                                    value={editForm.email}
                                                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                                    placeholder="Enter email"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number</label>
                                                <input
                                                    className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm py-2"
                                                    value={editForm.phone}
                                                    onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                                                    placeholder="Enter phone"
                                                />
                                            </div>

                                        </div>
                                        <div className="flex gap-3 pt-2 border-t border-blue-100">
                                            <button
                                                onClick={cancelEditing}
                                                className="flex-1 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={() => saveEdit(appt.id)}
                                                className="flex-1 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors flex items-center justify-center gap-2"
                                            >
                                                <Save className="w-4 h-4" /> Save Changes
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-4 flex justify-between items-start">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-semibold text-gray-900 truncate">
                                                    {appt.patientName}
                                                </span>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="truncate">{appt.patientEmail}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="truncate">{appt.patientPhone}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 ml-4">
                                            {/* Show Edit/Delete ONLY if user owns the appointment */}
                                            {user && user.id === appt.userId && (
                                                <>
                                                    <button
                                                        onClick={() => startEditing(appt)}
                                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                        title="Edit booking"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteAppointment(appt.id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                        title="Cancel booking"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-gray-50 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 focus:ring-4 focus:ring-gray-100 transition-all"
                    >
                        Close Panel
                    </button>
                </div>
            </div>
        </>
    );
}
