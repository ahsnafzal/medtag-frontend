import React, { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import useLogin from "../../../services/useLogin";
import { ButtonLoader1 } from "../../../components/shared/ButtonLoaders";
import { SocialLogin } from "./components/SocialLogin";
import { PiEyeSlash, PiEyeLight } from "react-icons/pi";
import { GiHeartBeats } from "react-icons/gi"; 

// --- VALIDATION SCHEMA ---
const validationSchema = Yup.object({
  email: Yup.string().required("Email is required").max(100, "Limit exceeded"),
  password: Yup.string()
    .required("Password is required")
    .max(100, "Limit exceeded"),
});

// --- INTRO ANIMATION COMPONENT ---
const MedicalIntro = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500); // 2.5s duration
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center overflow-hidden">
      <div className="relative w-full max-w-lg h-32 flex items-center justify-center">
        <div className="absolute z-10 p-4 bg-white rounded-full">
            <GiHeartBeats className="text-6xl text-[#1D7D4B] animate-pulse-fast" />
        </div>
        <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
          <path 
            d="M0,50 L200,50 L210,20 L220,80 L230,20 L240,80 L250,50 L500,50" 
            fill="none" 
            stroke="#1D7D4B" 
            strokeWidth="3" 
            className="ecg-line"
          />
        </svg>
      </div>
      <h2 className="text-[#1D7D4B] font-bold text-2xl mt-4 animate-fade-in-up">MedTag</h2>
      <p className="text-gray-500 text-sm animate-pulse">Accessing Secure Portal...</p>
      <style>{`
        .ecg-line { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: drawECG 2s linear forwards infinite; }
        @keyframes drawECG { 0% { stroke-dashoffset: 1000; } 100% { stroke-dashoffset: 0; } }
        .animate-pulse-fast { animation: pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
    </div>
  );
};

function Signin() {
  const [showIntro, setShowIntro] = useState(true);
  const [password, setPassword] = useState(false);
  const [userType, setUserType] = useState(null); 
  const { Login, loading } = useLogin();

  const initialValues = { email: "", password: "" };

  const { values, errors, handleChange, handleSubmit, touched } = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      if (!userType) {
        alert("Please select login type first");
        return;
      }
      Login({
        email: values.email,
        password: values.password,
        user_type: userType 
      });
    },
  });

  // 1. Intro Animation
  if (showIntro) return <MedicalIntro onComplete={() => setShowIntro(false)} />;

  // 2. Account Type Selection
  if (!userType) {
    return (
      <div className="min-h-screen w-full bg-white flex flex-col animate-fade-in">
        <div className="w-full px-6 py-6 flex justify-between items-center absolute top-0 left-0">
          <Link to="/" className="flex items-center gap-2 group">
            <img src="/assets/logo/logo.svg" alt="Logo" className="w-8 h-8 group-hover:rotate-12 transition-transform" />
            <h1 className="text-[#1D7D4B] text-2xl font-extrabold tracking-tight">MedTag</h1>
          </Link>
          <Link to="/contact" className="text-[#1D7D4B] font-semibold hover:underline">Help</Link>
        </div>
        
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="w-full max-w-4xl flex flex-col items-center">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-[900] text-[#1a330a] mb-3">Welcome Back</h2>
              <p className="text-gray-500 text-lg">Select your account type to login</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
              {/* Doctor Option */}
              <button 
                className="group relative bg-white border-2 border-gray-100 rounded-3xl p-8 text-center hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center"
                onClick={() => setUserType('doctor')}
              >
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-4xl">👨‍⚕️</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600">Doctor Login</h3>
                <p className="text-gray-500 text-sm">Access dashboard & patient records.</p>
              </button>
              
              {/* Patient Option */}
              <button 
                className="group relative bg-white border-2 border-gray-100 rounded-3xl p-8 text-center hover:border-green-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center"
                onClick={() => setUserType('patient')}
              >
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-4xl">🏥</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-green-600">Patient Login</h3>
                <p className="text-gray-500 text-sm">Access your medical history.</p>
              </button>

              {/* Admin Option */}
              <button
                className="group relative bg-white border-2 border-gray-100 rounded-3xl p-8 text-center hover:border-purple-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center"
                onClick={() => setUserType('admin')}
              >
                <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-4xl">🛡️</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-purple-600">Admin Login</h3>
                <p className="text-gray-500 text-sm">Manage users and platform controls.</p>
              </button>
            </div>
            
            <div className="mt-12 text-center space-y-4">
              <p className="text-gray-600">Don't have an account? <Link to="/sign-up" className="text-[#1D7D4B] font-bold hover:underline">Sign up</Link></p>
              <button className="text-gray-400 hover:text-gray-600 text-sm transition-colors" onClick={() => window.history.back()}>← Go back</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Login Form
  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4 py-8 animate-fade-in-up">
      <div className="bg-white rounded-[2rem] shadow-xl w-full max-w-lg p-8 md:p-12 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-2 ${
          userType === 'doctor' ? 'bg-blue-500' : userType === 'admin' ? 'bg-purple-600' : 'bg-[#1D7D4B]'
        }`}></div>

        <div className="mb-8">
            <button onClick={() => setUserType(null)} className="text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1 text-sm font-medium transition-colors">
              ← Change Account Type
            </button>
            <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${
                  userType === 'doctor' ? 'bg-blue-100 text-blue-600' : userType === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'
                }`}>
                   {userType === 'doctor' ? '👨‍⚕️' : userType === 'admin' ? '🛡️' : '🏥'}
                </div>
                <span className={`text-sm font-bold uppercase tracking-wider ${userType === 'doctor' ? 'text-blue-600' : userType === 'admin' ? 'text-purple-600' : 'text-green-600'}`}>
                    {userType} Login
                </span>
            </div>
            <h2 className="text-3xl font-[900] text-gray-900">Welcome Back</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 ml-1">Email Address</label>
              <input type="text" placeholder="Enter email" name="email" value={values.email} onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-${userType === 'doctor' ? 'blue' : 'green'}-500 outline-none transition-all font-medium text-gray-700`}
              />
              {errors.email && touched.email && <p className="text-red-500 text-xs mt-1 ml-1 font-medium flex items-center gap-1">! {errors.email}</p>}
            </div>
            
            <div>
               <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 ml-1">Password</label>
              <div className="relative">
                <input placeholder="Enter your password" name="password" value={values.password} onChange={handleChange} type={password ? "text" : "password"}
                  className={`w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-${userType === 'doctor' ? 'blue' : 'green'}-500 outline-none transition-all font-medium text-gray-700`}
                />
                <div className="absolute top-1/2 -translate-y-1/2 right-4 text-gray-400 hover:text-gray-600 cursor-pointer" onClick={() => setPassword(!password)}>
                  {password ? <PiEyeSlash size={20} /> : <PiEyeLight size={20} />}
                </div>
              </div>
              {errors.password && touched.password && <p className="text-red-500 text-xs mt-1 ml-1 font-medium flex items-center gap-1">! {errors.password}</p>}
            </div>
            
            <div className="flex justify-end">
              <Link to="/forgot-password" className={`text-sm font-bold hover:underline ${userType === 'doctor' ? 'text-blue-600' : userType === 'admin' ? 'text-purple-600' : 'text-[#1D7D4B]'}`}>Forgot Password?</Link>
            </div>
          
          <button 
            className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 mt-2
              ${userType === 'doctor' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' : userType === 'admin' ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-200' : 'bg-[#1D7D4B] hover:bg-[#155e38] shadow-green-200'}`}
            type="submit" disabled={loading}
          >
            {loading ? <ButtonLoader1 /> : `Login as ${userType}`}
          </button>
        </form>
        
        <div className="mt-8 text-center">
            <p className="text-sm text-gray-500 mb-4">Or sign in with</p>
            <SocialLogin />
            <p className="text-gray-600 text-sm mt-6">Don't have an account? <Link to="/sign-up" className={`font-bold hover:underline ${userType === 'doctor' ? 'text-blue-600' : userType === 'admin' ? 'text-purple-600' : 'text-[#1D7D4B]'}`}>Sign up</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Signin;