import { useState } from "react";
import axios from "axios";
import useCurrentUser from "./useCurrentUser";
import { setAccessToken, setRefreshToken } from "../storage/storage";
import Swal from "sweetalert2";

function useLogin() {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const { getCurrentUser } = useCurrentUser();
  const [loading, setLoading] = useState(false);

  const Login = async (payload) => {
    setLoading(true);

    const loginData = {
      email: payload.email,
      password: payload.password,
      user_type: payload.user_type,
    };

    try {
      const response = await axios.post(`${BASE_URL}/api/login/`, loginData);
      
      // ✅ CRITICAL FIX: Your backend returns flattened data, not nested in 'user'
      const userData = response.data || {}; 

      // 1. Check for Account Mismatch
      const resolvedRole = userData.role || ((userData.is_superuser || userData.is_staff) ? "admin" : userData.user_type);
      if (payload.user_type && resolvedRole) {
        if (payload.user_type !== resolvedRole) {
          Swal.fire({
            icon: "warning",
            title: "Account Mismatch",
            text: `This account is registered as a ${resolvedRole}. Please switch login type.`,
            customClass: { confirmButton: "custom-warning-button" },
          });
          setLoading(false);
          return;
        }
      }

      // 2. Store Tokens
      setAccessToken(response.data.access);
      setRefreshToken(response.data.refresh);
      
      // Load user context
      await getCurrentUser(response.data.access);

      setLoading(false);

      // 3. Success Alert
      await Swal.fire({
        icon: "success",
        title: "Login Successful",
        text: `Welcome back, ${userData.first_name || 'User'}!`,
        timer: 1500,
        showConfirmButton: false,
      });

      // 4. FORCE REDIRECT (To fix dashboard loading state)
      if (resolvedRole === "admin") {
        window.location.href = "/admin-dashboard";
      } else if (payload.user_type === "doctor") {
        window.location.href = "/doctor/dashboard";
      } else {
        window.location.href = "/home";
      }

    } catch (error) {
      setLoading(false);
      console.error("Login Error:", error);

      let errorMessage = "Invalid credentials.";
      
      // Extract backend error message
      if (error.response?.data) {
          const data = error.response.data;
          if (data.error) errorMessage = data.error;
          else if (data.message) errorMessage = data.message;
          else if (data.detail) errorMessage = data.detail;
      }

      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: errorMessage,
        customClass: { confirmButton: "custom-red-button" },
      });
    }
  };

  return { Login, loading };
}

export default useLogin;