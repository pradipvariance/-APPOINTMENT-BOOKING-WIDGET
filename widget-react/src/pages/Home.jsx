import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BookingWidget from '../components/BookingWidget';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

export default function Home() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user && user.role === 'admin') {
            navigate('/admin');
        }
    }, [user, navigate]);

    return (
        <div className="relative min-h-screen bg-gray-50">
            {/* Header / Navbar */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6  py-4 flex justify-between items-center">
                    <div className="flex items-center">
                        <h1 className="text-xl font-bold text-gray-900">Appointment Booking</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">Welcome, {user?.name}</span>
                        <button
                            onClick={() => navigate('/profile')}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Profile
                        </button>
                        <button
                            onClick={logout}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 ">
                <BookingWidget />
            </main>
        </div>
    );
}
