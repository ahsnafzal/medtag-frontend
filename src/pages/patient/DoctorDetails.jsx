import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { getAccessToken } from "../../storage/storage";
import { PageLoader } from "../../components/shared/PageLoader";
import { PiArrowLeft, PiStethoscope, PiBuildings, PiClock, PiMoney } from "react-icons/pi";

function DoctorDetails() {
  const { id } = useParams(); // Get ID from URL
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      const token = getAccessToken();
      try {
        // ✅ Call the Detail Endpoint
        const response = await axios.get(`${BASE_URL}/api/doctors/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDoctor(response.data);
      } catch (error) {
        console.error("Error fetching details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctorDetails();
  }, [id, BASE_URL]);

  if (loading) return <PageLoader />;
  if (!doctor) return <div className="min-h-screen flex items-center justify-center">Doctor not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Link to="/home" className="flex items-center gap-2 text-gray-500 hover:text-[#1D7D4B] mb-6 font-bold">
           <PiArrowLeft /> Back to Dashboard
        </Link>

        <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden">
          <div className="h-32 bg-[#1D7D4B]"></div>
          <div className="px-8 pb-8">
            <div className="relative flex justify-between items-end -mt-12 mb-6">
               <img 
                 src={doctor.user.profile_pic ? `${BASE_URL}${doctor.user.profile_pic}` : "https://via.placeholder.com/150"} 
                 alt="Profile" 
                 className="w-32 h-32 rounded-full border-4 border-white bg-white object-cover shadow-md"
               />
               <button className="bg-[#1D7D4B] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#155e38] shadow-lg transition-all">
                 Book Appointment
               </button>
            </div>

            <h1 className="text-3xl font-[900] text-gray-900">Dr. {doctor.user.first_name} {doctor.user.last_name}</h1>
            <p className="text-lg text-[#1D7D4B] font-medium mb-6">{doctor.specialization || "General Physician"}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <InfoCard icon={<PiBuildings />} label="Hospital" value={doctor.hospital} />
               <InfoCard icon={<PiClock />} label="Experience" value={`${doctor.experience_years} Years`} />
               <InfoCard icon={<PiMoney />} label="Consultation Fee" value={`$${doctor.consultation_fee}`} />
               <InfoCard icon={<PiStethoscope />} label="License Number" value={doctor.license_number} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const InfoCard = ({ icon, label, value }) => (
  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-4">
     <div className="text-2xl text-gray-400">{icon}</div>
     <div>
        <p className="text-xs font-bold text-gray-400 uppercase">{label}</p>
        <p className="text-gray-900 font-bold text-lg">{value || "N/A"}</p>
     </div>
  </div>
);

export default DoctorDetails;