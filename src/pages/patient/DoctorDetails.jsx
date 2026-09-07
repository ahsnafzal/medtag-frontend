import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getAccessToken } from "../../storage/storage";
import { PageLoader } from "../../components/shared/PageLoader";
import Swal from "sweetalert2";
import { 
  PiArrowLeft, PiStethoscope, PiBuildings, PiClock, 
  PiMoney, PiX, PiCheckCircle, PiStarFill, PiSealCheckFill,
  PiUsers, PiMapPin, PiGraduationCap, PiCalendarCheck 
} from "react-icons/pi";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Helper function to convert Date object to YYYY-MM-DD reliably
const formatDateString = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function DoctorDetails() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false); 

  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";

  // ✅ SMART UI STATES
  const [availableDaysArr, setAvailableDaysArr] = useState([]);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingSymptoms, setBookingSymptoms] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [fetchingSlots, setFetchingSlots] = useState(false); // ✅ Added loading state for slots
  
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);

  useEffect(() => {
    const fetchDetails = async () => {
      const token = getAccessToken();
      try {
        const response = await axios.get(`${BASE_URL}/api/doctors/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDoctor(response.data);

        try {
            const reviewRes = await axios.get(`${BASE_URL}/api/reviews/?doctor_id=${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            const fetchedReviews = reviewRes.data;
            setReviews(fetchedReviews);
            
            if(fetchedReviews.length > 0) {
               const totalStars = fetchedReviews.reduce((sum, rev) => sum + rev.rating, 0);
               setAvgRating((totalStars / fetchedReviews.length).toFixed(1));
            }
        } catch (revError) {
            console.log("Could not fetch reviews or API not yet created", revError);
        }

      } catch (error) {
        console.error("Error fetching doctor details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, BASE_URL]);

  // ✅ GENERATE UPCOMING 10 AVAILABLE DAYS
  useEffect(() => {
    if (doctor?.availability) {
      const days = [];
      let curr = new Date(); // Start from today
      
      // Look ahead up to 30 days to find exactly 10 active working days
      for (let i = 0; i < 30; i++) {
        const d = new Date(curr);
        d.setDate(curr.getDate() + i);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
        
        // Only push to list if doctor is available on this day
        if (doctor.availability[dayName]?.active) {
          days.push(d);
        }
        if (days.length >= 10) break; // Limit to 10 valid days
      }
      
      setAvailableDaysArr(days);
      
      // Auto-select the very first available day
      if (days.length > 0) {
         setBookingDate(formatDateString(days[0]));
      }
    }
  }, [doctor]);

  // ✅ GENERATE TIME SLOTS & FILTER OUT BOOKED ONES (FIXED)
  useEffect(() => {
    const generateAndFilterSlots = async () => {
      // isModalOpen check ensures it fetches fresh data when modal opens
      if (isModalOpen && bookingDate && doctor?.availability) {
        setFetchingSlots(true);
        setBookingTime(""); // Reset selected time
        
        let bookedSlots = [];
        try {
          const token = getAccessToken();
          // Adding a timestamp ?t=... ensures the browser doesn't cache the old response
          const res = await axios.get(`${BASE_URL}/api/appointments/booked-slots/?doctor_id=${id}&date=${bookingDate}&t=${new Date().getTime()}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          bookedSlots = res.data.booked_slots || [];
        } catch (error) {
          console.error("Failed to fetch booked slots", error);
        }

        // Find the weekday of the selected string "YYYY-MM-DD"
        const [y, m, d] = bookingDate.split('-');
        const dateObj = new Date(y, m - 1, d);
        const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
        
        const daySchedule = doctor.availability[dayName];

        if (daySchedule && daySchedule.active) {
          const slots = [];
          let [startHour, startMin] = daySchedule.start.split(':').map(Number);
          let [endHour, endMin] = daySchedule.end.split(':').map(Number);

          let currentTime = new Date();
          currentTime.setHours(startHour, startMin, 0, 0);

          let endTime = new Date();
          endTime.setHours(endHour, endMin, 0, 0);

          const isToday = formatDateString(new Date()) === bookingDate;
          const now = new Date();

          // Generate 30 min slots
          while (currentTime < endTime) {
            const timeStr = currentTime.toTimeString().slice(0, 5);
            
            // ✅ Only push if it's NOT in the past AND NOT in the bookedSlots array
            if ((!isToday || currentTime > now) && !bookedSlots.includes(timeStr)) {
               slots.push(timeStr);
            }
            currentTime.setMinutes(currentTime.getMinutes() + 30);
          }
          setAvailableSlots(slots);
        } else {
          setAvailableSlots([]);
        }
        setFetchingSlots(false);
      } else {
        setAvailableSlots([]);
      }
    };

    generateAndFilterSlots();
  }, [bookingDate, doctor, id, BASE_URL, isModalOpen]); // ✅ Dependencies updated

  const handleBookAppointment = async () => {
    if (!bookingDate || !bookingTime) {
      Swal.fire({ icon: 'warning', text: 'Please select an available date and time slot.' });
      return;
    }

    const dateTime = `${bookingDate}T${bookingTime}`;
    const token = getAccessToken();

    try {
      await axios.post(`${BASE_URL}/api/appointments/book/`, {
        doctor_id: id, 
        date_time: dateTime,
        symptoms: bookingSymptoms
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsModalOpen(false); 
      
      Swal.fire({
        icon: 'success',
        title: 'Request Sent Successfully!',
        text: `Your appointment request has been sent to Dr. ${doctor.user.first_name}. You will be notified to make the payment once the doctor approves it.`,
        confirmButtonColor: '#1D7D4B'
      }).then(() => {
        navigate('/home'); 
      });

    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Booking Failed',
        text: error.response?.data?.error || "Something went wrong."
      });
    }
  };

  const getAvatarUrl = () => {
      if (!doctor?.user?.profile_pic) return "https://via.placeholder.com/150";
      if (doctor.user.profile_pic.startsWith('http')) return doctor.user.profile_pic;
      return `${BASE_URL}${doctor.user.profile_pic}`;
  };

  if (loading) return <PageLoader />;
  if (!doctor) return <div className="min-h-screen flex items-center justify-center text-gray-500">Doctor profile not found</div>;

  const safeAvailability = doctor.availability || {};

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      
      {/* Top Navigation Bar */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
              <Link to="/home" className="flex items-center gap-2 text-gray-600 hover:text-[#1D7D4B] transition-colors font-medium">
                  <PiArrowLeft size={20} /> Back to Search
              </Link>
              <span className="font-bold text-gray-800 hidden sm:block">Doctor Profile</span>
          </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-8 animate-fade-in-up">
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden relative mb-8">
          
          {/* Cover Photo */}
          <div className="h-48 md:h-64 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 relative">
              <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          </div>

          <div className="px-6 md:px-12 pb-10 relative flex flex-col md:flex-row items-center md:items-end -mt-20 md:-mt-24 gap-6">
             
             {/* Profile Avatar */}
             <div className="relative z-10">
               <div className="w-40 h-40 md:w-48 md:h-48 rounded-full border-4 border-white shadow-2xl bg-white overflow-hidden relative">
                 <img 
                   src={getAvatarUrl()} 
                   alt={`Dr. ${doctor.user.first_name}`} 
                   className="w-full h-full object-cover"
                 />
               </div>
             </div>

             {/* Doctor Identity */}
             <div className="text-center md:text-left mb-2 md:mb-6 flex-1">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                   <h1 className="text-3xl font-bold text-gray-900">Dr. {doctor.user.first_name} {doctor.user.last_name}</h1>
                   <PiSealCheckFill className="text-blue-500 text-2xl" title="Verified Medical Professional" />
                </div>
                <p className="text-lg text-blue-600 font-bold">{doctor.specialization || "General Physician"}</p>
                <div className="flex items-center justify-center md:justify-start gap-2 mt-2 text-sm text-gray-500 font-medium">
                   <PiMapPin /> {doctor.hospital || "Medical Center"}
                </div>
             </div>

             {/* CTA Button */}
             <div className="mb-2 md:mb-6 w-full md:w-auto">
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="w-full md:w-auto bg-[#1D7D4B] text-white px-8 py-3.5 rounded-full font-bold hover:bg-[#155e38] shadow-lg shadow-green-900/20 transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  <PiCheckCircle size={20} /> Request Appointment
                </button>
             </div>
          </div>

          <hr className="border-gray-100" />

          {/* Stats Bar */}
          <div className="grid grid-cols-3 divide-x divide-gray-100 bg-gray-50 border-b border-gray-100">
             <div className="p-6 flex flex-col items-center justify-center text-center hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-1 text-gray-800 font-bold text-xl mb-1">
                   <PiClock className="text-blue-500" /> {doctor.experience_years}+
                </div>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-bold">Years Exp.</p>
             </div>
             
             <div className="p-6 flex flex-col items-center justify-center text-center hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-1 text-gray-800 font-bold text-xl mb-1">
                   <PiStarFill className="text-yellow-500" /> {avgRating > 0 ? avgRating : "N/A"}
                </div>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-bold">Rating</p>
             </div>
             
             <div className="p-6 flex flex-col items-center justify-center text-center hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-1 text-gray-800 font-bold text-xl mb-1">
                   <PiUsers className="text-green-500" /> {reviews.length}
                </div>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-bold">Reviews</p>
             </div>
          </div>

          <div className="p-6 md:p-12 bg-white">
             {/* Biography */}
             <div className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                   <PiStethoscope className="text-[#1D7D4B]" /> About Dr. {doctor.user.first_name}
                </h2>
                <p className="text-gray-600 leading-relaxed">
                   Dr. {doctor.user.first_name} {doctor.user.last_name} is a highly skilled and experienced {doctor.specialization || "physician"} currently practicing at {doctor.hospital}. With over {doctor.experience_years} years of dedicated experience in the medical field, they are committed to providing the highest standard of patient care.
                </p>
             </div>

             {/* Professional Details & Schedule Grid */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                 <div>
                     <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                        <PiGraduationCap className="text-[#1D7D4B]" /> Professional Information
                     </h2>
                     <div className="space-y-4">
                        <InfoCard icon={<PiBuildings />} label="Practicing Hospital" value={doctor.hospital} color="blue" />
                        <InfoCard icon={<PiMoney />} label="Consultation Fee" value={`$${doctor.consultation_fee || 0} per visit`} color="green" />
                        <InfoCard icon={<PiStethoscope />} label="PMDC License Number" value={doctor.license_number || "Not Provided"} color="purple" />
                        <InfoCard icon={<PiClock />} label="Experience" value={`${doctor.experience_years} Years`} color="orange" />
                     </div>
                 </div>

                 <div>
                     <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
                        <PiCalendarCheck className="text-[#1D7D4B]" /> Weekly Schedule
                     </h2>
                     <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-sm">
                         <div className="space-y-1">
                             {DAYS_OF_WEEK.map(day => {
                                const slot = safeAvailability[day] || { active: false };
                                return (
                                  <div key={day} className="flex justify-between items-center text-sm py-3 border-b border-gray-200 last:border-0 transition-colors">
                                      <span className="font-bold text-gray-700">{day}</span>
                                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${slot.active ? "bg-green-100 text-green-700 border border-green-200" : "bg-gray-200 text-gray-500"}`}>
                                          {slot.active ? `${slot.start} - ${slot.end}` : "Unavailable"}
                                      </span>
                                  </div>
                                );
                             })}
                         </div>
                     </div>
                 </div>
             </div>
          </div>

          {/* REVIEWS AND FEEDBACK SECTION */}
          <div className="p-6 md:p-12 bg-gray-50 border-t border-gray-100">
             <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <PiStarFill className="text-yellow-500" /> Patient Reviews & Feedback
             </h2>
             
             {reviews.length > 0 ? (
                <div className="space-y-4">
                   {reviews.map((review, index) => (
                      <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                         <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg">
                                  {review.patient_name ? review.patient_name.charAt(0) : "P"}
                               </div>
                               <div>
                                  <p className="font-bold text-gray-900">{review.patient_name || "Anonymous Patient"}</p>
                                  <p className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</p>
                               </div>
                            </div>
                            <div className="flex gap-0.5">
                               {[1,2,3,4,5].map(star => (
                                 <PiStarFill key={star} className={star <= review.rating ? "text-yellow-400" : "text-gray-200"} />
                               ))}
                            </div>
                         </div>
                         <p className="text-gray-700 text-sm leading-relaxed bg-gray-50 p-4 rounded-xl italic">
                           "{review.comment || "No written feedback provided."}"
                         </p>
                      </div>
                   ))}
                </div>
             ) : (
                <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
                   <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-300">
                      <PiStarFill size={32} />
                   </div>
                   <p className="text-gray-500 font-medium">No reviews yet.</p>
                   <p className="text-xs text-gray-400 mt-1">Be the first to rate this doctor after your consultation!</p>
                </div>
             )}
          </div>

        </div>
      </div>

      {/* --- 1. NEW SMART BOOKING MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="text-lg font-bold text-gray-800">Book Appointment</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 bg-white rounded-full p-1 shadow-sm transition-colors">
                <PiX size={20} />
              </button>
            </div>
            
            {/* Modal Body (Scrollable) */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Doctor Quick Info */}
              <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100 mb-2">
                 <img src={getAvatarUrl()} alt="Doc" className="w-14 h-14 rounded-full object-cover shadow-sm border-2 border-white"/>
                 <div>
                    <p className="text-base font-bold text-gray-900">Dr. {doctor.user.first_name}</p>
                    <p className="text-sm text-blue-700 font-bold mt-0.5 flex items-center gap-1">
                      <PiMoney /> Fee: ${doctor.consultation_fee || 0}
                    </p>
                 </div>
              </div>

              {/* ✅ SMART DAYS ROW */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                  Available Days
                </label>
                
                {availableDaysArr.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
                    {availableDaysArr.map((dateObj, idx) => {
                      const dateStr = formatDateString(dateObj);
                      const isSelected = bookingDate === dateStr;
                      
                      // Format to show "Wed, Apr 29"
                      const displayStr = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); 
                      
                      return (
                        <button
                          key={idx}
                          onClick={() => setBookingDate(dateStr)}
                          className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all shadow-sm ${
                            isSelected 
                              ? 'bg-[#1D7D4B] text-white border-2 border-[#1D7D4B]' 
                              : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1D7D4B] hover:text-[#1D7D4B]'
                          }`}
                        >
                          {displayStr}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-center text-sm text-red-600 font-medium">
                    This doctor has no available days configured.
                  </div>
                )}
              </div>

              {/* ✅ SMART TIME SLOTS GRID */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider flex justify-between items-center">
                  <span>Select Time Slot</span>
                  {fetchingSlots && <span className="text-blue-500 text-[10px] animate-pulse">Checking availability...</span>}
                </label>
                
                {!bookingDate ? (
                  <div className="p-4 bg-gray-50 border border-dashed border-gray-200 rounded-xl text-center text-sm text-gray-500 font-medium">
                    Please select a date above.
                  </div>
                ) : fetchingSlots ? (
                  <div className="p-8 flex justify-center items-center">
                     <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#1D7D4B]"></div>
                  </div>
                ) : availableSlots.length > 0 ? (
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                    {availableSlots.map(time => (
                      <button
                        key={time}
                        onClick={() => setBookingTime(time)}
                        className={`py-2 px-6 text-sm font-bold rounded-xl transition-all shadow-sm ${
                          bookingTime === time 
                            ? 'bg-[#1D7D4B] text-white border-2 border-[#1D7D4B]' 
                            : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1D7D4B] hover:text-[#1D7D4B]'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl text-center text-sm text-orange-700 font-medium flex flex-col items-center">
                    <PiClock size={24} className="mb-1 opacity-50" />
                    No slots left for today. Please select the next available day.
                  </div>
                )}
              </div>

              {/* Symptoms Input */}
              <div>
                 <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                   Symptoms (Optional)
                 </label>
                 <textarea 
                   placeholder="Briefly describe your problem..."
                   value={bookingSymptoms}
                   className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] resize-none h-24 text-sm text-gray-700"
                   onChange={(e) => setBookingSymptoms(e.target.value)}
                 ></textarea>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="px-5 py-2.5 rounded-xl text-gray-500 font-bold hover:bg-gray-200 hover:text-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleBookAppointment} 
                disabled={!bookingDate || !bookingTime || fetchingSlots}
                className="px-6 py-2.5 rounded-xl bg-[#1D7D4B] text-white font-bold shadow-lg hover:bg-[#155e38] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <PiCheckCircle size={18} /> Confirm Request
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

const InfoCard = ({ icon, label, value, color }) => {
  const colorMap = {
      blue: 'bg-blue-50 text-blue-600',
      green: 'bg-green-50 text-[#1D7D4B]',
      purple: 'bg-purple-50 text-purple-600',
      orange: 'bg-orange-50 text-orange-600'
  };
  return (
    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4 hover:shadow-md transition-shadow group">
       <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0 transition-colors ${colorMap[color]}`}>
          {icon}
       </div>
       <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-gray-900 font-bold text-base leading-tight">{value || "N/A"}</p>
       </div>
    </div>
  );
}

export default DoctorDetails;