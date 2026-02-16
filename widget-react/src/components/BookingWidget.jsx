import axios from "axios";
import toast from 'react-hot-toast';
import { useBooking } from "../context/BookingContext";
import CalendarCard from "./CalendarCard";
import SlotsCard from "./SlotsCard";
import BookingForm from "./BookingForm";
import Confirmation from "./Confirmation";
import BookedUsersPanel from "./BookedUsersPanel";
import { useAuth } from "../context/AuthContext";

export default function BookingWidget() {
  const { token } = useAuth();
  const {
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
  } = useBooking();

  const handleFetchSlots = async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);
    setSlots([]);
    setIsPanelOpen(false);

    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      const formattedDate = `${year}-${month}-${day}`;



      const response = await axios.post("http://localhost:3000/availableSlot", {
        date: formattedDate,
        timezone: timezone,
      });

      // axios throws on error status by default, so we can skip check response.ok logic if we rely on catch, 
      // but let's just use response.data directly.
      const data = response.data;
      console.log("data------>", data);

      setSlots(data);
    } catch (err) {

      console.error(err);
      toast.error("Failed to load time slots");
    } finally {
      setLoading(false);
    }
  };

  const handleSlotSelect = (slot) => {
    if (slot.availableDoctors?.length > 0) {
      const randomIndex = Math.floor(
        Math.random() * slot.availableDoctors.length,
      );
      const doctor = slot.availableDoctors[randomIndex];

      setSelectedSlot({
        ...slot,
        ...doctor,
      });

      setView("booking");
    } else {
      console.error("No doctors available for this slot");
    }
  };

  const handleViewBookedUsers = (slot) => {
    setPanelSlot(slot);
    setIsPanelOpen(true);
  };

  const handleBookingSubmit = async (formData) => {
    try {
      await axios.post("http://localhost:3000/appointment", {
        doctorId: selectedSlot.doctorId,
        hospitalId: selectedSlot.hospitalId,
        appointmentStart: selectedSlot.slotStartUtc,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      // Update local slots state to reflect the booking
      setSlots((prevSlots) =>
        prevSlots.map((slot) => {
          if (slot.slotStartUtc === selectedSlot.slotStartUtc) {
            return {
              ...slot,
              totalSlots: Math.max(0, slot.totalSlots - 1),
            };
          }
          return slot;
        }),
      );

      setView("confirmation");
      toast.success('Booking confirmed successfully!');
    } catch (e) {
      console.error(e);
      toast.error("Booking failed: " + (e.response?.data?.error || e.message));
    }
  };

  const handleHome = () => {
    // Return to the slots list without resetting the search
    // keeping the user's context (date and available slots)
    setSelectedSlot(null);
    setView("selection");
    setIsPanelOpen(false);
  };

  if (view === "booking") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <BookingForm
          slot={selectedSlot}
          onBack={() => setView("selection")}
          onSubmit={handleBookingSubmit}
        />
      </div>
    );
  }

  if (view === "confirmation") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Confirmation onHome={handleHome} />
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-gray-100 flex flex-col items-center justify-center  relative">
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden max-w-5xl w-full flex flex-col md:flex-row min-h-[500px]">
        <div className="flex-1 min-w-[350px] border-r border-gray-100">
          <CalendarCard
            selectedDate={selectedDate}
            onChange={setSelectedDate}
            timezone={timezone}
            onTimezoneChange={setTimezone}
            onSubmit={handleFetchSlots}
            loading={loading}
          />
        </div>

        <div className="flex-1 min-w-[300px]">
          <SlotsCard
            slots={slots}
            selectedDate={selectedDate}
            onSelectSlot={handleSlotSelect}
            loading={loading}
            error={error}
            hasSearched={hasSearched}
            onViewBookedUsers={handleViewBookedUsers}
          />
        </div>
      </div>

      {/* Slide-in Panel */}
      <BookedUsersPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        slot={panelSlot}
        date={selectedDate}
        timezone={timezone}
      />
    </div>
  );
}
