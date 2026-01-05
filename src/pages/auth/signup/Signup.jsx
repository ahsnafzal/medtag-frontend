import React, { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import useSignup from "../../../services/useSignup";
import { ButtonLoader1 } from "../../../components/shared/ButtonLoaders";
import { SocialLogin } from "./components/SocialLogin";
import { 
  PiEyeSlash, PiEyeLight, PiDrop, PiRuler, PiScales, 
  PiGenderIntersex, PiUser, PiEnvelopeSimple, PiPhone, PiCalendarBlank,
  PiStethoscope, PiBuildings, PiClock, PiIdentificationCard, PiPlus, PiMinus,
  PiImage
} from "react-icons/pi";
import { GiHeartBeats } from "react-icons/gi"; 

// --- VALIDATION SCHEMA ---
const getValidationSchema = (userType) => {
  const allowedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];

  const baseSchema = {
    name: Yup.string()
      .required("Name is required")
      .max(100, "Limit exceeded")
      // ✅ Only allow letters and spaces (No numbers/symbols)
      .matches(/^[a-zA-Z\s]+$/, "Name can only contain letters"), 
      
    // ✅ Validates ONLY the 10 digits entered by user (prefix handled in UI)
    phone: Yup.string()
      .required("Mobile number is required")
      .matches(/^\d{10}$/, "Phone number must be exactly 10 digits"),

    // ✅ EMAIL DOMAIN RESTRICTION
    email: Yup.string()
      .email("Invalid email")
      .required("Email is required")
      .test('is-valid-domain', 'Only Gmail, Yahoo, Hotmail, or Outlook emails are allowed', (value) => {
        if (!value) return false;
        const parts = value.split('@');
        if (parts.length !== 2) return false;
        const domain = parts[1].toLowerCase();
        return allowedDomains.includes(domain);
      }),

    date_of_birth: Yup.string().required("DOB is required"),
    gender: Yup.string().required("Gender is required"),
    password: Yup.string().required("Password is required").min(6, "Min 6 chars"),
    confirm_password: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Confirm password is required"),
  };

  if (userType === 'patient') {
    return Yup.object({
      ...baseSchema,
      blood_group: Yup.string().required("Blood Group is required"),
      height: Yup.number()
        .required("Height is required")
        .min(20, "Height limitation is 20cm - 300cm") 
        .max(300, "Height limitation is 20cm - 300cm")
        .typeError("Must be a number"),
      weight: Yup.number()
        .required("Weight is required")
        .min(0.5, "Weight limitation is 0.5kg - 600kg") 
        .max(600, "Weight limitation is 0.5kg - 600kg")
        .typeError("Must be a number"),
    });
  }
  
  if (userType === 'doctor') {
    return Yup.object({
      ...baseSchema,
      specialization: Yup.string().required("Specialization is required"),
      hospital: Yup.string().required("Hospital name is required"),
      experience_years: Yup.number()
        .required("Experience is required")
        .min(1.5, "Minimum 1.5 years experience required to join MedTag")
        .typeError("Must be a number"),
      
      // ✅ UPDATED REGEX: Accepts 1-10 digits, hyphen, 1-5 letters (e.g. 1001-AJK)
      license_number: Yup.string()
        .required("PMDC License Number is required")
        .matches(/^\d{1,10}-[A-Z]{1,5}$/, "Invalid Format. (e.g. 12345-P, 100-F, 1001-AJK)"),
    });
  }

  return Yup.object(baseSchema);
};

// --- INTRO ANIMATION ---
const MedicalIntro = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500); 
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
      <p className="text-gray-500 text-sm animate-pulse">Initializing Secure Portal...</p>
      <style>{`
        .ecg-line { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: drawECG 2s linear forwards infinite; }
        @keyframes drawECG { 0% { stroke-dashoffset: 1000; } 100% { stroke-dashoffset: 0; } }
        .animate-pulse-fast { animation: pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}</style>
    </div>
  );
};

function Signup() {
  const [showIntro, setShowIntro] = useState(true);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [userType, setUserType] = useState(null); 
  
  // ✅ State for Multiple Specializations
  const [specList, setSpecList] = useState([""]);
  
  // ✅ State for License Images
  const [licenseFront, setLicenseFront] = useState(null);
  const [licenseBack, setLicenseBack] = useState(null);

  const { Signup, loading } = useSignup();
  const navigate = useNavigate();

  // List of medical specializations
  const specializations = [
    "Cardiologist", "Dermatologist", "Endocrinologist", "Gastroenterologist",
    "General Physician", "Gynecologist", "Neurologist", "Oncologist",
    "Ophthalmologist", "Orthopedic", "Pediatrician", "Psychiatrist",
    "Pulmonologist", "Radiologist", "Surgeon", "Urologist"
  ];

  const formik = useFormik({
    initialValues: { 
      name: "", phone: "", email: "", date_of_birth: "", gender: "", 
      password: "", confirm_password: "", blood_group: "", height: "", weight: "",
      specialization: "", hospital: "", experience_years: "", license_number: ""
    },
    validationSchema: getValidationSchema(userType), 
    enableReinitialize: true,
    onSubmit: async (values) => {
      if (!userType) {
        alert("Please select user type first");
        return;
      }

      // Check images for doctor
      if (userType === 'doctor') {
          if (!licenseFront || !licenseBack) {
              alert("Please upload both front and back images of your PMDC License.");
              return;
          }
      }
      
      const nameParts = values.name.trim().split(" ");
      const first_name = nameParts[0] || "";
      const last_name = nameParts.slice(1).join(" ") || "";
      
      const fullPhone = `+92${values.phone}`;

      const payload = { 
        first_name: first_name,
        last_name: last_name,
        phone: fullPhone, 
        email: values.email, 
        password: values.password, 
        confirm_password: values.confirm_password,
        user_type: userType,
        date_of_birth: values.date_of_birth,
        gender: values.gender, 
      };

      if (userType === 'patient') {
        payload.blood_group = values.blood_group;
        payload.height = values.height;
        payload.weight = values.weight;
      } else if (userType === 'doctor') {
        payload.specialization = values.specialization;
        payload.hospital = values.hospital;
        payload.experience_years = values.experience_years;
        payload.license_number = values.license_number;
        
        // Add Images
        payload.license_front_image = licenseFront;
        payload.license_back_image = licenseBack;
      }

      Signup(payload);
    },
  });

  // ✅ Update Formik when specList changes
  useEffect(() => {
    // Filter empty values and join them
    const combinedSpecs = specList.filter(s => s !== "").join(", ");
    formik.setFieldValue("specialization", combinedSpecs);
  }, [specList]);

  // ✅ Helper to handle dynamic spec changes
  const handleSpecChange = (index, value) => {
    const newList = [...specList];
    newList[index] = value;
    setSpecList(newList);
  };

  const addSpecField = () => {
    setSpecList([...specList, ""]);
  };

  const removeSpecField = (index) => {
    const newList = [...specList];
    newList.splice(index, 1);
    setSpecList(newList);
  };

  // ✅ Handler for License Images
  const handleImageChange = (e, type) => {
      const file = e.target.files[0];
      if (file) {
          if (type === 'front') setLicenseFront(file);
          else setLicenseBack(file);
      }
  };

  const handlePhoneChange = (e) => {
    const rawValue = e.target.value;
    const numericValue = rawValue.replace(/[^0-9]/g, "");
    if (numericValue.length <= 10) {
        formik.setFieldValue("phone", numericValue);
    }
  };

  if (showIntro) return <MedicalIntro onComplete={() => setShowIntro(false)} />;

  // --- 1. USER TYPE SELECTION ---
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
              <h2 className="text-3xl md:text-4xl font-[900] text-[#1a330a] mb-3">Join MedTag</h2>
              <p className="text-gray-500 text-lg">Choose your account type to get started</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
              <button 
                className="group relative bg-white border-2 border-gray-100 rounded-3xl p-8 text-center hover:border-blue-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center"
                onClick={() => setUserType('doctor')}
              >
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-4xl">👨‍⚕️</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600">Doctor</h3>
                <p className="text-gray-500 text-sm">For healthcare providers managing records.</p>
              </button>
              
              <button 
                className="group relative bg-white border-2 border-gray-100 rounded-3xl p-8 text-center hover:border-green-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center"
                onClick={() => setUserType('patient')}
              >
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-4xl">🏥</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-green-600">Patient</h3>
                <p className="text-gray-500 text-sm">For individuals tracking health history.</p>
              </button>
            </div>
            
            <div className="mt-12 text-center space-y-4">
              <p className="text-gray-600">Already have an account? <Link to="/login" className="text-[#1D7D4B] font-bold hover:underline">Log in</Link></p>
              <button className="text-gray-400 hover:text-gray-600 text-sm transition-colors" onClick={() => navigate('/')}>← Back to home</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. SIGNUP FORM ---
  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4 py-8 animate-fade-in-up">
      <div className="bg-white rounded-[2rem] shadow-xl w-full max-w-lg p-8 md:p-12 relative overflow-hidden">
        
        <div className={`absolute top-0 left-0 w-full h-2 ${userType === 'doctor' ? 'bg-blue-500' : 'bg-[#1D7D4B]'}`}></div>

        <div className="mb-8">
            <button onClick={() => setUserType(null)} className="text-gray-400 hover:text-gray-600 mb-6 flex items-center gap-1 text-sm font-medium transition-colors">
              ← Change Account Type
            </button>
            <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${userType === 'doctor' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                   {userType === 'doctor' ? '👨‍⚕️' : '🏥'}
                </div>
                <span className={`text-sm font-bold uppercase tracking-wider ${userType === 'doctor' ? 'text-blue-600' : 'text-green-600'}`}>
                    {userType} Account
                </span>
            </div>
            <h2 className="text-3xl font-[900] text-gray-900">Create Account</h2>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          
          {/* Name */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 ml-1">Full Name *</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><PiUser size={18} /></div>
              <input type="text" name="name" placeholder="John Doe" {...formik.getFieldProps('name')} className={`w-full pl-9 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-${userType === 'doctor' ? 'blue' : 'green'}-500 outline-none transition-all font-medium text-gray-700`} />
            </div>
            {formik.touched.name && formik.errors.name && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">! {formik.errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 ml-1">Email Address *</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400"><PiEnvelopeSimple size={18} /></div>
              <input type="email" name="email" placeholder="john@example.com" {...formik.getFieldProps('email')} className={`w-full pl-9 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-${userType === 'doctor' ? 'blue' : 'green'}-500 outline-none transition-all font-medium text-gray-700`} />
            </div>
            {formik.touched.email && formik.errors.email && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">! {formik.errors.email}</p>}
          </div>

          {/* Phone & Gender */}
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Phone *</label>
                <div className="relative flex items-center">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 font-bold text-sm">+92</span>
                   </div>
                   <input 
                      type="text" 
                      name="phone" 
                      placeholder="3001234567" 
                      value={formik.values.phone}
                      onChange={handlePhoneChange} 
                      onBlur={formik.handleBlur}
                      maxLength="10" 
                      className={`w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-green-500 outline-none transition-all font-medium`} 
                   />
                </div>
                {formik.touched.phone && formik.errors.phone && <p className="text-red-500 text-xs mt-1 font-bold">{formik.errors.phone}</p>}
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Gender *</label>
                <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><PiGenderIntersex size={18} /></div>
                   <select name="gender" {...formik.getFieldProps('gender')} className="w-full pl-9 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-green-500 outline-none transition-all font-medium appearance-none bg-white">
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                   </select>
                </div>
                {formik.touched.gender && formik.errors.gender && <p className="text-red-500 text-xs font-bold">{formik.errors.gender}</p>}
            </div>
          </div>

          {/* Date of Birth */}
          <div>
             <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Date of Birth *</label>
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><PiCalendarBlank size={18} /></div>
               <input type="date" name="date_of_birth" max={new Date().toISOString().split("T")[0]} {...formik.getFieldProps('date_of_birth')} className="w-full pl-9 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-green-500 outline-none transition-all font-medium text-gray-600" />
             </div>
             {formik.touched.date_of_birth && formik.errors.date_of_birth && <p className="text-red-500 text-xs mt-1 font-bold">{formik.errors.date_of_birth}</p>}
          </div>

          {/* Patient Specific Fields */}
          {userType === 'patient' && (
            <div className="bg-green-50/50 p-4 rounded-xl border border-green-100 space-y-3">
                <h3 className="text-xs font-bold text-green-700 uppercase tracking-wider">Medical Info</h3>
                <div className="grid grid-cols-3 gap-3">
                   <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">Blood Group</label>
                      <select name="blood_group" {...formik.getFieldProps('blood_group')} className="w-full p-2 rounded-lg border border-gray-200 text-sm">
                         <option value="">Select</option>
                         {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                      </select>
                   </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">Height (cm)</label>
                      <input type="number" name="height" placeholder="175" {...formik.getFieldProps('height')} className="w-full p-2 rounded-lg border border-gray-200 text-sm" />
                   </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">Weight (kg)</label>
                      <input type="number" name="weight" placeholder="70" {...formik.getFieldProps('weight')} className="w-full p-2 rounded-lg border border-gray-200 text-sm" />
                   </div>
                </div>
                {(formik.errors.blood_group || formik.errors.height || formik.errors.weight) && (
                    <p className="text-red-500 text-xs font-bold">! Please fill all medical details</p>
                )}
                {/* Limitation Error Messages */}
                {formik.errors.height && formik.touched.height && (
                    <p className="text-red-500 text-[10px] font-bold mt-0">{formik.errors.height}</p>
                )}
                {formik.errors.weight && formik.touched.weight && (
                    <p className="text-red-500 text-[10px] font-bold mt-0">{formik.errors.weight}</p>
                )}
            </div>
          )}
          
          {/* ✅ DOCTOR SPECIFIC FIELDS (Updated for Multi-Select & Images) */}
          {userType === 'doctor' && (
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3">
                <h3 className="text-xs font-bold text-blue-700 uppercase tracking-wider">Professional Details</h3>
                
                {/* Specialization & Experience */}
                <div className="grid grid-cols-2 gap-3">
                   <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-[10px] font-bold text-gray-500">Specialization(s) *</label>
                        {/* ✅ "+" Button */}
                        <button type="button" onClick={addSpecField} className="text-[10px] text-blue-600 font-bold hover:underline flex items-center gap-1"><PiPlus /> Add</button>
                      </div>
                      
                      <div className="space-y-2">
                        {specList.map((spec, index) => (
                           <div key={index} className="relative flex items-center">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center text-blue-400"><PiStethoscope size={14} /></div>
                              <select 
                                value={spec}
                                onChange={(e) => handleSpecChange(index, e.target.value)}
                                className="w-full pl-7 p-2 rounded-lg border border-gray-200 text-sm appearance-none bg-white pr-8"
                              >
                                <option value="">Select</option>
                                {specializations.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                              {specList.length > 1 && (
                                <button type="button" onClick={() => removeSpecField(index)} className="absolute right-2 text-red-400 hover:text-red-600">
                                   <PiMinus size={12} />
                                </button>
                              )}
                           </div>
                        ))}
                      </div>
                   </div>

                   <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">Experience (Years) *</label>
                      <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-2 flex items-center text-blue-400"><PiClock size={14} /></div>
                         <input 
                           type="number" 
                           step="0.1" 
                           min="1.5"
                           name="experience_years" 
                           placeholder="1.5" 
                           {...formik.getFieldProps('experience_years')} 
                           className="w-full pl-7 p-2 rounded-lg border border-gray-200 text-sm" 
                         />
                      </div>
                   </div>
                </div>
                
                 {/* License Number Field */}
                <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">PMDC License Number *</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-2 flex items-center text-blue-400"><PiIdentificationCard size={14} /></div>
                        <input type="text" name="license_number" placeholder="12345-P" {...formik.getFieldProps('license_number')} className="w-full pl-7 p-2 rounded-lg border border-gray-200 text-sm" />
                    </div>
                    {formik.touched.license_number && formik.errors.license_number && <p className="text-red-500 text-[10px] mt-1 font-bold">{formik.errors.license_number}</p>}
                </div>

                {/* Hospital */}
                <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">Current Hospital *</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-2 flex items-center text-blue-400"><PiBuildings size={14} /></div>
                        <input type="text" name="hospital" placeholder="City Hospital" {...formik.getFieldProps('hospital')} className="w-full pl-7 p-2 rounded-lg border border-gray-200 text-sm" />
                    </div>
                </div>

                {/* ✅ License Image Upload */}
                <div className="grid grid-cols-2 gap-3">
                   <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">License Front *</label>
                      <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-3 text-center bg-white hover:border-blue-400 cursor-pointer">
                          <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, 'front')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                          <PiImage className="mx-auto text-gray-400 mb-1" size={20} />
                          <p className="text-[10px] text-gray-500 truncate">{licenseFront ? licenseFront.name : "Upload Front"}</p>
                      </div>
                   </div>
                   <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">License Back *</label>
                      <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-3 text-center bg-white hover:border-blue-400 cursor-pointer">
                          <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, 'back')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                          <PiImage className="mx-auto text-gray-400 mb-1" size={20} />
                          <p className="text-[10px] text-gray-500 truncate">{licenseBack ? licenseBack.name : "Upload Back"}</p>
                      </div>
                   </div>
                </div>

                {(formik.errors.specialization || formik.errors.experience_years || formik.errors.license_number) && (
                    <p className="text-red-500 text-xs font-bold">! Please fill all professional details</p>
                )}
                {formik.errors.experience_years && formik.touched.experience_years && (
                     <p className="text-red-500 text-[10px] font-bold mt-0">{formik.errors.experience_years}</p>
                )}
            </div>
          )}

          {/* Passwords */}
          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password *</label>
               <div className="relative">
                 <input type={passwordVisible ? "text" : "password"} name="password" placeholder="••••••" {...formik.getFieldProps('password')} className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-green-500 outline-none transition-all font-medium" />
                 <div className="absolute right-3 top-3.5 text-gray-400 cursor-pointer" onClick={() => setPasswordVisible(!passwordVisible)}>{passwordVisible ? <PiEyeSlash/> : <PiEyeLight/>}</div>
               </div>
               {formik.touched.password && formik.errors.password && <p className="text-red-500 text-xs mt-1 font-medium">! {formik.errors.password}</p>}
             </div>
             <div>
               <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Confirm *</label>
               <div className="relative">
                 <input type={confirmPasswordVisible ? "text" : "password"} name="confirm_password" placeholder="••••••" {...formik.getFieldProps('confirm_password')} className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:bg-white focus:border-green-500 outline-none transition-all font-medium" />
                 <div className="absolute right-3 top-3.5 text-gray-400 cursor-pointer" onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>{confirmPasswordVisible ? <PiEyeSlash/> : <PiEyeLight/>}</div>
               </div>
               {formik.touched.confirm_password && formik.errors.confirm_password && <p className="text-red-500 text-xs mt-1 font-medium">! {formik.errors.confirm_password}</p>}
             </div>
          </div>

          <button type="submit" disabled={loading} className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 mt-2 ${userType === 'doctor' ? 'bg-blue-600' : 'bg-[#1D7D4B]'}`}>
            {loading ? <ButtonLoader1 /> : 'Create Account'}
          </button>

          <div className="text-center mt-4">
            <p className="text-gray-600 text-sm">Already have an account? <Link to="/login" className="font-bold hover:underline text-green-600">Login</Link></p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;