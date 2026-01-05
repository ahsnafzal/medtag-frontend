import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { getAccessToken } from "../../storage/storage";
import { PageLoader } from "../../components/shared/PageLoader";
import { 
  PiCalendarCheck, 
  PiClock, 
  PiUser, 
  PiCheckCircle,
  PiArrowLeft
} from "react-icons/pi";

const BookingPage = () => {
  const { id } = useParams(); // Doctor ID
  const navigate = useNavigate();
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    date: "",
    time: "",
    reason: ""
  });

  // Fetch Doctor Details to display on the card
  useEffect(() => {
    const fetchDoctor = async () => {
      const token = getAccessToken();
      try {
        const response = await axios.get(`${BASE_URL}/api/doctors/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDoctor(response.data);
      } catch (error) {
        console.error("Error fetching doctor:", error);
        Swal.fire("Error", "Doctor not found", "error");
        navigate("/home");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id, BASE_URL, navigate]);

  const handleChange = (e) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // --- MOCK BOOKING LOGIC (Since no backend model yet) ---
    Swal.fire({
      icon: "success",
      title: "Appointment Request Sent!",
      html: `
        <p>Your request with <b>Dr. ${doctor.user.first_name}</b> has been sent.</p>
        <p>Date: ${bookingData.date} at ${bookingData.time}</p>
      `,
      confirmButtonColor: "#1D7D4B",
      confirmButtonText: "Back to Dashboard"
    }).then(() => {
      navigate("/home");
    });
  };

  if (loading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-[2rem] shadow-xl overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Side: Doctor Summary */}
        <div className="w-full md:w-1/3 bg-[#1D7D4B] p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/medical-icons.png')]"></div>
          
          <div className="relative z-10">
            <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-white/80 hover:text-white transition-colors">
               <PiArrowLeft /> Back
            </button>
            
            <h2 className="text-2xl font-[900] mb-1">Book Appointment</h2>
            <p className="text-green-100 text-sm">Complete the form below</p>
          </div>

          <div className="relative z-10 mt-8 text-center">
            <div className="w-24 h-24 mx-auto bg-white rounded-full p-1 shadow-lg mb-4">
               <img 
                 src={doctor?.user?.profile_pic ? `${BASE_URL}${doctor.user.profile_pic}` : "https://via.placeholder.com/150"} 
                 alt="Doctor" 
                 className="w-full h-full rounded-full object-cover"
               />
            </div>
            <h3 className="text-xl font-bold">Dr. {doctor?.user?.first_name} {doctor?.user?.last_name}</h3>
            <p className="text-green-100 text-sm bg-white/20 inline-block px-3 py-1 rounded-full mt-2">
              {doctor?.specialization || "Specialist"}
            </p>
            <p className="mt-4 text-sm opacity-90">{doctor?.hospital}</p>
            <p className="font-bold text-lg mt-2">${doctor?.consultation_fee} / Visit</p>
          </div>
        </div>

        {/* Right Side: Booking Form */}
        <div className="w-full md:w-2/3 p-8 md:p-12">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date Input */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Select Date</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <PiCalendarCheck size={20} />
                  </div>
                  <input 
                    type="date" 
                    name="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={bookingData.date} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-[#1D7D4B] focus:bg-white outline-none transition-all font-medium text-gray-700"
                  />
                </div>
              </div>

              {/* Time Input */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Select Time</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <PiClock size={20} />
                  </div>
                  <input 
                    type="time" 
                    name="time"
                    required
                    value={bookingData.time} 
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-[#1D7D4B] focus:bg-white outline-none transition-all font-medium text-gray-700"
                  />
                </div>
              </div>
            </div>

            {/* Reason Input */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2 ml-1">Reason for Visit</label>
              <textarea 
                name="reason"
                required
                rows="4"
                placeholder="Briefly describe your symptoms or reason for consultation..."
                value={bookingData.reason}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-gray-100 focus:border-[#1D7D4B] focus:bg-white outline-none transition-all font-medium text-gray-700 resize-none"
              ></textarea>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              className="w-full py-4 bg-[#1D7D4B] text-white rounded-xl font-bold text-lg shadow-lg shadow-green-200 hover:bg-[#155e38] hover:-translate-y-1 transition-all duration-300 flex justify-center items-center gap-2"
            >
              <PiCheckCircle size={24} /> Confirm Booking
            </button>

          </form>
        </div>

      </div>
    </div>
  );
};

export default BookingPage;