import React, { useState, useContext, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import GlobalContext from "../../../context/GlobalContext";
import { getAccessToken } from "../../../storage/storage";
import { PageLoader } from "../../../components/shared/PageLoader";
import Swal from "sweetalert2";
import {
  PiEnvelopeSimple,
  PiPhone,
  PiGenderIntersex,
  PiDrop,
  PiRuler,
  PiScales,
  PiPencilSimple,
  PiUser,
  PiX,
  PiCheck,
  PiCameraPlus,
  PiArrowLeft,
  PiStethoscope,
  PiBuildings,
  PiClock,
  PiMoney,
  PiToggleLeftFill,
  PiToggleRightFill
} from "react-icons/pi";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function ProfileOverview() {
  const { userInfo, getCurrentUser } = useContext(GlobalContext);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ✅ Image Upload State
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  // Extended Data (Patient or Doctor specific info)
  const [extendedData, setExtendedData] = useState(null);
  const [loading, setLoading] = useState(true);

  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const isDoctor = userInfo?.user_type === 'doctor';
  const backLink = isDoctor ? '/doctor/dashboard' : '/home';

  // ✅ Default Availability Structure (Prevents undefined errors)
  const defaultAvailability = {};
  DAYS_OF_WEEK.forEach(day => {
      defaultAvailability[day] = { start: "09:00", end: "17:00", active: false };
  });

  // Form State (Combined for both Patient & Doctor)
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    mobile_number: "",
    gender: "",
    // Patient Specific
    blood_group: "",
    height: "",
    weight: "",
    // Doctor Specific
    specialization: "",
    hospital: "",
    experience_years: "",
    consultation_fee: "",
    availability: defaultAvailability // ✅ Initially set to default
  });

  // ✅ Safely Toggle Availability
  const handleAvailabilityToggle = (day) => {
    setFormData(prev => {
      const currentDayData = prev.availability[day] || { start: "09:00", end: "17:00", active: false };
      return {
        ...prev,
        availability: {
          ...prev.availability,
          [day]: { ...currentDayData, active: !currentDayData.active }
        }
      };
    });
  };

  // ✅ Safely Change Time
  const handleTimeChange = (day, type, value) => {
    setFormData(prev => {
      const currentDayData = prev.availability[day] || { start: "09:00", end: "17:00", active: false };
      return {
        ...prev,
        availability: {
          ...prev.availability,
          [day]: { ...currentDayData, [type]: value }
        }
      };
    });
  };

  // Fetch Extended Profile Data
  useEffect(() => {
    const fetchExtendedProfile = async () => {
      const token = getAccessToken();
      if (!userInfo || !token) return;

      try {
        setLoading(true);
        // Basic User Info
        setFormData(prev => ({
          ...prev,
          first_name: userInfo.first_name || "",
          last_name: userInfo.last_name || "",
          mobile_number: userInfo.mobile_number || userInfo.phone || "",
          gender: userInfo.gender || "",
        }));

        // Fetch Specific Roles Data
        if (userInfo.user_type === 'patient') {
          const res = await axios.get(`${BASE_URL}/api/patient/profile/`, { headers: { Authorization: `Bearer ${token}` } });
          setExtendedData(res.data);
          setFormData(prev => ({
            ...prev,
            blood_group: res.data.blood_group || "",
            height: res.data.height || "",
            weight: res.data.weight || ""
          }));
        } else if (userInfo.user_type === 'doctor') {
          const res = await axios.get(`${BASE_URL}/api/doctors/`, { headers: { Authorization: `Bearer ${token}` } });
          const myDocProfile = res.data.find(d => d.user.id === userInfo.id || d.user.email === userInfo.email);
          
          if (myDocProfile) {
            setExtendedData(myDocProfile);
            const initialAvailability = {};
            DAYS_OF_WEEK.forEach(day => {
              // Backend se aaye huye JSON ko initialize kar rahe hain, ya default use karein
              initialAvailability[day] = myDocProfile.availability?.[day] || { start: "09:00", end: "17:00", active: false };
            });
            setFormData(prev => ({
              ...prev,
              specialization: myDocProfile.specialization || "",
              hospital: myDocProfile.hospital || "",
              experience_years: myDocProfile.experience_years || "",
              consultation_fee: myDocProfile.consultation_fee || "",
              availability: initialAvailability
            }));
          }
        }
      } catch (error) {
        console.error("Error fetching extended profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExtendedProfile();
  }, [userInfo, BASE_URL]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Handle Profile Data Update (Text Form)
  const handleSaveChanges = async () => {
    setIsSaving(true);
    const token = getAccessToken();

    try {
      await axios.patch(`${BASE_URL}/api/profile/update/`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Refresh global context & local data
      if (getCurrentUser) await getCurrentUser(token);

      // Update extended local state optimistically
      setExtendedData(prev => ({ ...prev, ...formData }));

      setIsSaving(false);
      setIsEditing(false);

      Swal.fire({
        icon: 'success',
        title: 'Profile Updated',
        text: 'Your changes have been saved successfully.',
        timer: 1500,
        showConfirmButton: false,
        confirmButtonColor: '#1D7D4B'
      });

    } catch (error) {
      setIsSaving(false);
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: error?.response?.data?.message || 'Something went wrong while updating your profile. Please try again.',
        confirmButtonColor: '#d33'
      });
    }
  };

  // ✅ Handle Facebook/Insta Style Avatar Click
  const handleAvatarClick = () => {
    if (!isUploadingImage && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // ✅ Handle Direct Image Upload (Saves to DB immediately)
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire("Too Large", "Please select an image smaller than 5MB.", "warning");
      return;
    }
    if (!file.type.startsWith("image/")) {
      Swal.fire("Invalid File", "Please select a valid image file (JPG, PNG).", "warning");
      return;
    }

    setIsUploadingImage(true);

    const imageFormData = new FormData();
    imageFormData.append('profile_pic', file);

    try {
      const token = getAccessToken();

      await axios.patch(`${BASE_URL}/api/profile/update/`, imageFormData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Refresh global user context to see changes instantly everywhere
      if (getCurrentUser) {
        await getCurrentUser(token);
      }

      Swal.fire({
        icon: "success",
        title: "Profile Photo Updated!",
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
      });

    } catch (error) {
      Swal.fire("Upload Failed", "Could not save your profile picture.", "error");
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Securely build Avatar URL
  const getAvatarUrl = () => {
    if (!userInfo?.profile_pic) return null;
    if (userInfo.profile_pic.startsWith('http')) return userInfo.profile_pic;
    return `${BASE_URL}${userInfo.profile_pic}`;
  };

  if (loading || !userInfo) return <PageLoader />;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto animate-fade-in-up">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <Link to={backLink} className="text-gray-500 hover:text-[#1D7D4B] font-bold flex items-center gap-2 transition-colors">
            <PiArrowLeft size={20} /> Back to Dashboard
          </Link>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden relative">

          {/* Cover Banner */}
          <div className={`h-40 md:h-56 relative ${isDoctor ? 'bg-gradient-to-r from-blue-600 to-indigo-500' : 'bg-gradient-to-r from-[#1D7D4B] to-emerald-400'}`}>
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          </div>

          <div className="px-6 md:px-12 pb-8 relative flex flex-col md:flex-row items-center md:items-end -mt-20 md:-mt-24 gap-6">

            {/* ✅ Interactive Avatar Section */}
            <div
              className="relative group cursor-pointer z-10"
              onClick={handleAvatarClick}
            >
              <div className="w-36 h-36 md:w-44 md:h-44 rounded-full border-4 border-white shadow-2xl bg-white overflow-hidden relative">

                {isUploadingImage ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1D7D4B] mb-2"></div>
                    <span className="text-xs font-bold">Saving...</span>
                  </div>
                ) : getAvatarUrl() ? (
                  <img src={getAvatarUrl()} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center text-6xl font-bold text-gray-300">
                    {userInfo.first_name?.charAt(0)}
                  </div>
                )}

                {/* Hover Overlay (Instagram style) */}
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <PiCameraPlus size={32} className="mb-1" />
                  <span className="text-xs font-bold">Change Photo</span>
                </div>
              </div>

              {/* Small Camera Badge */}
              <div className={`absolute bottom-2 right-2 w-10 h-10 text-white rounded-full flex items-center justify-center border-2 border-white shadow-lg transition-colors ${isDoctor ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-900 hover:bg-[#1D7D4B]'}`}>
                <PiCameraPlus size={20} />
              </div>

              {/* Hidden Input File */}
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, image/webp"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
            </div>

            {/* Name & Basic Info */}
            <div className="text-center md:text-left mb-2 md:mb-6 flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                {isDoctor ? "Dr. " : ""}{userInfo.first_name} {userInfo.last_name}
              </h1>
              <p className="text-gray-500 font-medium">{userInfo.email}</p>
              <span className={`inline-block mt-2 px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${isDoctor ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                {isDoctor ? 'Doctor Account' : 'Patient Account'}
              </span>
            </div>

            {/* Edit Button */}
            <div className="mb-2 md:mb-6">
              <button
                onClick={() => setIsEditing(true)}
                className={`flex items-center gap-2 font-bold px-5 py-2.5 rounded-full transition-colors border ${isDoctor ? 'text-blue-600 bg-blue-50 border-blue-200 hover:bg-blue-100' : 'text-[#1D7D4B] bg-green-50 border-green-200 hover:bg-green-100'}`}
              >
                <PiPencilSimple /> Edit Profile
              </button>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Detailed Information Grid */}
          <div className="p-6 md:p-10 bg-gray-50/50">
            <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-2">Personal Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <InfoCard icon={<PiEnvelopeSimple />} label="Email Address" value={userInfo.email} />
              <InfoCard icon={<PiPhone />} label="Phone Number" value={userInfo.mobile_number || userInfo.phone || "Not Provided"} />
              <InfoCard icon={<PiGenderIntersex />} label="Gender" value={userInfo.gender || "Not Provided"} />
            </div>

            <h2 className="text-xl font-bold text-gray-800 mb-6 border-b border-gray-200 pb-2">
              {isDoctor ? "Professional Details" : "Medical Details"}
            </h2>

            {isDoctor ? (
              // Doctor Fields
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InfoCard icon={<PiStethoscope />} label="Specialization" value={extendedData?.specialization || "General Physician"} color="blue" />
                <InfoCard icon={<PiBuildings />} label="Hospital" value={extendedData?.hospital || "Not Provided"} color="blue" />
                <InfoCard icon={<PiClock />} label="Experience" value={`${extendedData?.experience_years || 0} Years`} color="blue" />
                <InfoCard icon={<PiMoney />} label="Consultation Fee" value={`$${extendedData?.consultation_fee || 0}`} color="blue" />
              </div>
            ) : (
              // Patient Fields
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-red-50 p-4 rounded-2xl flex items-center gap-4 border border-red-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-red-500 shadow-sm"><PiDrop size={24} /></div>
                  <div>
                    <p className="text-xs text-red-400 font-bold uppercase">Blood Group</p>
                    <p className="text-2xl font-[900] text-red-600">{extendedData?.blood_group || "N/A"}</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-1 text-blue-500"><PiRuler size={20} /> <span className="text-xs font-bold uppercase">Height</span></div>
                  <p className="text-lg font-[900] text-blue-700">{extendedData?.height || "--"} cm</p>
                </div>

                <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-1 text-orange-500"><PiScales size={20} /> <span className="text-xs font-bold uppercase">Weight</span></div>
                  <p className="text-lg font-[900] text-orange-700">{extendedData?.weight || "--"} kg</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- EDIT MODAL --- */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="text-lg font-bold text-gray-800">Edit Profile</h3>
              <button onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-gray-600">
                <PiX size={20} />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 space-y-4 overflow-y-auto">
              
              {/* General Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">First Name</label>
                  <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Last Name</label>
                  <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Phone Number</label>
                  <input type="text" name="mobile_number" value={formData.mobile_number} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none bg-white">
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Conditional Fields */}
              {isDoctor ? (
                <div className="pt-2 border-t border-gray-100 space-y-4">
                  <h4 className="text-xs font-bold text-blue-600 uppercase">Professional Details</h4>
                  
                  {/* ✅ Specialization is now Disabled / Locked */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">
                      Specialization <span className="text-[10px] text-red-400 normal-case ml-1">(Cannot be changed)</span>
                    </label>
                    <input 
                      type="text" 
                      name="specialization" 
                      value={formData.specialization} 
                      disabled
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed outline-none" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Hospital</label>
                    <input type="text" name="hospital" value={formData.hospital} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 outline-none" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Experience (Years)</label>
                      <input type="number" name="experience_years" value={formData.experience_years} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Fee ($)</label>
                      <input type="number" name="consultation_fee" value={formData.consultation_fee} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-blue-500 outline-none" />
                    </div>
                  </div>

                  {/* ✅ WEEKLY AVAILABILITY LOOP */}
                  <div className="pt-4 border-t border-gray-100">
                    <h4 className="text-xs font-bold text-blue-600 uppercase mb-3">Weekly Availability</h4>
                    <div className="space-y-3">
                      {DAYS_OF_WEEK.map(day => (
                        <div key={day} className="flex justify-between items-center border-b border-gray-50 pb-2">
                          <span className="font-bold text-sm text-gray-700">{day}</span>
                          <button type="button" onClick={() => handleAvailabilityToggle(day)}>
                            {formData.availability[day]?.active ? <PiToggleRightFill color="green" size={24} /> : <PiToggleLeftFill color="gray" size={24} />}
                          </button>
                          {formData.availability[day]?.active && (
                            <div className="flex gap-2">
                              <input 
                                type="time" 
                                value={formData.availability[day].start} 
                                onChange={(e) => handleTimeChange(day, 'start', e.target.value)} 
                                className="border border-gray-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500" 
                              />
                              <span className="text-gray-400">-</span>
                              <input 
                                type="time" 
                                value={formData.availability[day].end} 
                                onChange={(e) => handleTimeChange(day, 'end', e.target.value)} 
                                className="border border-gray-300 rounded px-2 py-1 text-xs outline-none focus:border-blue-500" 
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4 pt-2 border-t border-gray-100">
                  <h4 className="col-span-3 text-xs font-bold text-green-600 uppercase">Medical Details</h4>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Blood Group</label>
                    <select name="blood_group" value={formData.blood_group} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none bg-white">
                      <option value="">Select</option>
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Height (cm)</label>
                    <input type="number" name="height" value={formData.height} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Weight (kg)</label>
                    <input type="number" name="weight" value={formData.weight} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] outline-none" />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer (Buttons) */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-lg text-gray-600 font-bold hover:bg-gray-200 transition-colors"
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveChanges}
                className={`px-6 py-2 rounded-lg text-white font-bold shadow-lg transition-all flex items-center gap-2 disabled:opacity-50 ${isDoctor ? 'bg-blue-600 hover:bg-blue-700' : 'bg-[#1D7D4B] hover:bg-[#155e38]'}`}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : <><PiCheck /> Save Changes</>}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Helper for Info Items
const InfoCard = ({ icon, label, value, color = "green" }) => {
  const bgClass = color === "blue" ? "bg-blue-50 text-blue-600 group-hover:bg-blue-600" : "bg-green-50 text-[#1D7D4B] group-hover:bg-[#1D7D4B]";

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow group">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 transition-colors group-hover:text-white ${bgClass}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{label}</p>
        <p className="text-gray-800 font-medium">{value}</p>
      </div>
    </div>
  );
};

export default ProfileOverview;