import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useCurrentUser from "./useCurrentUser";
import { setAccessToken, setRefreshToken } from "../storage/storage";
import Swal from "sweetalert2";

function useLogin() {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { getCurrentUser } = useCurrentUser();
  const [loading, setLoading] = useState(false);
  // const navigate = useNavigate(); // Not needed for hard reload

  const Login = async (payload) => {
    setLoading(true);

    const loginData = {
      email: payload.email,
      password: payload.password,
      user_type: payload.user_type,
    };

    try {
      const response = await axios.post(`${BASE_URL}/api/login/`, loginData);
      const userData = response.data.user || {};

      // 1. Check for Account Mismatch
      if (payload.user_type && userData.user_type) {
        if (payload.user_type !== userData.user_type) {
          Swal.fire({
            icon: "warning",
            title: "Account Mismatch",
            text: `This account is registered as a ${userData.user_type}. Please switch login type.`,
            customClass: { confirmButton: "custom-warning-button" },
          });
          setLoading(false);
          return;
        }
      }

      // 2. Store Tokens
      setAccessToken(response.data.access);
      setRefreshToken(response.data.refresh);

      // 3. Success Alert
      await Swal.fire({
        icon: "success",
        title: "Login Successful",
        text: `Welcome back, ${userData.first_name || 'User'}!`,
        timer: 1500,
        showConfirmButton: false,
      });

      // 4. FORCE REDIRECT (This fixes the stuck loading screen)
      // We use window.location.href instead of navigate() to refresh the app state completely.
      if (payload.user_type === "doctor") {
        window.location.href = "/doctor/dashboard";
      } else {
        window.location.href = "/home"; // Or "/" for landing
      }

    } catch (error) {
      setLoading(false);
      let errorMessage = error?.response?.data?.message || error?.response?.data?.error || "Invalid credentials.";
      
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