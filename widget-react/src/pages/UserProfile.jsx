import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { Calendar, User, Building2, Stethoscope, Clock, ArrowLeft } from 'lucide-react';

export default function UserProfile() {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyAppointments();
    }, []);

    const fetchMyAppointments = async () => {
        try {
            const res = await axios.get('http://localhost:3000/appointment/my-appointments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAppointments(res.data);
        } catch (err) {
            console.error('Error fetching appointments', err);
            toast.error('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto space-y-8">

                {/* Back Button */}
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back to Dashboard
                </button>

                {/* Profile Header */}
                <div className="bg-white shadow rounded-lg p-6 flex items-center gap-6">
                    <div className="bg-blue-100 p-4 rounded-full">
                        <User className="w-12 h-12 text-blue-600" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                        <p className="text-gray-500">{user?.email}</p>
                        <p className="text-sm text-gray-400 mt-1 capitalize">{user?.role} Account</p>
                    </div>
                </div>

                {/* Appointments Section */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-5 border-b border-gray-200">
                        <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-gray-500" />
                            My Appointments
                        </h2>
                    </div>

                    <div className="divide-y divide-gray-200">
                        {loading ? (
                            <div className="p-12 text-center">
                                <Loader size="lg" color="blue" />
                            </div>
                        ) : appointments.length === 0 ? (
                            <div className="p-6 text-center text-gray-500">No active appointments found.</div>
                        ) : (
                            appointments.map(appt => (
                                <div key={appt.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">

                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-gray-900 font-semibold">
                                                <Stethoscope className="w-4 h-4 text-green-600" />
                                                {appt.doctor?.name || 'Unknown Doctor'}
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Building2 className="w-4 h-4 text-gray-400" />
                                                {appt.hospital?.name || 'Unknown Hospital'}
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-right">
                                            <div className="flex items-center gap-2 text-gray-900 justify-end">
                                                <Clock className="w-4 h-4 text-blue-600" />
                                                {new Date(appt.appointmentStart).toLocaleString("en-US", {
                                                    timeZone: appt.hospital?.timezone || undefined,
                                                })}
                                            </div>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {appt.status}
                                            </span>
                                        </div>

                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
