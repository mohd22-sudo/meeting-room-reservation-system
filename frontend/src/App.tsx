import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import RoomCalendarPage from "./pages/user/RoomCalendarPage";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/user/DashboardPage";
import RoomsPage from "./pages/user/RoomsPage";
import MyBookingsPage from "./pages/user/MyBookingsPage";
import ManageRoomsPage from "./pages/admin/ManageRoomsPage";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="rooms" element={<RoomsPage />} />
            <Route path="rooms/:roomId/calendar" element={<RoomCalendarPage />} />
            <Route path="my-bookings" element={<MyBookingsPage />} />
            <Route
              path="admin/rooms"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <ManageRoomsPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;