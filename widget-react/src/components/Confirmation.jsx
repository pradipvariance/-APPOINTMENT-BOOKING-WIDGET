import React from 'react';
import { CheckCircle } from 'lucide-react';

export default function Confirmation({ onHome }) {
    return (
        <div className="bg-white rounded-lg shadow-lg p-10 max-w-md mx-auto w-full text-center">
            <div className="flex justify-center mb-6">
                <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Booking Confirmed!</h2>
            <p className="text-gray-600 mb-8">
                Your appointment has been successfully scheduled. We've sent a confirmation email with all the details.
            </p>
            <button
                onClick={onHome}
                className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium transition-colors"
            >
                Return Home
            </button>
        </div>
    );
}
