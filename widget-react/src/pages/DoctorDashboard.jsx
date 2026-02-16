
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    User,
    LogOut,
    Clock,
    MapPin,
    Stethoscope,
    Trash2
} from 'lucide-react';

export default function DoctorDashboard() {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');
    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (activeTab === 'profile') {
            fetchProfile();
        } else if (activeTab === 'appointments') {
            fetchAppointments();
        }
    }, [activeTab]);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:3000/doctor/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProfile(res.data);
        } catch (err) {
            console.error('Error fetching profile', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:3000/doctor/appointments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAppointments(res.data);
        } catch (err) {
            console.error('Error fetching appointments', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleDeleteAppointment = async (appointmentId) => {
        if (!window.confirm('Are you sure you want to delete this appointment?')) {
            return;
        }

        try {
            await axios.delete(`http://localhost:3000/doctor/appointments/${appointmentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Refresh appointments
            fetchAppointments();
        } catch (err) {
            console.error('Error deleting appointment', err);
            alert('Failed to delete appointment');
        }
    };

    const SidebarItem = ({ id, icon: Icon, label }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${activeTab === id
                ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
        >
            <Icon className="w-5 h-5" />
            {label}
        </button>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
                        <Stethoscope className="w-8 h-8" />
                        <span>Doctor Panel</span>
                    </div>
                </div>

                <nav className="flex-1 py-6 space-y-1">
                    <SidebarItem id="profile" icon={User} label="My Profile" />
                    <SidebarItem id="appointments" icon={Calendar} label="My Appointments" />
                </nav>

                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-800">
                        {activeTab === 'profile' ? 'Doctor Profile' : 'My Appointments'}
                    </h1>
                    <div className="flex items-center gap-2 text-gray-600">
                        <span className="font-medium">Dr. {user?.name}</span>
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                            {user?.name?.charAt(0)}
                        </div>
                    </div>
                </header>

                <main className="p-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                            <p className="text-gray-500">Loading data...</p>
                        </div>
                    ) : activeTab === 'profile' && profile ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-2xl">
                            <div className="flex items-start gap-6">
                                <div className="p-4 bg-blue-50 rounded-full">
                                    <User className="w-16 h-16 text-blue-600" />
                                </div>
                                <div className="space-y-4 flex-1">
                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Full Name</label>
                                        <p className="text-lg font-medium text-gray-900">{profile.name}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Hospital</label>
                                        <div className="flex items-center gap-2 text-gray-900 mt-1">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            {profile.hospital?.name}
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-gray-100">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${profile.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {profile.isActive ? 'Active Status' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : activeTab === 'appointments' ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            {appointments.length === 0 ? (
                                <div className="p-12 text-center text-gray-500">
                                    <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                    <p>No appointments scheduled.</p>
                                </div>
                            ) : (
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {appointments.map((appt) => (
                                            <tr key={appt.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">{appt.patientName}</div>
                                                    <div className="text-sm text-gray-500">{appt.patientEmail}</div>
                                                    <div className="text-xs text-gray-400 mt-0.5">{appt.patientPhone}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-gray-900">
                                                        <Clock className="w-4 h-4 text-gray-400" />
                                                        {new Date(appt.appointmentStart).toLocaleString("en-US", {
                                                            timeZone: appt.hospital?.timezone || undefined,
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${appt.status === 'BOOKED' ? 'bg-green-100 text-green-800' :
                                                        appt.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {appt.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => handleDeleteAppointment(appt.id)}
                                                        className="text-red-600 hover:text-red-900 transition-colors"
                                                        title="Delete Appointment"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    ) : null}
                </main>
            </div>
        </div>
    );
}
