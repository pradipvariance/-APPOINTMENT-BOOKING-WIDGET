import { createContext, useContext, useState } from "react";

const BookingContext = createContext();

export const useBooking = () => useContext(BookingContext);

export const BookingProvider = ({ children }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [timezone, setTimezone] = useState("Asia/Kolkata");
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [hasSearched, setHasSearched] = useState(false);
    const [view, setView] = useState("selection");
    const [selectedSlot, setSelectedSlot] = useState(null);

    // Side Panel State
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [panelSlot, setPanelSlot] = useState(null);

    const value = {
        selectedDate, setSelectedDate,
        timezone, setTimezone,
        slots, setSlots,
        loading, setLoading,
        error, setError,
        hasSearched, setHasSearched,
        view, setView,
        selectedSlot, setSelectedSlot,
        isPanelOpen, setIsPanelOpen,
        panelSlot, setPanelSlot
    };

    return (
        <BookingContext.Provider value={value}>
            {children}
        </BookingContext.Provider>
    );
};
