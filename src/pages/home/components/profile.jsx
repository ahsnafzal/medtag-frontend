import React, { useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios"; // Import axios for API calls
import usePatientData from "../../../services/usePatientData";
import GlobalContext from "../../../context/GlobalContext"; // To refresh user data
import { getAccessToken } from "../../../storage/storage"; // To get auth token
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
  PiCheck
} from "react-icons/pi";

function ProfileOverview() {
  const { patientProfile, loading } = usePatientData();
  const { getCurrentUser } = useContext(GlobalContext); // Used to refresh data after update
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    mobile_number: "",
    gender: "",
    blood_group: "",
    height: "",
    weight: ""
  });

  // Initialize form data when profile loads
  useEffect(() => {
    if (patientProfile) {
      setFormData({
        first_name: patientProfile.first_name || "",
        last_name: patientProfile.last_name || "",
        mobile_number: patientProfile.mobile_number || patientProfile.phone || "",
        gender: patientProfile.gender || "",
        blood_group: patientProfile.blood_group || "",
        height: patientProfile.height || "",
        weight: patientProfile.weight || ""
      });
    }
  }, [patientProfile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Profile Update
  const handleSaveChanges = async () => {
    setIsSaving(true);
    const BASE_URL = process.env.REACT_APP_BASE_URL;
    const token = getAccessToken();

    try {
      // Send PATCH request to backend
      await axios.patch(`${BASE_URL}/api/profile/update/`, formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Refresh global user context
      if (getCurrentUser) {
        getCurrentUser(token);
      }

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
      console.error("Update failed", error);
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: 'Something went wrong while updating your profile. Please try again.',
        confirmButtonColor: '#d33'
      });
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <Link to="/home" className="text-gray-500 hover:text-[#1D7D4B] font-bold flex items-center gap-2 transition-colors">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-[900] text-gray-900">My Profile</h1>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden relative">
          {/* Cover Gradient */}
          <div className="h-32 bg-gradient-to-r from-[#1D7D4B] to-[#2ecc71]"></div>
          
          <div className="px-8 pb-8 relative">
            {/* Avatar */}
            <div className="absolute -top-16 left-8 p-1.5 bg-white rounded-full shadow-md">
              <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center text-6xl text-gray-400 border-4 border-white overflow-hidden">
                {patientProfile?.profile_pic ? (
                    <img src={patientProfile.profile_pic} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <PiUser />
                )}
              </div>
            </div>

            {/* Edit Button */}
            <button 
              onClick={() => setIsEditing(true)}
              className="absolute top-4 right-8 flex items-center gap-2 text-[#1D7D4B] font-bold bg-green-50 px-4 py-2 rounded-full hover:bg-green-100 transition-colors border border-green-200"
            >
              <PiPencilSimple /> Edit Profile
            </button>

            {/* Name & Basic Info */}
            <div className="mt-20">
              <h2 className="text-3xl font-[900] text-gray-900 capitalize leading-tight">
                {patientProfile?.first_name} {patientProfile?.last_name}
              </h2>
              {/* Removed "Patient" text from here */}
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Personal Information */}
              <div className="space-y-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                  Personal Information
                </h3>
                
                <InfoItem icon={<PiEnvelopeSimple />} label="Email" value={patientProfile?.email} />
                <InfoItem icon={<PiPhone />} label="Phone" value={patientProfile?.mobile_number || patientProfile?.phone} />
                <InfoItem icon={<PiGenderIntersex />} label="Gender" value={patientProfile?.gender || "Not Specified"} />
                {/* Removed Age Item */}
              </div>

              {/* Medical Information */}
              <div className="space-y-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                  Medical Details
                </h3>
                
                {/* Blood Group Card */}
                <div className="bg-red-50 p-4 rounded-2xl flex items-center gap-4 border border-red-100 shadow-sm">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-red-500 shadow-sm">
                    <PiDrop size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-red-400 font-bold uppercase">Blood Group</p>
                    <p className="text-2xl font-[900] text-red-600">{patientProfile?.blood_group || "N/A"}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1 text-blue-500">
                        <PiRuler size={20} /> <span className="text-xs font-bold uppercase">Height</span>
                    </div>
                    <p className="text-lg font-[900] text-blue-700">{patientProfile?.height || "--"} cm</p>
                  </div>
                  
                  <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-1 text-orange-500">
                        <PiScales size={20} /> <span className="text-xs font-bold uppercase">Weight</span>
                    </div>
                    <p className="text-lg font-[900] text-orange-700">{patientProfile?.weight || "--"} kg</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>

      {/* --- EDIT MODAL --- */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">Edit Profile</h3>
              <button onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-gray-600">
                <PiX size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">First Name</label>
                  <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Last Name</label>
                  <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Phone Number</label>
                <input type="text" name="mobile_number" value={formData.mobile_number} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none bg-white">
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Blood Group</label>
                  <select name="blood_group" value={formData.blood_group} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none bg-white">
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Height (cm)</label>
                  <input type="number" name="height" value={formData.height} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Weight (kg)</label>
                  <input type="number" name="weight" value={formData.weight} onChange={handleChange} className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] outline-none" />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button 
                onClick={() => setIsEditing(false)} 
                className="px-4 py-2 rounded-lg text-gray-600 font-bold hover:bg-gray-200 transition-colors"
                disabled={isSaving}
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveChanges} 
                className="px-6 py-2 rounded-lg bg-[#1D7D4B] text-white font-bold shadow-lg hover:bg-[#155e38] transition-all flex items-center gap-2 disabled:opacity-50"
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
const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 group p-2 hover:bg-gray-50 rounded-xl transition-colors">
    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 group-hover:bg-[#1D7D4B] group-hover:text-white transition-all duration-300 shadow-sm">
      <span className="text-xl">{icon}</span>
    </div>
    <div>
      <p className="text-xs text-gray-400 font-medium uppercase">{label}</p>
      <p className="text-gray-800 font-bold">{value || "N/A"}</p>
    </div>
  </div>
);

export default ProfileOverview;