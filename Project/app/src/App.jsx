import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext.jsx';
import MainLayout from '@/layouts/MainLayout.jsx';
import UserHomePage from '@/pages/UserHomePage.jsx';
import OwnerLoginPage from '@/pages/OwnerLoginPage.jsx';
import OwnerSignupPage from '@/pages/OwnerSignupPage.jsx';
import UserLoginPage from '@/pages/UserLoginPage.jsx';
import UserSignupPage from '@/pages/UserSignupPage.jsx';
import AddRoomPage from '@/pages/AddRoomPage.jsx';
import RoomDetailsPage from '@/pages/RoomDetailsPage.jsx';
import OwnerDashboardPage from '@/pages/OwnerDashboardPage.jsx';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import ProtectedRoute from '@/components/ProtectedRoute.jsx';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<UserHomePage />} />
            <Route path="room/:id" element={<RoomDetailsPage />} />
            
            {/* Auth Routes */}
            <Route path="owner/login" element={<OwnerLoginPage />} />
            <Route path="owner/signup" element={<OwnerSignupPage />} />
            <Route path="user/login" element={<UserLoginPage />} />
            <Route path="user/signup" element={<UserSignupPage />} />

            {/* Protected Owner Routes */}
            <Route 
              path="add-room" 
              element={
                <ProtectedRoute requiredUserType="owner">
                  <AddRoomPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="add-room/:id" 
              element={
                <ProtectedRoute requiredUserType="owner">
                  <AddRoomPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="owner-dashboard" 
              element={
                <ProtectedRoute requiredUserType="owner">
                  <OwnerDashboardPage />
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
