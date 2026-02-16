import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  LogOut,
  Building2,
  Stethoscope,
  Users,
  Calendar,
  MoreHorizontal,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("hospitals");

  // Data States
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [doctorsList, setDoctorsList] = useState([]); // For dropdown filter and Doctors view
  const [hospitalsList, setHospitalsList] = useState([]); // For Add Doctor dropdown

  // Dashboard Stats
  const [stats, setStats] = useState({
    users: 0,
    doctors: 0,
    appointments: 0,
    hospitals: 0,
  });

  // Appointment Specific States
  const [appointments, setAppointments] = useState([]);
  const [apptPagination, setApptPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  // Appointment Filters
  const [apptFilters, setApptFilters] = useState({
    doctorId: "",
    userName: "",
    patientEmail: "",
    date: "",
  });

  // Hospital Management States
  const [showAddHospital, setShowAddHospital] = useState(false);
  const [newHospital, setNewHospital] = useState({ name: "", timezone: "" });
  const [hospitalDetails, setHospitalDetails] = useState(null);

  // ... (Doctor Management States) ...

  // Doctor Management States
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    name: "",
    hospitalId: "",
    schedules: [],
  });
  const [scheduleInput, setScheduleInput] = useState({
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "17:00",
    startDate: "2026-02-02",
    endDate: "2026-02-07",
  });
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveData, setLeaveData] = useState({
    doctorId: "",
    date: "",
    reason: "",
  });

  // Initial Fetch for Sidebar Navigation
  useEffect(() => {
    fetchStats(); // Fetch stats on mount/tab change
    if (activeTab === "hospitals") fetchHospitals();
    if (activeTab === "doctors") fetchDoctors();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "appointments") {
      fetchDoctors(); // Need doctors for the filter dropdown
      fetchAppointments();
    }
    if (activeTab === "my-hospital" && user?.hospitalId) fetchHospitalDetails();
  }, [activeTab, user]);

  // Fetch Appointments when filters or pagination change
  useEffect(() => {
    if (activeTab === "appointments") {
      const timeoutId = setTimeout(() => {
        fetchAppointments();
      }, 500); // 500ms debounce for text inputs
      return () => clearTimeout(timeoutId);
    }
  }, [apptPagination.page, apptFilters]);

  // Redirect Hospital Admin if on restricted tab
  useEffect(() => {
    if (user?.hospitalId) {
      if (["hospitals", "users"].includes(activeTab)) {
        setActiveTab("my-hospital");
      }
      // Default to my-hospital if landing
      if (!["my-hospital", "doctors", "appointments"].includes(activeTab)) {
        setActiveTab("my-hospital");
      }
    }
  }, [user, activeTab]);

  const fetchHospitalDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/admin/hospitals/${user.hospitalId}`);
      setHospitalDetails(res.data);
    } catch (err) {
      console.error("Error fetching hospital details", err);
    }
  };

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/admin/hospitals");
      if (activeTab === "hospitals") setData(res.data);
      setHospitalsList(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/admin/doctors");
      if (activeTab === "doctors") setData(res.data);
      setDoctorsList(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/admin/users");
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = {
        page: apptPagination.page,
        limit: apptPagination.limit,
        doctorId: apptFilters.doctorId || undefined,
        userName: apptFilters.userName || undefined,
        patientEmail: apptFilters.patientEmail || undefined,
        date: apptFilters.date || undefined,
      };
      const res = await axios.get("http://localhost:3000/admin/appointments", {
        params,
      });
      setAppointments(res.data.data);
      setApptPagination((prev) => ({
        ...prev,
        totalPages: res.data.pagination.totalPages,
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get("http://localhost:3000/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats", err);
    }
  };

  const handleApptFilterChange = (key, value) => {
    setApptFilters((prev) => ({ ...prev, [key]: value }));
    setApptPagination((prev) => ({ ...prev, page: 1 })); // Reset to page 1 on filter
  };

  const handleAddHospital = async (e) => {
    e.preventDefault();
    if (!newHospital.name || !newHospital.timezone) return;

    try {
      await axios.post("http://localhost:3000/admin/hospitals", newHospital);
      setShowAddHospital(false);
      setNewHospital({ name: "", timezone: "" });
      fetchHospitals(); // Refresh list
    } catch (err) {
      console.error(err);
      alert("Failed to add hospital");
    }
  };

  // Doctor Handlers
  const handleAddSchedule = () => {
    setNewDoctor((prev) => ({
      ...prev,
      schedules: [...prev.schedules, scheduleInput],
    }));
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    if (!newDoctor.name || !newDoctor.hospitalId) return;

    try {
      await axios.post("http://localhost:3000/admin/doctors", newDoctor);
      setShowAddDoctor(false);
      setNewDoctor({ name: "", hospitalId: "", schedules: [] });
      fetchDoctors();
    } catch (err) {
      console.error(err);
      alert("Failed to create doctor");
    }
  };

  const handleDeleteDoctor = async (id, name) => {
    if (
      !window.confirm(
        `Delete ${name}? This will cancel all future appointments.`,
      )
    )
      return;
    try {
      await axios.delete(`http://localhost:3000/admin/doctors/${id}`);
      fetchDoctors();
    } catch (err) {
      console.error(err);
      alert("Failed to delete doctor");
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus, userName) => {
    const action = currentStatus ? "disable" : "enable";
    if (
      !window.confirm(`Are you sure you want to ${action} user "${userName}"?`)
    )
      return;

    try {
      await axios.patch(`http://localhost:3000/admin/users/${userId}/status`, {
        isActive: !currentStatus,
      });
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to update user status");
    }
  };

  const handleAddLeave = async (e) => {
    e.preventDefault();
    if (!leaveData.doctorId || !leaveData.date) return;

    if (
      !window.confirm(
        `Mark leave for this date? Existing appointments will be CANCELLED.`,
      )
    )
      return;

    try {
      await axios.post("http://localhost:3000/admin/doctors/leave", leaveData);
      setShowLeaveModal(false);
      setLeaveData({ doctorId: "", date: "", reason: "" });
      alert("Leave added and appointments cancelled.");
    } catch (err) {
      console.error(err);
      alert("Failed to add leave");
    }
  };

  const handleToggleHospitalStatus = async (hospitalId, currentStatus) => {
    const action = currentStatus ? "suspend" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} this hospital?`)) return;

    try {
      await axios.patch(`http://localhost:3000/admin/hospitals/${hospitalId}/status`, {
        isActive: !currentStatus
      });
      fetchHospitals();
    } catch (err) {
      console.error(err);
      alert("Failed to update hospital status");
    }
  };

  const handleDeleteHospital = async (id, name) => {
    if (
      !window.confirm(
        `Are you sure you want to delete ${name}? This will delete all associated appointments and doctors.`,
      )
    )
      return;

    try {
      await axios.delete(`http://localhost:3000/admin/hospitals/${id}`);
      fetchHospitals(); // Refresh list
    } catch (err) {
      console.error(err);
      alert("Failed to delete hospital");
    }
  };

  const handleDeleteAppointment = async (id) => {
    if (
      !window.confirm(
        `Are you sure you want to PERMANENTLY delete this appointment? This cannot be undone.`,
      )
    )
      return;

    try {
      await axios.delete(`http://localhost:3000/admin/appointments/${id}`);
      fetchAppointments(); // Refresh list
    } catch (err) {
      console.error(err);
      alert("Failed to delete appointment");
    }
  };

  const renderSidebar = () => (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">
          {user?.hospitalId ? "Hospital Admin" : "Super Admin Dashboard"}
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {[
          { id: "hospitals", label: "Hospitals", icon: Building2 },
          { id: "users", label: "Users", icon: Users },
          { id: "doctors", label: "Doctors", icon: Stethoscope },
          { id: "appointments", label: "Appointments", icon: Calendar },
        ]
          .filter((item) => {
            if (user?.hospitalId) {
              if (item.id === "hospitals") return false;
              if (item.id === "users") return false;
              return true;
            }
            return true;
          })
          .concat(
            user?.hospitalId
              ? [{ id: "my-hospital", label: "My Hospital", icon: Building2 }]
              : [],
          )
          .sort((a, b) => {
            // Ensure My Hospital is first for Hospital Admin
            if (a.id === "my-hospital") return -1;
            if (b.id === "my-hospital") return 1;
            return 0;
          })
          .map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === item.id
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-50"
                }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );

  const renderStatsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {[
        {
          id: "users",
          label: "Total Users",
          value: stats.users,
          icon: Users,
          color: "text-blue-600",
          bg: "bg-blue-50",
        },
        {
          id: "doctors",
          label: "Total Doctors",
          value: stats.doctors,
          icon: Stethoscope,
          color: "text-green-600",
          bg: "bg-green-50",
        },
        {
          id: "appointments",
          label: "Total Appointments",
          value: stats.appointments,
          icon: Calendar,
          color: "text-purple-600",
          bg: "bg-purple-50",
        },
        {
          id: "hospitals",
          label: "Total Hospitals",
          value: stats.hospitals,
          icon: Building2,
          color: "text-orange-600",
          bg: "bg-orange-50",
        },
      ]
        .filter((stat) => {
          if (user?.hospitalId) {
            // For Hospital Admin, show ONLY in My Hospital (handled by renderMyHospital), and ONLY relevant stats
            return ["doctors", "appointments"].includes(stat.id);
          }
          return true; // Super Admin sees all
        })
        .map((stat, index) => (
          <div
            key={index}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-medium text-gray-500">
                {stat.label}
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stat.value}
              </p>
            </div>
            <div className={`p-3 rounded-full ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
          </div>
        ))}
    </div>
  );

  const renderMyHospital = () => (
    <div className="space-y-6">
      {hospitalDetails && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            Hospital Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Name</p>
              <p className="font-semibold text-gray-900 text-lg">{hospitalDetails.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Timezone</p>
              <p className="font-medium text-gray-900">{hospitalDetails.timezone}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Status</p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${hospitalDetails.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                {hospitalDetails.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-4">Overview</h3>
        {renderStatsCards()}
      </div>
    </div>
  );

  const renderHospitalsTable = () => (
    <div className="overflow-x-auto">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
        <h3 className="text-lg font-semibold text-gray-800">All Hospitals</h3>
        <button
          onClick={() => setShowAddHospital(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Hospital
        </button>
      </div>

      {/* Add Hospital Modal */}
      {showAddHospital && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Add New Hospital
              </h3>
              <button
                onClick={() => setShowAddHospital(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddHospital} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hospital Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newHospital.name}
                  onChange={(e) =>
                    setNewHospital({ ...newHospital, name: e.target.value })
                  }
                  placeholder="e.g. City General"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Timezone
                </label>
                <input
                  type="text"
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newHospital.timezone}
                  onChange={(e) =>
                    setNewHospital({ ...newHospital, timezone: e.target.value })
                  }
                  placeholder="e.g. America/New_York"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use valid IANA timezone strings.
                </p>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddHospital(false)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm font-medium"
                >
                  Add Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Timezone</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Created At</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((h) => (
            <tr key={h.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">{h.name}</td>
              <td className="px-6 py-4 text-gray-500">{h.timezone}</td>
              <td className="px-6 py-4">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${h.isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
                >
                  {h.isActive ? "Active" : "Suspended"}
                </span>
              </td>
              <td className="px-6 py-4 text-gray-500">
                {new Date(h.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right flex justify-end gap-2">
                <button
                  onClick={() => handleToggleHospitalStatus(h.id, h.isActive)}
                  className={`px-3 py-1 rounded text-xs font-medium ${h.isActive ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}
                >
                  {h.isActive ? "Suspend" : "Activate"}
                </button>
                <button
                  onClick={() => handleDeleteHospital(h.id, h.name)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Hospital"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderDoctorsTable = () => (
    <div className="overflow-x-auto">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
        <h3 className="text-lg font-semibold text-gray-800">All Doctors</h3>
        <button
          onClick={() => {
            setShowAddDoctor(true);
            fetchHospitals();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Doctor
        </button>
      </div>

      {/* Add Doctor Modal */}
      {showAddDoctor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-lg p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                Add New Doctor
              </h3>
              <button
                onClick={() => setShowAddDoctor(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateDoctor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg outline-none"
                  value={newDoctor.name}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hospital
                </label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-lg outline-none"
                  required
                  value={newDoctor.hospitalId}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, hospitalId: e.target.value })
                  }
                >
                  <option value="">Select Hospital</option>
                  {hospitalsList.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
                {hospitalsList.length === 0 && (
                  <p className="text-xs text-red-500">
                    No hospitals found or loaded.
                  </p>
                )}
              </div>

              {/* Schedule Input */}
              <div className="border p-3 rounded-lg bg-gray-50">
                <h4 className="text-sm font-medium mb-2">Add Schedule</h4>
                <div className="flex gap-2 mb-2 items-center flex-wrap">
                  <select
                    className="p-1 border rounded text-sm"
                    value={scheduleInput.dayOfWeek}
                    onChange={(e) =>
                      setScheduleInput({
                        ...scheduleInput,
                        dayOfWeek: parseInt(e.target.value),
                      })
                    }
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                      <option key={d} value={d}>
                        Day {d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="time"
                    className="p-1 border rounded text-sm"
                    value={scheduleInput.startTime}
                    onChange={(e) =>
                      setScheduleInput({
                        ...scheduleInput,
                        startTime: e.target.value,
                      })
                    }
                  />
                  <span className="text-xs">to</span>
                  <input
                    type="time"
                    className="p-1 border rounded text-sm"
                    value={scheduleInput.endTime}
                    onChange={(e) =>
                      setScheduleInput({
                        ...scheduleInput,
                        endTime: e.target.value,
                      })
                    }
                  />
                  <div className="flex flex-col gap-1">
                    <input
                      type="date"
                      className="p-1 border rounded text-xs"
                      value={scheduleInput.startDate}
                      onChange={(e) =>
                        setScheduleInput({
                          ...scheduleInput,
                          startDate: e.target.value,
                        })
                      }
                      placeholder="Start Date (Opt)"
                    />
                    <input
                      type="date"
                      className="p-1 border rounded text-xs"
                      value={scheduleInput.endDate}
                      onChange={(e) =>
                        setScheduleInput({
                          ...scheduleInput,
                          endDate: e.target.value,
                        })
                      }
                      placeholder="End Date (Opt)"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSchedule}
                    className="px-3 py-1 bg-green-600 text-white rounded text-xs h-fit"
                  >
                    Add
                  </button>
                </div>
                <div className="text-xs text-gray-500 max-h-32 overflow-y-auto">
                  {newDoctor.schedules.map((s, i) => (
                    <div key={i} className="border-b py-1 last:border-0">
                      <span className="font-semibold">Day {s.dayOfWeek}:</span>{" "}
                      {s.startTime} - {s.endTime}
                      {s.startDate && s.endDate && (
                        <span className="block text-gray-400 text-[10px]">
                          ({s.startDate} to {s.endDate})
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium"
              >
                Create Doctor
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-sm p-6 shadow-xl">
            <h3 className="text-lg font-bold mb-4">Manage Leave</h3>
            <form onSubmit={handleAddLeave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  required
                  className="w-full p-2 border rounded"
                  value={leaveData.date}
                  onChange={(e) =>
                    setLeaveData({ ...leaveData, date: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Reason</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded"
                  value={leaveData.reason}
                  onChange={(e) =>
                    setLeaveData({ ...leaveData, reason: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="px-3 py-1 bg-gray-200 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-red-600 text-white rounded"
                >
                  Confirm Leave
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Hospital</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((d) => (
            <tr key={d.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">{d.name}</td>
              <td className="px-6 py-4 text-gray-500">
                {d.hospital?.name || "-"}
              </td>
              <td className="px-6 py-4 text-right flex justify-end gap-2">
                <button
                  onClick={() => {
                    setLeaveData((prev) => ({ ...prev, doctorId: d.id }));
                    setShowLeaveModal(true);
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  title="Manage Leave"
                >
                  <Calendar className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteDoctor(d.id, d.name)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  title="Delete Doctor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderUsersTable = () => (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Email</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Joined</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((u) => (
            <tr key={u.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
              <td className="px-6 py-4 text-gray-500">{u.email}</td>
              <td className="px-6 py-4 uppercase text-xs font-bold text-gray-500">
                {u.role}
              </td>
              <td className="px-6 py-4">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${u.isActive !== false ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
                >
                  {u.isActive !== false ? "Active" : "Disabled"}
                </span>
              </td>
              <td className="px-6 py-4 text-gray-500">
                {new Date(u.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right">
                {(u.role !== "admin" || u.hospitalId) && (
                  <button
                    onClick={() =>
                      handleToggleUserStatus(u.id, u.isActive !== false, u.name)
                    }
                    className={`px-3 py-1 rounded text-xs font-medium ${u.isActive !== false ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-green-100 text-green-700 hover:bg-green-200"}`}
                  >
                    {u.isActive !== false ? "Disable" : "Enable"}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAppointmentsTable = () => (
    <>
      <div>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 w-12">#</th>
              <th className="px-6 py-4 min-w-[150px]">
                <div className="flex flex-col gap-2">
                  <span>User Name</span>
                  <input
                    type="text"
                    placeholder="Filter..."
                    className="text-xs p-1 border rounded font-normal"
                    value={apptFilters.userName}
                    onChange={(e) =>
                      handleApptFilterChange("userName", e.target.value)
                    }
                  />
                </div>
              </th>
              <th className="px-6 py-4 min-w-[200px]">
                <div className="flex flex-col gap-2">
                  <span>User Email</span>
                  <input
                    type="text"
                    placeholder="Filter..."
                    className="text-xs p-1 border rounded font-normal"
                    value={apptFilters.patientEmail}
                    onChange={(e) =>
                      handleApptFilterChange("patientEmail", e.target.value)
                    }
                  />
                </div>
              </th>
              <th className="px-6 py-4 min-w-[150px]">
                <div className="flex flex-col gap-2">
                  <span>Doctor</span>
                  <select
                    className="text-xs p-1 border rounded font-normal"
                    value={apptFilters.doctorId}
                    onChange={(e) =>
                      handleApptFilterChange("doctorId", e.target.value)
                    }
                  >
                    <option value="">All Doctors</option>
                    {doctorsList.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </th>
              <th className="px-6 py-4 min-w-[180px]">
                <div className="flex flex-col gap-2">
                  <span>Date & Time</span>
                  <input
                    type="date"
                    className="text-xs p-1 border rounded font-normal"
                    value={apptFilters.date}
                    onChange={(e) =>
                      handleApptFilterChange("date", e.target.value)
                    }
                  />
                </div>
              </th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center py-10">
                  Loading...
                </td>
              </tr>
            ) : appointments.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-10">
                  No appointments found.
                </td>
              </tr>
            ) : (
              appointments.map((appt, i) => (
                <tr key={appt.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-500">
                    {(apptPagination.page - 1) * apptPagination.limit + i + 1}
                  </td>
                  <td className="px-6 py-4 font-medium">{appt.patientName}</td>
                  <td className="px-6 py-4 text-gray-500">
                    {appt.patientEmail}
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs">
                      {appt.doctor?.name || "Unknown"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(appt.appointmentStart).toLocaleString("en-US", {
                      timeZone: appt.hospital?.timezone || undefined,
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDeleteAppointment(appt.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Appointment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination for Appointments */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
        <span className="text-sm text-gray-500">
          Page {apptPagination.page} of {apptPagination.totalPages}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() =>
              setApptPagination((prev) => ({
                ...prev,
                page: Math.max(1, prev.page - 1),
              }))
            }
            disabled={apptPagination.page === 1 || loading}
            className="px-3 py-1 border rounded bg-white disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() =>
              setApptPagination((prev) => ({
                ...prev,
                page: Math.min(prev.totalPages, prev.page + 1),
              }))
            }
            disabled={
              apptPagination.page === apptPagination.totalPages || loading
            }
            className="px-3 py-1 border rounded bg-white disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 pl-64">
      {renderSidebar()}

      <main className="p-8 max-w-[100%] mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 capitalize">
            {activeTab === "my-hospital" ? "My Hospital" : `${activeTab} Management`}
          </h2>
          <p className="text-gray-500 mt-1">
            View and manage {activeTab === "my-hospital" ? "your hospital" : activeTab} information.
          </p>
        </div>

        {/* Show stats globally for Super Admin ONLY on Hospitals Tab, but inside My Hospital for Hospital Admin */}
        {!user?.hospitalId && activeTab === 'hospitals' && renderStatsCards()}

        {activeTab === "my-hospital" && renderMyHospital()}

        {activeTab !== "my-hospital" && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden min-h-[400px]">
            {activeTab === "hospitals" && renderHospitalsTable()}
            {activeTab === "doctors" && (
              <div className="max-h-[500px] overflow-y-auto">
                {renderDoctorsTable()}
              </div>
            )}
            {activeTab === "users" && (
              <div className="max-h-[500px] overflow-y-auto">
                {renderUsersTable()}
              </div>
            )}
            {activeTab === "appointments" && renderAppointmentsTable()}
          </div>
        )}
      </main>
    </div>
  );
}
