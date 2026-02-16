import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import RoleRoute from "./components/RoleRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import UserProfile from "./pages/UserProfile";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import "./App.css";

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <AuthProvider>
        <BookingProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes for Standard Users & Admins */}
            <Route element={<RoleRoute allowedRoles={['user', 'admin']} />}>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<UserProfile />} />
            </Route>

            {/* Protected Routes for Admins Only */}
            <Route element={<RoleRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            {/* Protected Routes for Doctors Only */}
            <Route element={<RoleRoute allowedRoles={['doctor']} />}>
              <Route path="/doctor" element={<DoctorDashboard />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BookingProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
