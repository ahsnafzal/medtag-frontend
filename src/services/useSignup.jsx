import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function useSignup() {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const Signup = async (payload) => {
    try {
      setLoading(true);

      // --- 1. DATA PREPARATION ---

      // Split name safely into first and last name
      const nameParts = (payload.name || "").trim().split(" ");
      const first_name = payload.first_name || nameParts[0] || "";
      const last_name = payload.last_name || nameParts.slice(1).join(" ") || "";

      // --- 2. BUILD FORMDATA SAFELY ---
      // We append directly to FormData to avoid sending "NaN" or "undefined" as text to Django
      const formData = new FormData();

      // Append all base fields
      formData.append("username", payload.email); // Force username = email
      formData.append("email", payload.email);
      formData.append("first_name", first_name);
      formData.append("last_name", last_name);
      formData.append("phone", payload.phone);
      formData.append("password", payload.password);
      formData.append("confirm_password", payload.confirm_password);
      formData.append("user_type", payload.user_type);
      formData.append("date_of_birth", payload.date_of_birth);
      formData.append("gender", payload.gender);

      // Append Patient Fields safely
      if (payload.user_type === "patient") {
        if (payload.blood_group) formData.append("blood_group", payload.blood_group);
        if (payload.height) formData.append("height", parseFloat(payload.height));
        if (payload.weight) formData.append("weight", parseFloat(payload.weight));
      }

      // Append Doctor Fields safely
      if (payload.user_type === "doctor") {
        if (payload.specialization) formData.append("specialization", payload.specialization);
        if (payload.hospital) formData.append("hospital", payload.hospital);
        if (payload.license_number) formData.append("license_number", payload.license_number);
        
        // Only append experience if it's a valid number, otherwise default to 0
        const exp = parseFloat(payload.experience_years);
        formData.append("experience_years", isNaN(exp) ? 0 : exp);

        // Append images for doctor
        if (payload.license_front_image) formData.append("license_front_image", payload.license_front_image);
        if (payload.license_back_image) formData.append("license_back_image", payload.license_back_image);
      }

      console.log("Sending Payload to Backend");

      // --- 3. API CALL ---

      const response = await axios.post(
        `${BASE_URL}/api/register/`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 15000,
        }
      );

      console.log("Signup Success:", response.data);
      setLoading(false);

      // Success Message
      await Swal.fire({
        icon: "success",
        title: "Check Your Email",
        html: `
            <div style="text-align: center;">
              <p>We have sent a 6-digit verification code to your email address.</p>
              <p style="font-size: 12px; color: #666; margin-top: 10px;">
                Please check your inbox (and spam folder).
              </p>
            </div>
          `,
        confirmButtonText: "Enter Code",
        confirmButtonColor: "#1D7D4B",
      });

      // Redirect to Verify Page with email state
      navigate("/verify-email", { state: { email: payload.email } });
      
    } catch (error) {
      setLoading(false);
      console.error("Signup Error Details:", error.response?.data || error);

      let errorMessage = "Registration failed. Please try again.";

      // --- 4. ERROR PARSING (Clean Text Only) ---
      if (error.response?.data) {
        const data = error.response.data;

        // Check specific fields one by one for a user-friendly message
        if (data.email) {
          errorMessage = Array.isArray(data.email) ? data.email[0] : data.email;
        } else if (data.username) {
          // Map "username exists" error to email for better UX
          errorMessage = "User with this email already exists.";
        } else if (data.phone) {
          errorMessage = Array.isArray(data.phone) ? data.phone[0] : data.phone;
        } else if (data.confirm_password) {
          errorMessage = Array.isArray(data.confirm_password) ? data.confirm_password[0] : data.confirm_password;
        } else if (data.experience_years) {
          // Handle "A valid number is required" errors
          errorMessage = `Experience: ${Array.isArray(data.experience_years) ? data.experience_years[0] : data.experience_years}`;
        } else if (data.license_number) {
          // ✅ Added explicit check for license number based on your previous error
          errorMessage = `License Number: ${Array.isArray(data.license_number) ? data.license_number[0] : data.license_number}`;
        } else if (data.non_field_errors) {
          errorMessage = Array.isArray(data.non_field_errors) ? data.non_field_errors[0] : data.non_field_errors;
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.detail) {
          errorMessage = data.detail;
        } else {
          // Fallback: Just grab the first error value found in the object
          const keys = Object.keys(data);
          if (keys.length > 0) {
            const firstKey = keys[0];
            const firstVal = data[firstKey];
            const errorText = Array.isArray(firstVal) ? firstVal[0] : firstVal;
            // Format the key to look nice (e.g. "license_number" -> "License number")
            const formattedKey = firstKey.charAt(0).toUpperCase() + firstKey.slice(1).replace('_', ' ');
            errorMessage = `${formattedKey}: ${errorText}`;
          }
        }
      } else if (error.message) {
        if (error.message.includes("Network Error")) {
          errorMessage = "Cannot connect to server. Please check your internet or backend URL.";
        } else if (error.code === 'ECONNABORTED') {
          errorMessage = "Request timed out. Please try again.";
        } else {
          errorMessage = error.message;
        }
      }

      // Clean up duplicate "already exists" messages if username/email overlap
      if (typeof errorMessage === 'string' && errorMessage.toLowerCase().includes("exists") && errorMessage.toLowerCase().includes("username")) {
        errorMessage = "User with this email already exists.";
      }

      // Show Simple Error Alert
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: errorMessage,
        confirmButtonText: "OK",
        confirmButtonColor: "#dc3545",
      });
    }
  };

  // Optional: Test Helper to verify backend connection
  const testConnection = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/health/`); 
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return { Signup, loading, testConnection };
}