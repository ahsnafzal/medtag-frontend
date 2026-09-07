import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { useFormik } from "formik";
import * as Yup from "yup";
import { ButtonLoader1 } from "../../../components/shared/ButtonLoaders";
import { PiLockKey, PiPassword, PiCheckCircle } from "react-icons/pi";

const validationSchema = Yup.object({
  otp: Yup.string().required("OTP is required").min(6, "Must be 6 digits"),
  password: Yup.string().required("New password is required").min(8, "Min 8 chars"),
  confirm_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),
});

function VerifyResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const email = location.state?.email; 
  
  // ✅ CRITICAL FIX: Added fallback URL so it never becomes 'undefined'
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";

  const formik = useFormik({
    initialValues: { otp: "", password: "", confirm_password: "" },
    validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        await axios.post(`${BASE_URL}/api/reset-password/`, {
          token: values.otp,
          password: values.password,
        });

        setLoading(false);

        await Swal.fire({
          icon: "success",
          title: "Password Reset!",
          text: "Your password has been changed successfully. Please login.",
          confirmButtonColor: "#1D7D4B",
        });

        navigate("/login");

      } catch (error) {
        setLoading(false);
        Swal.fire({
          icon: "error",
          title: "Reset Failed",
          text: error.response?.data?.message || "Invalid OTP or expired token.",
          confirmButtonColor: "#d33",
        });
      }
    },
  });

  if (!email) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
             <div className="text-center">
                <p className="text-gray-600 mb-4">Session expired or invalid access.</p>
                <Link to="/forgot-password" className="text-[#1D7D4B] font-bold hover:underline">Go Back</Link>
             </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4 animate-fade-in-up">
      <div className="bg-white rounded-[2rem] shadow-xl w-full max-w-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-[#1D7D4B]"></div>
        
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <PiCheckCircle className="text-4xl text-[#1D7D4B]" />
            </div>
            <h2 className="text-2xl font-[900] text-gray-900">Set New Password</h2>
            <p className="text-gray-500 text-sm mt-2">
              Enter the 6-digit code sent to <br/><span className="font-bold text-gray-800">{email}</span>
            </p>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">OTP Code</label>
              <input
                type="text"
                name="otp"
                maxLength="6"
                placeholder="123456"
                className="w-full text-center text-2xl tracking-widest py-3 rounded-xl border-2 border-gray-200 focus:border-[#1D7D4B] outline-none font-bold text-gray-700"
                value={formik.values.otp}
                onChange={formik.handleChange}
              />
              {formik.touched.otp && formik.errors.otp && <p className="text-red-500 text-xs mt-1 font-bold">{formik.errors.otp}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">New Password</label>
              <div className="relative">
                  <input
                    type="password"
                    name="password"
                    placeholder="New Password"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-[#1D7D4B] outline-none"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                  />
                  <div className="absolute right-3 top-3 text-gray-400 pointer-events-none"><PiLockKey size={20} /></div>
              </div>
               {formik.touched.password && formik.errors.password && <p className="text-red-500 text-xs mt-1 font-bold">{formik.errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Confirm Password</label>
              <div className="relative">
                  <input
                    type="password"
                    name="confirm_password"
                    placeholder="Confirm Password"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-[#1D7D4B] outline-none"
                    value={formik.values.confirm_password}
                    onChange={formik.handleChange}
                  />
                  <div className="absolute right-3 top-3 text-gray-400 pointer-events-none"><PiPassword size={20} /></div>
              </div>
               {formik.touched.confirm_password && formik.errors.confirm_password && <p className="text-red-500 text-xs mt-1 font-bold">{formik.errors.confirm_password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#1D7D4B] text-white rounded-xl font-bold text-lg shadow-lg hover:bg-[#155e38] transition-all mt-4 flex justify-center items-center"
            >
              {loading ? <ButtonLoader1 /> : "Reset Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default VerifyResetPassword;