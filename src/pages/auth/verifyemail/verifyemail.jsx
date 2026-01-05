import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { ButtonLoader1 } from "../../../components/shared/ButtonLoaders";
import { PiCheckCircle, PiWarningCircle } from "react-icons/pi";

function VerifyEmail() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get email passed from Signup page
  const email = location.state?.email; 
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // Redirect if no email found (someone accessed page directly)
  if (!email) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="text-4xl text-yellow-500 mb-4 flex justify-center"><PiWarningCircle /></div>
                <h2 className="text-xl font-bold text-gray-700 mb-4">No Email Found</h2>
                <p className="text-gray-500 mb-6">Please sign up to get a verification code.</p>
                <Link to="/sign-up" className="text-white bg-[#1D7D4B] px-6 py-2 rounded-lg font-bold hover:bg-[#155e38] transition-colors">Go to Signup</Link>
            </div>
        </div>
      );
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ✅ Send Email + OTP to Backend
      await axios.post(`${BASE_URL}/api/verify-email/`, {
        email: email,
        otp: otp
      });

      setLoading(false);

      // Success Alert
      await Swal.fire({
        icon: 'success',
        title: 'Account Verified!',
        text: 'Your account is now active. You can login now.',
        confirmButtonColor: '#1D7D4B',
        confirmButtonText: 'Go to Login'
      });
      
      navigate('/login');

    } catch (error) {
      setLoading(false);
      const errorMsg = error.response?.data?.error || "Invalid verification code. Please try again.";
      
      Swal.fire({
        icon: 'error',
        title: 'Verification Failed',
        text: errorMsg,
        confirmButtonColor: '#d33'
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4 animate-fade-in-up">
      
      {/* Top Navigation */}
      <div className="absolute top-0 left-0 w-full px-6 py-6 flex justify-between items-center z-10">
        <Link to="/" className="flex items-center gap-2 group">
          <img src="/assets/logo/logo.svg" alt="Logo" className="w-8 h-8 group-hover:rotate-12 transition-transform" />
          <h1 className="text-[#1D7D4B] text-2xl font-extrabold tracking-tight">MedTag</h1>
        </Link>
        <Link to="/contact" className="text-[#1D7D4B] font-semibold hover:underline">
          Help
        </Link>
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl w-full max-w-md relative overflow-hidden mt-16 sm:mt-0">
        
        {/* Top Decorative Bar */}
        <div className="absolute top-0 left-0 w-full h-2 bg-[#1D7D4B]"></div>

        <div className="p-8 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <PiCheckCircle className="text-4xl text-[#1D7D4B]" />
            </div>

            <h2 className="text-3xl font-[900] text-gray-900 mb-2">Verify Your Email</h2>
            
            <p className="text-gray-500 mb-8 text-sm">
              We've sent a 6-digit code to <br/>
              <span className="font-bold text-gray-800 text-base">{email}</span>
            </p>

            <form onSubmit={handleVerify} className="w-full">
              <div className="mb-6">
                <input
                  type="text"
                  maxLength="6"
                  placeholder="------"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} // Only allow numbers
                  className="w-full text-center text-3xl tracking-[0.5em] py-4 rounded-xl border-2 border-gray-200 focus:border-[#1D7D4B] outline-none font-bold text-gray-700 placeholder:tracking-widest transition-all focus:shadow-lg focus:shadow-green-100"
                />
                <p className="text-xs text-gray-400 mt-2">Enter the 6-digit code from your email</p>
              </div>
              
              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-4 bg-[#1D7D4B] text-white rounded-xl font-bold text-lg shadow-lg hover:bg-[#155e38] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
              >
                {loading ? <ButtonLoader1 /> : "Verify Code"}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                    Didn't receive the code?{' '}
                    <button className="text-[#1D7D4B] font-bold hover:underline ml-1">Resend</button>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;