import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import useForgotPassword from "../../../services/useForgotPassword";
import { ButtonLoader1 } from "../../../components/shared/ButtonLoaders";
import { PiEnvelopeSimple, PiArrowLeft } from "react-icons/pi";

const validationSchema = Yup.object({
  email: Yup.string().required("Email is required").max(100, "Limit exceeded"),
});

function ForgotPassword() {
  const { ForgotPassword, loading } = useForgotPassword();

  const { values, errors, handleChange, handleSubmit, touched } = useFormik({
    initialValues: { email: "" },
    validationSchema,
    onSubmit: async (values) => {
      ForgotPassword({ email: values.email });
    },
  });

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4 py-8 animate-fade-in-up">
      <div className="absolute top-0 left-0 w-full px-6 py-6 flex justify-between items-center z-10">
        <Link to="/" className="flex items-center gap-2 group">
          <img src="/assets/logo/logo.svg" alt="Logo" className="w-8 h-8 group-hover:rotate-12 transition-transform" />
          <h1 className="text-[#1D7D4B] text-2xl font-extrabold tracking-tight">MedTag</h1>
        </Link>
        <Link to="/contact" className="text-[#1D7D4B] font-semibold hover:underline">Contact</Link>
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl w-full max-w-lg relative overflow-hidden mt-10 sm:mt-0">
        <div className="absolute top-0 left-0 w-full h-2 bg-[#1D7D4B]"></div>

        <div className="p-8 md:p-12">
          <div className="mb-8 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
               <span className="text-3xl">🔑</span>
            </div>
            <h2 className="text-3xl font-[900] text-gray-900 mb-3">Forgot Password</h2>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
              Enter your email address. We will send you a <b>6-digit OTP code</b> to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 ml-1">Email Address</label>
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Enter your email"
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-green-500 outline-none transition-all font-medium text-gray-700"
                />
                <div className="absolute top-1/2 -translate-y-1/2 left-4 text-gray-400 group-focus-within:text-green-500 transition-colors">
                    <PiEnvelopeSimple size={22} />
                </div>
              </div>
              {errors.email && touched.email && <p className="text-red-500 text-xs mt-1 ml-1 font-medium flex items-center gap-1">! {errors.email}</p>}
            </div>

            <button 
              className="w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg bg-[#1D7D4B] hover:bg-[#155e38] shadow-green-200 hover:-translate-y-1 transition-all duration-300 flex justify-center items-center"
              type="submit" 
              disabled={loading}
            >
              {loading ? <ButtonLoader1 /> : 'Get OTP Code'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link to="/login" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#1D7D4B] font-semibold transition-colors">
              <PiArrowLeft className="text-lg" /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;