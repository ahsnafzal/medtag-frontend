import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

function useSignup() {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const Signup = async (payload) => {
    setLoading(true);

    // --- 1. DATA PREPARATION ---
    
    // Split name safely into first and last name
    const nameParts = (payload.name || "").trim().split(" ");
    const first_name = payload.first_name || nameParts[0] || "";
    const last_name = payload.last_name || nameParts.slice(1).join(" ") || "";

    // Base Data Object (Matches Django UserRegistrationSerializer EXACTLY)
    const signupData = {
      username: payload.email, // Force username = email as per backend logic
      email: payload.email,
      first_name: first_name,
      last_name: last_name,
      phone: payload.phone,
      password: payload.password,
      confirm_password: payload.confirm_password, // Required field for validation
      user_type: payload.user_type,
      date_of_birth: payload.date_of_birth,
      gender: payload.gender,
    };

    // --- 2. ROLE SPECIFIC DATA ---

    // Patient Fields
    if (payload.user_type === "patient") {
      signupData.blood_group = payload.blood_group;
      // Convert to numbers, handle empty strings/undefined safely
      signupData.height = payload.height ? parseFloat(payload.height) : null;
      signupData.weight = payload.weight ? parseFloat(payload.weight) : null;
    }

    // Doctor Fields
    if (payload.user_type === "doctor") {
      signupData.specialization = payload.specialization || "";
      signupData.hospital = payload.hospital || "";
      // Convert to float (Backend must be FloatField or IntegerField)
      // Default to 0 if empty to avoid validation errors
      signupData.experience_years = payload.experience_years ? parseFloat(payload.experience_years) : 0;
    }

    console.log("Sending Payload to Backend:", signupData);

    // --- 3. API CALL ---
    
    try {
      const response = await axios.post(
        `${BASE_URL}/api/register/`, 
        signupData,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000, // 15s Timeout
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
      console.error("Signup Error:", error);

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
        } else if (data.non_field_errors) {
             errorMessage = Array.isArray(data.non_field_errors) ? data.non_field_errors[0] : data.non_field_errors;
        } else if (data.message) {
             errorMessage = data.message;
        } else if (data.detail) {
             errorMessage = data.detail;
        } else {
             // Fallback: Just grab the first error value found in the object
             const keys = Object.keys(data);
             if(keys.length > 0) {
                 const firstKey = keys[0];
                 const firstVal = data[firstKey];
                 const errorText = Array.isArray(firstVal) ? firstVal[0] : firstVal;
                 errorMessage = `${firstKey.charAt(0).toUpperCase() + firstKey.slice(1)}: ${errorText}`;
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
      const response = await axios.get(`${BASE_URL}/api/health/`); // Ensure you have a health check endpoint or remove this
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return { Signup, loading, testConnection };
}

export default useSignup;