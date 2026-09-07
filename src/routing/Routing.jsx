/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import useCurrentUser from "../services/useCurrentUser";
import { getAccessToken, removeAccessToken, removeRefreshToken } from "../storage/storage";

import { PageLoader } from "../components/shared/PageLoader";
import ScrollToTop from "./ScrollToTop";
import PrivateRoute from "./PrivateRoute";

// Auth pages
import Login from "../pages/auth/login/Signin";
import Signup from "../pages/auth/signup/Signup";
import ForgotPassword from "../pages/auth/forgot-password/ForgotPassword";
import ResetPassword from "../pages/auth/reset-password/ResetPassword";
import VerifyEmail from "../pages/auth/verifyemail/verifyemail"; 

// Other pages
import Home from "../pages/home/Home";
import ContactForm from "../pages/contact/Contact";
import Landing from "../pages/landing/Landing";
import ProfileOverview from "../pages/home/components/profile";
import PricingPlans from "../pages/home/pricing";
import About from "../pages/about/About";
import FAQ from "../pages/faq/FAQ";
import PrivacyPolicy from "../pages/privacy/PrivacyPolicy";
import TermsOfService from "../pages/terms/terms";

// Booking Page Import
import BookingPage from "../pages/booking/BookingPage";

// Doctor Pages
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import AdminDashboard from "../pages/Admin/AdminDashboard";

// ✅ NEW: Doctor Details (Public Profile) Import
import DoctorDetails from "../pages/patient/DoctorDetails";

const Routing = () => {
  const token = getAccessToken();
  const { getCurrentUser, currentUser } = useCurrentUser();
  
  // Loading state to wait for user data fetch
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      // If we have a token but no user data, fetch it
      if (token && !currentUser) {
        await getCurrentUser(token);
      }
      // Stop loading once fetch is done (success or fail)
      setIsInitializing(false);
    };

    initAuth();
  }, [token]);

  // 1. Show Loader while checking authentication status
  if (isInitializing) {
    return <PageLoader />;
  }

  // 2. Handle Invalid Token: If token exists but user fetch failed, logout
  if (token && !currentUser) {
    removeAccessToken();
    removeRefreshToken();
    if (window.location.pathname !== "/login") {
       window.location.href = "/login";
       return null;
    }
  }

  const role = currentUser?.role || ((currentUser?.is_superuser || currentUser?.is_staff) ? "admin" : currentUser?.user_type);

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* --- PUBLIC ROUTES --- */}
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<ContactForm />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/sign-up" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* --- PROTECTED ROUTES --- */}
        <Route element={<PrivateRoute />}>
          
          {/* Doctor Dashboard Route */}
          <Route 
            path="/doctor/dashboard" 
            element={
              // Check if user is actually a doctor
              currentUser?.user_type === 'doctor' ? (
                <DoctorDashboard />
              ) : (
                // If a Patient tries to access this, send them Home
                <Navigate to="/home" replace />
              )
            } 
          />

          <Route
            path="/admin-dashboard"
            element={
              role === "admin" ? (
                <AdminDashboard />
              ) : (
                <Navigate to="/home" replace />
              )
            }
          />
          
          {/* Patient / General Routes */}
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<ProfileOverview />} />
          <Route path="/plans" element={<PricingPlans />} />

          {/* Booking Route */}
          <Route path="/book-appointment/:id" element={<BookingPage />} />

          {/* ✅ NEW: Public Doctor Profile Route Added Here */}
          <Route path="/doctor/:id" element={<DoctorDetails />} />

        </Route>

        {/* Catch-all for 404s */}
        <Route path="*" element={<Landing />} />
      </Routes>
    </Router>
  );
};

export default Routing;