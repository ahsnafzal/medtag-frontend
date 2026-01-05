import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

function useForgotPassword() {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const ForgotPassword = async (payload) => {
    setLoading(true);
    try {
      await axios.post(`${BASE_URL}/api/forgot-password/`, {
        email: payload.email
      });

      setLoading(false);

      await Swal.fire({
        icon: "success",
        title: "OTP Sent!",
        text: "We have sent a 6-digit OTP code to your email.",
        confirmButtonText: "Enter OTP",
        confirmButtonColor: "#1D7D4B",
      });

      // ✅ Redirect to the updated Reset page, passing the email
      navigate("/reset-password", { state: { email: payload.email } });

    } catch (error) {
      setLoading(false);
      // ... error handling ...
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Failed to send OTP"
      });
    }
  };

  return { ForgotPassword, loading };
}

export default useForgotPassword;