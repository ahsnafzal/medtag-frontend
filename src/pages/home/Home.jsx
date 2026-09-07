import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import GlobalContext from "../../context/GlobalContext";
import usePatientData from "../../services/usePatientData";
import { MdOutlineCloudUpload, MdClose } from "react-icons/md";
import {
  FaRegQuestionCircle, FaFilePdf, FaFileImage, FaFileWord, FaFileExcel,
  FaFileAlt, FaDownload, FaTrash,
} from "react-icons/fa";
import {
  PiStethoscope, PiMapPin, PiWallet, PiChatCircleText, PiVideoCamera,
  PiPhoneCall, PiPaperPlaneRight, PiCalendarCheck, PiPhoneDisconnect, PiQrCode,
  PiClock, PiStarFill, PiStar, PiChatCircleDots, PiMagicWand, PiRobot,
  PiPaperclip, PiFile, PiImage, PiHourglassHigh, PiBell, PiXCircle, PiX, PiMoney, PiCheckCircle, PiFileText
} from "react-icons/pi";
import { useFormik } from "formik";
import * as Yup from "yup";
import { ButtonLoader1 } from "../../components/shared/ButtonLoaders";
import Dropdown from "./components/dropdown";
import Swal from "sweetalert2";
import { getAccessToken } from "../../storage/storage";

// âœ… IMPORT JITSI FOR REAL VIDEO CALLS
import { JitsiMeeting } from '@jitsi/react-sdk';
// âœ… IMPORT SECURE PAYMENT MODAL
import { PaymentModal } from "../../components/PaymentModal";

// Helper function to convert Date object to YYYY-MM-DD reliably
const formatDateString = (dateObj) => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// ==========================================
// LIVE COUNTDOWN COMPONENT
// ==========================================
function LiveCountdown({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!targetDate) return "Invalid Date";
      
      // Safely ensure targetDate is a string to prevent TypeErrors
      const dateString = String(targetDate).replace(' ', 'T');
      const target = new Date(dateString);
      const now = new Date();
      const difference = target.getTime() - now.getTime();
      
      if (isNaN(difference)) return "Parsing Error";
      
      // If appointment passed more than 1 hour ago
      if (difference < -3600000) {
        return "Appointment Passed";
      }
      
      // If appointment is currently happening (within the last hour)
      if (difference <= 0 && difference >= -3600000) {
        return "Consultation Time!";
      }
      
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      let timeParts = [];
      if (days > 0) timeParts.push(`${days}d`);
      if (hours > 0 || days > 0) timeParts.push(`${hours}h`);
      timeParts.push(`${minutes}m`);
      timeParts.push(`${seconds}s`);
      
      return timeParts.join(" ");
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="mt-4 mb-2 bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center justify-between shadow-sm">
       <div className="flex items-center gap-2">
         <div className={`w-2 h-2 rounded-full ${
           timeLeft === "Consultation Time!" ? "bg-red-500 animate-pulse" : 
           timeLeft === "Appointment Passed" ? "bg-gray-400" :
           "bg-green-500 animate-pulse"
         }`}></div>
         <span className="text-sm font-semibold text-gray-700">Status:</span>
       </div>
       <span className={`font-mono font-bold ${
         timeLeft === "Consultation Time!" ? "text-red-600" : 
         timeLeft === "Appointment Passed" ? "text-gray-500" :
         "text-[#1D7D4B]"
       }`}>
         {timeLeft}
       </span>
    </div>
  );
}

function Home() {
  const { userInfo } = useContext(GlobalContext);
  const [refreshTrigger, setRefreshTrigger] = useState(false);
  const { doctors, appointments, loading: dataLoading } = usePatientData(refreshTrigger);
  const navigate = useNavigate();

  // âœ… CORE STATES
  const [previewFile, setPreviewFile] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [qrFile, setQrFile] = useState(null);
  
  // âœ… NOTIFICATION STATE
  const [showNotifications, setShowNotifications] = useState(false);

  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const WS_URL = BASE_URL.replace(/^http/, 'ws');
  const notificationSocketRef = useRef(null);
  const doctorsRef = useRef([]);
  const [doctorPresenceMap, setDoctorPresenceMap] = useState({});
  const [joiningCallAptId, setJoiningCallAptId] = useState(null);

  useEffect(() => {
    doctorsRef.current = doctors || [];
  }, [doctors]);

  useEffect(() => {
    if (!userInfo?.id) return;
    const ws = new WebSocket(`${WS_URL}/ws/notifications/${userInfo.id}/`);
    notificationSocketRef.current = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ action: "register_presence", role: "patient" }));
      const doctorIds = (doctorsRef.current || [])
        .map((doc) => doc?.user?.id || doc?.id)
        .filter(Boolean)
        .map((id) => Number(id));
      ws.send(JSON.stringify({ action: "monitor_doctors", doctor_ids: Array.from(new Set(doctorIds)) }));
    };
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "doctor_presence_update") {
          setDoctorPresenceMap((prev) => ({ ...prev, [String(data.doctor_id)]: data }));
        }

        if (data.type === "call_queue_ready") {
          Swal.fire({
            icon: "info",
            title: "Doctor Is Free Now",
            text: data.message || "Your queued call can start now.",
            toast: true,
            position: "top-end",
            timer: 5000,
            showConfirmButton: false,
          });
        }

        if (
          data.type === "appointment_status" ||
          data.type === "payment_decision" ||
          data.type === "payment_submitted" ||
          data.type === "appointment_cancelled" ||
          data.type === "appointment_rescheduled" ||
          data.type === "payment_refund"
        ) {
          Swal.fire({
            icon: "info",
            title: "New Update",
            text: data.message || "You have a new notification.",
            toast: true,
            position: "top-end",
            timer: 4000,
            showConfirmButton: false,
          });
          setRefreshTrigger((prev) => !prev);
        }
      } catch (e) {
        console.error("Notification parse error", e);
      }
    };
    ws.onerror = () => {};
    return () => {
      notificationSocketRef.current = null;
      ws.close();
    };
  }, [WS_URL, userInfo?.id]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // âœ… AI Symptom Matcher State
  const [symptomQuery, setSymptomQuery] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);

  // âœ… PAYMENT STATES
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payAptId, setPayAptId] = useState(null);
  const [payAmount, setPayAmount] = useState(0);

  // âœ… SMART BOOKING STATES
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);
  const [availableDaysArr, setAvailableDaysArr] = useState([]);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingSymptoms, setBookingSymptoms] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [fetchingSlots, setFetchingSlots] = useState(false);

  // âœ… RESCHEDULE STATES
  const [rescheduleApt, setRescheduleApt] = useState(null);
  const [rescheduleDoctor, setRescheduleDoctor] = useState(null);

  const categories = [
    "All", "Cardiologist", "Dermatologist", "Endocrinologist", "Gastroenterologist",
    "General Physician", "Gynecologist", "Neurologist", "Oncologist",
    "Ophthalmologist", "Orthopedic", "Pediatrician", "Psychiatrist",
    "Pulmonologist", "Radiologist", "Surgeon", "Urologist",
  ];

  const [chatApt, setChatApt] = useState(null);
  const chatAptRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const [callApt, setCallApt] = useState(null);
  const callAptRef = useRef(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCallData, setActiveCallData] = useState(null);

  useEffect(() => { callAptRef.current = callApt; }, [callApt]);

  const [messageInput, setMessageInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});

  const messagesEndRef = useRef(null);
  const messageCountsRef = useRef({});

  const [reviewApt, setReviewApt] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  
  // âœ… PRESCRIPTION STATE
  const [selectedPrescriptionApt, setSelectedPrescriptionApt] = useState(null);

  // ==========================================
  // âœ… STRICT DOCTOR ID MATCHING
  // ==========================================
  const enrichedAppointments = useMemo(() => {
    if (!appointments || !Array.isArray(appointments) || !doctors) return [];

    return appointments.map(apt => {
      const doctorIdFromApt = apt.doctor;
      let matchedDoc = null;
      if (doctorIdFromApt) {
        matchedDoc = doctors?.find(d => String(d.id) === String(doctorIdFromApt));
        if (!matchedDoc) {
          matchedDoc = doctors?.find(d => String(d.user?.id) === String(doctorIdFromApt));
        }
      }
      if (!matchedDoc && apt.doctor_first_name && apt.doctor_last_name) {
        matchedDoc = doctors?.find(d => 
          d.user?.first_name?.toLowerCase() === apt.doctor_first_name?.toLowerCase() &&
          d.user?.last_name?.toLowerCase() === apt.doctor_last_name?.toLowerCase()
        );
      }
      let fName = matchedDoc?.user?.first_name || apt.doctor_first_name || "Doctor";
      let lName = matchedDoc?.user?.last_name || apt.doctor_last_name || "";
      let profilePic = matchedDoc?.user?.profile_pic || apt.doctor_profile_pic || null;
      let specialization = matchedDoc?.specialization || apt.doctor_specialization || "Specialist";
      let fee = parseFloat(matchedDoc?.consultation_fee || apt.doctor_consultation_fee || 0);

      return {
        ...apt,
        doctor_first_name: typeof fName === 'string' ? fName.trim() : "Doctor",
        doctor_last_name: typeof lName === 'string' ? lName.trim() : "",
        doctor_profile_pic: profilePic,
        doctor_specialization: specialization,
        doctor_consultation_fee: fee
      };
    });
  }, [appointments, doctors]);

  const pendingApprovalApts = enrichedAppointments.filter((apt) => apt.status === "pending");
  const pendingPayments = enrichedAppointments.filter((apt) => apt.status === "confirmed" && apt.payment_status === "unpaid");
  const upcomingAppointments = enrichedAppointments.filter(
    (apt) => apt.status === "confirmed" && ["paid", "pending"].includes(apt.payment_status)
  );
  const completedConsultations = enrichedAppointments.filter((apt) => apt.prescription && apt.prescription.trim() !== "");

  const getDoctorIdFromAppointment = (apt) =>
    apt?.doctor_id ?? apt?.doctor?.user?.id ?? apt?.doctor?.id ?? apt?.doctor;

  useEffect(() => {
    const ws = notificationSocketRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || !doctors?.length) return;

    const doctorIds = doctors
      .map((doc) => doc?.user?.id || doc?.id)
      .filter(Boolean)
      .map((id) => Number(id));

    ws.send(JSON.stringify({ action: "monitor_doctors", doctor_ids: Array.from(new Set(doctorIds)) }));
  }, [doctors]);

  const requestCallSlot = async (apt) => {
    const appointmentId = Number(apt?.id);
    const doctorId = Number(getDoctorIdFromAppointment(apt));
    if (!appointmentId || Number.isNaN(appointmentId) || !doctorId || Number.isNaN(doctorId)) {
      return {
        status: "error",
        message: "Missing appointment or doctor information. Try refreshing the page.",
      };
    }
    const token = getAccessToken();
    if (!token) {
      return { status: "error", message: "You are not logged in." };
    }
    try {
      const res = await axios.post(
        `${BASE_URL}/api/call/reserve-slot/`,
        {
          doctor_id: doctorId,
          appointment_id: appointmentId,
          actor_role: "patient",
          patient_name:
            `${userInfo?.first_name || ""} ${userInfo?.last_name || ""}`.trim() || "Patient",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data;
    } catch (error) {
      const d = error.response?.data?.detail;
      const msg =
        typeof d === "string"
          ? d
          : Array.isArray(d)
            ? d.map((x) => (typeof x === "string" ? x : x?.detail || "")).filter(Boolean).join(" ")
            : error.message || "Request failed.";
      return { status: "error", message: msg || "Could not reserve call slot." };
    }
  };

  const notifyCallEnded = async (apt) => {
    if (!apt) return;

    try {
      const ws = new WebSocket(`${WS_URL}/ws/call/${apt.id}/`);
      ws.onopen = () => ws.send(JSON.stringify({ status: "ended" }));
    } catch (err) {}

    const doctorId = Number(getDoctorIdFromAppointment(apt));
    const token = getAccessToken();
    if (!token || !doctorId || Number.isNaN(doctorId)) return;
    try {
      await axios.post(
        `${BASE_URL}/api/call/release-slot/`,
        {
          doctor_id: doctorId,
          appointment_id: Number(apt.id),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (e) {
      console.error("release-slot failed", e);
    }
  };

  // ==========================================
  // âœ… CANCEL APPOINTMENT LOGIC
  // ==========================================
  const handleCancelAppointment = async (appointmentId) => {
    Swal.fire({
      title: "Cancel Appointment?",
      text: "Are you sure you want to cancel this? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#1D7D4B",
      confirmButtonText: "Yes, Cancel it!"
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = getAccessToken();
          await axios.put(`${BASE_URL}/api/appointments/${appointmentId}/cancel/`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setRefreshTrigger(prev => !prev);
          Swal.fire("Cancelled!", "Your appointment has been cancelled successfully.", "success")
          .then(() => window.location.reload());
        } catch (error) {
          Swal.fire("Error", "Failed to cancel the appointment.", "error");
        }
      }
    });
  };

  // ==========================================
  // âœ… RESCHEDULE APPOINTMENT LOGIC
  // ==========================================
  const openRescheduleModal = (apt) => {
    // Find the full doctor object (with availability) from the doctors list
    const docId = apt.doctor;
    let matched = doctors?.find(d => String(d.id) === String(docId));
    if (!matched) matched = doctors?.find(d => String(d.user?.id) === String(docId));
    if (!matched && apt.doctor_first_name) {
      matched = doctors?.find(d =>
        d.user?.first_name?.toLowerCase() === apt.doctor_first_name?.toLowerCase() &&
        d.user?.last_name?.toLowerCase() === apt.doctor_last_name?.toLowerCase()
      );
    }
    setRescheduleApt(apt);
    setRescheduleDoctor(matched || null);
  };

  const handleRescheduleAppointment = async (appointmentId, newDateTime) => {
    try {
      const token = getAccessToken();
      await axios.put(
        `${BASE_URL}/api/appointments/${appointmentId}/reschedule/`,
        { new_date_time: newDateTime },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRescheduleApt(null);
      setRescheduleDoctor(null);
      setRefreshTrigger(prev => !prev);
      Swal.fire({
        icon: 'success',
        title: 'Rescheduled!',
        text: 'Your appointment has been rescheduled. Awaiting doctor confirmation.',
        confirmButtonColor: '#1D7D4B'
      }).then(() => window.location.reload());
    } catch (error) {
      Swal.fire('Error', error.response?.data?.error || 'Failed to reschedule.', 'error');
    }
  };

  const patientNotifications = useMemo(() => {
    const notifs = [];
    pendingPayments.forEach(apt => {
      notifs.push({
        id: `pay_${apt.id}`,
        type: 'approved',
        doctorName: `Dr. ${apt.doctor_first_name} ${apt.doctor_last_name}`,
        message: `Approved your request! Please pay $${apt.doctor_consultation_fee} to confirm.`,
        date: new Date(apt.date_time),
        apt: apt
      });
    });
    const rejectedApts = enrichedAppointments.filter(apt => apt.status === 'cancelled' || apt.status === 'rejected');
    rejectedApts.forEach(apt => {
      notifs.push({
        id: `rej_${apt.id}`,
        type: 'rejected',
        doctorName: `Dr. ${apt.doctor_first_name} ${apt.doctor_last_name}`,
        message: `Appointment cancelled or declined.`,
        date: new Date(apt.date_time),
      });
    });
    return notifs.sort((a, b) => b.date - a.date);
  }, [pendingPayments, enrichedAppointments]);

  const [myCareTeam, setMyCareTeam] = useState([]);
  useEffect(() => {
    if (enrichedAppointments && enrichedAppointments.length > 0) {
      const pastAndPresentApts = enrichedAppointments.filter(
        (apt) => (apt.status === "confirmed" && ["paid", "pending"].includes(apt.payment_status)) || apt.status === "completed"
      );
      const uniqueDoctorsMap = {};
      pastAndPresentApts.forEach(apt => {
        const docId = apt.doctor?.user?.id || apt.doctor?.id || apt.doctor_id || apt.doctor;
        const docKey = docId ? `doc_${docId}` : `${apt.doctor_first_name}_${apt.doctor_last_name}`;
        if (!uniqueDoctorsMap[docKey]) uniqueDoctorsMap[docKey] = apt;
      });
      setMyCareTeam(Object.values(uniqueDoctorsMap));
    }
  }, [enrichedAppointments]);

  useEffect(() => { chatAptRef.current = chatApt; }, [chatApt]);

  // ==============================================================
  // âœ… THE FIX: BULLETPROOF ANTI-CACHING SLOT FILTER
  // ==============================================================
  const openBookingModal = (doc) => {
    setSelectedDoctorForBooking(doc);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (selectedDoctorForBooking?.availability) {
      const days = [];
      let curr = new Date(); 
      for (let i = 0; i < 30; i++) {
        const d = new Date(curr);
        d.setDate(curr.getDate() + i);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
        if (selectedDoctorForBooking.availability[dayName]?.active) days.push(d);
        if (days.length >= 10) break; 
      }
      setAvailableDaysArr(days);
      if (days.length > 0) setBookingDate(formatDateString(days[0]));
    }
  }, [selectedDoctorForBooking]);

  useEffect(() => {
    const generateAndFilterSlots = async () => {
      if (isModalOpen && bookingDate && selectedDoctorForBooking?.availability) {
        setFetchingSlots(true);
        setBookingTime(""); 
        
        let bookedSlots = [];
        try {
          const token = getAccessToken();
          // API Call to fetch backend slots
          const selectedDoctorId = selectedDoctorForBooking?.user?.id || selectedDoctorForBooking?.id;
          const res = await axios.get(`${BASE_URL}/api/appointments/booked-slots/?doctor_id=${selectedDoctorId}&date=${bookingDate}&t=${new Date().getTime()}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          // Ensure format is strictly HH:MM
          if (res.data && res.data.booked_slots) {
             bookedSlots = res.data.booked_slots.map(t => t.substring(0, 5));
          }
        } catch (error) {
          console.error("Failed to fetch booked slots", error);
        }

        // âœ… FAIL-SAFE: Check LOCAL Appointments state to block newly created slots manually!
        enrichedAppointments.forEach(apt => {
           // Verify if appointment belongs to this doctor
           const selectedDoctorId = selectedDoctorForBooking?.user?.id || selectedDoctorForBooking?.id;
           const docMatch = apt.doctor === selectedDoctorId || 
                            apt.doctor?.id === selectedDoctorId || 
                            apt.doctor?.user?.id === selectedDoctorForBooking.user?.id;
           
           // If the appointment isn't cancelled/rejected, it's taking up a slot
           const statusMatch = !['cancelled', 'rejected'].includes(apt.status);
           
           if (docMatch && statusMatch && apt.date_time) {
               const aptDate = new Date(apt.date_time);
               if (formatDateString(aptDate) === bookingDate) {
                   const h = aptDate.getHours().toString().padStart(2, '0');
                   const m = aptDate.getMinutes().toString().padStart(2, '0');
                   bookedSlots.push(`${h}:${m}`); // Inject the local slot into the blocked list!
               }
           }
        });

        // Remove duplicates to keep array clean
        bookedSlots = [...new Set(bookedSlots)];
        console.log("ðŸ”¥ FINAL Blocked Slots:", bookedSlots);

        const [y, m, d] = bookingDate.split('-');
        const dateObj = new Date(y, m - 1, d);
        const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
        const daySchedule = selectedDoctorForBooking.availability[dayName];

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

          while (currentTime < endTime) {
            // Generate STRICT string like "09:30" or "14:00"
            const h = currentTime.getHours().toString().padStart(2, '0');
            const minute = currentTime.getMinutes().toString().padStart(2, '0');
            const timeStr = `${h}:${minute}`;
            
            // âœ… Block slot if it exists in the fully combined bookedSlots array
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
  }, [bookingDate, selectedDoctorForBooking, BASE_URL, isModalOpen, enrichedAppointments]); 

  const handleBookAppointment = async () => {
    if (!bookingDate || !bookingTime) {
      Swal.fire({ icon: 'warning', text: 'Please select an available date and time slot.' });
      return;
    }
    const dateTime = `${bookingDate}T${bookingTime}`;
    const token = getAccessToken();
    try {
      const selectedDoctorId = selectedDoctorForBooking?.user?.id || selectedDoctorForBooking?.id;
      await axios.post(`${BASE_URL}/api/appointments/book/`, {
        doctor_id: selectedDoctorId, 
        date_time: dateTime,
        symptoms: bookingSymptoms
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      // âœ… RESET EVERYTHING on close to force a fresh slate next time
      setIsModalOpen(false); 
      setBookingDate("");
      setBookingTime("");
      setRefreshTrigger(prev => !prev);
      
      Swal.fire({
        icon: 'success', title: 'Request Sent Successfully!',
        text: `Your appointment request has been sent to Dr. ${selectedDoctorForBooking.user.first_name}.`,
        confirmButtonColor: '#1D7D4B'
      }).then(() => window.location.reload());
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Booking Failed', text: error.response?.data?.error || "Something went wrong." });
    }
  };

  // âœ… Appointment Alerts & WebSockets
  useEffect(() => {
    if (upcomingAppointments.length === 0) return;
    const interval = setInterval(() => {
      const now = new Date();
      upcomingAppointments.forEach((apt) => {
        const aptTime = new Date(apt.date_time);
        const diffMins = Math.round((aptTime - now) / 60000);
        if (diffMins === 5) {
          Swal.fire({ icon: "info", title: "Upcoming Appointment", text: `Your consultation with Dr. ${apt.doctor_first_name} starts in 5 minutes!`, toast: true, position: "top-end", showConfirmButton: false, timer: 10000, timerProgressBar: true });
        }
      });
    }, 60000);
    return () => clearInterval(interval);
  }, [upcomingAppointments]);

  useEffect(() => {
    if (upcomingAppointments.length === 0) return;
    const sockets = upcomingAppointments.map(apt => {
      const ws = new WebSocket(`${WS_URL}/ws/call/${apt.id}/`);
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.status === 'ringing') {
          setIncomingCall({ appointment_id: apt.id, doctor_name: data.doctor_name });
          setActiveCallData({ appointment_id: apt.id, status: 'ringing' });
        } else if (data.status === 'ended') {
          setIncomingCall(null);
          setActiveCallData(null);
          setCallApt((prev) => {
            if (prev && String(prev.id) === String(apt.id)) {
              setTimeout(() => setReviewApt(prev), 500);
              return null;
            }
            return prev;
          });
        } else if (data.status === 'answered') {
          setIncomingCall(null);
          setActiveCallData({ appointment_id: apt.id, status: 'answered' });
        }
      };
      return ws;
    });
    return () => sockets.forEach(ws => ws.close());
  }, [upcomingAppointments, WS_URL]);

  useEffect(() => {
    if (myCareTeam.length === 0) return;
    const pollAllChats = async () => {
      const token = getAccessToken();
      if (!token) return;
      const localSeen = JSON.parse(localStorage.getItem("patient_chat_seen") || "{}");
      for (const apt of myCareTeam) {
        try {
          const response = await axios.get(`${BASE_URL}/api/appointments/${apt.id}/chat/`, { headers: { Authorization: `Bearer ${token}` } });
          const messages = response.data;
          const currentCount = messages.length;
          const previousCount = messageCountsRef.current[apt.id];
          const seenCount = localSeen[apt.id] || 0;
          const isChatCurrentlyOpen = chatAptRef.current && chatAptRef.current.id === apt.id;

          if (isChatCurrentlyOpen) {
            if (currentCount > seenCount) {
              localSeen[apt.id] = currentCount;
              localStorage.setItem("patient_chat_seen", JSON.stringify(localSeen));
            }
            setUnreadCounts((prev) => ({ ...prev, [apt.id]: 0 }));
            if (previousCount === undefined || currentCount !== previousCount) setChatMessages(messages);
          } else {
            if (currentCount > seenCount) {
              const lastMsg = messages[messages.length - 1];
              if (lastMsg && lastMsg.sender_type === "doctor") setUnreadCounts((prev) => ({ ...prev, [apt.id]: currentCount - seenCount }));
            }
          }
          messageCountsRef.current[apt.id] = currentCount;
        } catch (error) {}
      }
    };
    pollAllChats();
    const intervalId = setInterval(pollAllChats, 3000);
    return () => clearInterval(intervalId);
  }, [myCareTeam, BASE_URL]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  const handlePaymentClick = (apt) => {
    setPayAptId(apt.id);
    const fee = parseFloat(apt.doctor_consultation_fee || 0);
    if (fee < 0.50) {
      Swal.fire("Invalid Amount", `The fee ($${fee}) is too low for Stripe.`, "error");
      return;
    }
    setPayAmount(fee);
    setShowPaymentModal(true);
  };

  const handleAiSymptomSearch = async () => {
    if (!symptomQuery.trim()) {
      Swal.fire("Enter Symptoms", "Please describe your symptoms first.", "warning");
      return;
    }
    setIsAiThinking(true);
    try {
      const token = getAccessToken();
      const response = await axios.post(`${BASE_URL}/api/ai/match-specialty/`, { symptoms: symptomQuery }, { headers: { Authorization: `Bearer ${token}` } });
      const suggestedSpecialty = response.data.specialty;
      Swal.fire({
        icon: "success",
        title: "AI Suggestion",
        html: `<b>Recommended Specialist:</b> <span class="text-blue-600">${suggestedSpecialty}</span><br><br><span class="text-sm text-gray-500">${response.data.explanation}</span>`,
        confirmButtonColor: "#1D7D4B"
      });
      const exactMatch = categories.find(c => c.toLowerCase() === suggestedSpecialty.toLowerCase());
      if (exactMatch) setSelectedCategory(exactMatch);
    } catch (error) {
      Swal.fire("AI Error", "Could not reach AI service.", "error");
    } finally { setIsAiThinking(false); }
  };

  const handleOpenChat = async (apt) => {
    setChatApt(apt);
    setSelectedFile(null);
    try {
      const token = getAccessToken();
      const response = await axios.get(`${BASE_URL}/api/appointments/${apt.id}/chat/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const msgs = response.data;
      setChatMessages(msgs);
      messageCountsRef.current[apt.id] = msgs.length;
      const localSeen = JSON.parse(localStorage.getItem("patient_chat_seen") || "{}");
      localSeen[apt.id] = msgs.length;
      localStorage.setItem("patient_chat_seen", JSON.stringify(localSeen));
      setUnreadCounts((prev) => ({ ...prev, [apt.id]: 0 }));
    } catch (error) {
      if (error.response?.status === 404) {
        Swal.fire("Backend Route Missing", "Please add the Chat API route to your Django urls.py to use the chat feature.", "info");
      } else {
        console.error("Error loading chat history:", error);
      }
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() && !selectedFile) return;

    const formData = new FormData();
    if (messageInput.trim()) formData.append('text', messageInput);
    if (selectedFile) formData.append('attachment', selectedFile);

    if (messageInput.trim() && !selectedFile) {
      const optimisticMsg = {
        sender_type: "patient",
        text: messageInput,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setChatMessages((prev) => {
        const newMsgs = [...prev, optimisticMsg];
        const localSeen = JSON.parse(localStorage.getItem("patient_chat_seen") || "{}");
        localSeen[chatApt.id] = newMsgs.length;
        localStorage.setItem("patient_chat_seen", JSON.stringify(localSeen));
        return newMsgs;
      });
    }

    setMessageInput("");
    setSelectedFile(null);

    try {
      const token = getAccessToken();
      await axios.post(
        `${BASE_URL}/api/appointments/${chatApt.id}/chat/`,
        formData,
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }
      );

      const res = await axios.get(`${BASE_URL}/api/appointments/${chatApt.id}/chat/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChatMessages(res.data);
    } catch (error) {
      if (error.response?.status !== 404) {
        Swal.fire("Error", "Failed to send message. Please check connection.", "error");
      }
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    const spec = doc.specialization || "General Physician";
    const matchesCategory = selectedCategory === "All" || spec.toLowerCase().includes(selectedCategory.toLowerCase());
    const fullName = `${doc.user?.first_name} ${doc.user?.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || spec.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAcceptCall = () => {
    const apt = enrichedAppointments.find((a) => String(a.id) === String(incomingCall.appointment_id));
    if (apt) {
      setCallApt(apt);
      setIncomingCall(null);
      setActiveCallData({ appointment_id: apt.id, status: 'answered' });

      try {
        const ws = new WebSocket(`${WS_URL}/ws/call/${apt.id}/`);
        ws.onopen = () => ws.send(JSON.stringify({ status: 'answered' }));
      } catch (error) { }
    }
  };

  const handleDeclineCall = () => {
    const apt_id = incomingCall.appointment_id;
    setIncomingCall(null);
    setActiveCallData(null);

    try {
      const ws = new WebSocket(`${WS_URL}/ws/call/${apt_id}/`);
      ws.onopen = () => ws.send(JSON.stringify({ status: 'ended' }));
    } catch (error) { }
  };

  const submitReview = async () => {
    if (rating === 0) {
      Swal.fire("Rating Required", "Please select a star rating for the doctor.", "warning");
      return;
    }
    setSubmittingReview(true);
    try {
      const token = getAccessToken();
      await axios.post(`${BASE_URL}/api/reviews/create/`, {
        appointment_id: reviewApt.id,
        rating: rating,
        comment: feedback
      }, { headers: { Authorization: `Bearer ${token}` } });

      Swal.fire({
        icon: "success",
        title: "Thank You!",
        text: "Your feedback has been saved.",
        confirmButtonColor: "#1D7D4B"
      });
      setReviewApt(null);
      setRating(0);
      setFeedback("");
    } catch (error) {
      Swal.fire("Error", "Failed to submit review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleUploadSuccess = (newFile) => {
    setRefreshTrigger((prev) => !prev);
    setQrFile(newFile);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 relative pb-20">
      
      {/* --- HEADER --- */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="flex justify-between items-center px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img src="/assets/logo/logo.svg" alt="MedTag" className="h-8" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              MedTag
            </h1>
          </Link>
          <div className="flex items-center gap-4 relative">
            
            {/* âœ… PATIENT NOTIFICATION BELL */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative transition-colors"
              >
                <PiBell size={24} />
                {patientNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                    {patientNotifications.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  <div className="p-3 bg-gray-50 border-b border-gray-100 font-bold text-gray-700 flex justify-between items-center">
                    Notifications
                    <span className="bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded-full">{patientNotifications.length} New</span>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {patientNotifications.length === 0 ? (
                      <p className="p-4 text-center text-sm text-gray-500">No new notifications.</p>
                    ) : (
                      patientNotifications.map(notif => (
                        <div key={notif.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <p className="text-sm font-bold text-gray-800">{notif.doctorName}</p>
                          <p className={`text-xs mt-1 ${notif.type === 'approved' ? 'text-green-600' : 'text-red-500'}`}>
                            {notif.message}
                          </p>
                          {notif.type === 'approved' && (
                            <button 
                              onClick={() => {
                                setShowNotifications(false);
                                handlePaymentClick(notif.apt);
                              }}
                              className="mt-2 w-full bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg font-bold text-xs transition-colors shadow-sm"
                            >
                              Pay Now
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="text-right hidden sm:block border-l border-gray-200 pl-4">
              <h1 className="font-semibold text-gray-900">
                {userInfo?.first_name} {userInfo?.last_name}
              </h1>
              <p className="text-sm text-gray-500">Patient Portal</p>
            </div>
            <Dropdown />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* WELCOME */}
        <div className="mb-6 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-light text-gray-800">
            Welcome back,{" "}
            <span className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
              {userInfo?.first_name}!
            </span>
          </h1>
          <p className="text-gray-600 mt-2">Manage your records or consult a specialist below.</p>
        </div>

        {/* ==============================================================
            STATE 1: PENDING APPROVAL (No Chat, No Call, No Pay)
            ============================================================== */}
        {pendingApprovalApts.length > 0 && (
           <div className="mb-10 animate-fade-in-up">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                <PiHourglassHigh className="text-yellow-600 text-2xl"/> Pending Requests
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingApprovalApts.map(apt => (
                  <div key={apt.id} className="bg-white p-5 rounded-2xl border border-yellow-100 shadow-sm flex flex-col gap-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-yellow-400"></div>
                    <div className="flex justify-between items-start">
                       <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-full flex items-center justify-center font-bold text-xl overflow-hidden border border-yellow-200">
                            {apt.doctor_profile_pic ? (
                              <img src={apt.doctor_profile_pic.startsWith('http') ? apt.doctor_profile_pic : `${BASE_URL}${apt.doctor_profile_pic}`} alt="Doctor" className="w-full h-full object-cover" />
                            ) : (
                              apt.doctor_first_name?.charAt(0) || "D"
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900">Dr. {apt.doctor_first_name} {apt.doctor_last_name}</h3>
                            <p className="text-xs text-gray-500">{new Date(apt.date_time).toLocaleDateString()} at {new Date(apt.date_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                          </div>
                       </div>
                       <div className="flex gap-1">
                         <button onClick={() => openRescheduleModal(apt)} className="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 p-1.5 rounded-full transition-colors" title="Reschedule">
                           <PiCalendarCheck size={22} />
                         </button>
                         <button onClick={() => handleCancelAppointment(apt.id)} className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-1.5 rounded-full transition-colors" title="Cancel Request">
                           <PiXCircle size={22} />
                         </button>
                       </div>
                    </div>
                    <div className="bg-yellow-50 text-yellow-700 p-3 rounded-xl text-xs font-bold flex justify-center items-center">
                       Awaiting Doctor's Approval
                    </div>
                  </div>
                ))}
              </div>
           </div>
        )}

        {/* ==============================================================
            STATE 2: PENDING PAYMENTS (Pay Now Button ONLY)
            ============================================================== */}
        {pendingPayments.length > 0 && (
          <div className="mb-10 animate-fade-in-up">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
              <PiWallet className="text-orange-600 text-2xl"/> Payment Required
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pendingPayments.map(apt => (
                <div key={apt.id} className="bg-orange-50 border border-orange-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                  <div className="flex gap-4 items-center">
                     <div className="w-12 h-12 bg-white text-orange-600 rounded-full flex items-center justify-center shrink-0 shadow-sm border border-orange-100">
                        <PiWallet size={24}/>
                     </div>
                     <div>
                        <h3 className="text-orange-900 font-bold">Dr. {apt.doctor_first_name} Approved!</h3>
                        <p className="text-sm text-orange-700">Please pay the consultation fee to confirm.</p>
                     </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button onClick={() => handleCancelAppointment(apt.id)} className="bg-white border border-red-200 text-red-500 hover:bg-red-50 px-4 rounded-xl flex items-center justify-center transition-colors" title="Cancel Appointment">
                      <PiXCircle size={24} />
                    </button>
                    <button 
                      onClick={() => handlePaymentClick(apt)} 
                      className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-xl font-bold shadow-md transition-all transform hover:scale-105 flex items-center justify-center gap-2 shrink-0"
                    >
                      <PiWallet size={20} /> Pay Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==============================================================
            STATE 3: CONFIRMED & PAID (Chat & Call Buttons HERE ONLY)
            ============================================================== */}
        {upcomingAppointments.length > 0 && (
          <div className="mb-12 animate-slide-in-up">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <PiCalendarCheck className="text-[#1D7D4B] text-2xl" /> Upcoming Consultations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingAppointments.map((apt) => (
                <div key={apt.id} className="bg-white rounded-2xl p-5 shadow-sm border border-green-100 hover:shadow-md transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#1D7D4B]"></div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-3 items-center">
                      <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold text-xl overflow-hidden border border-green-200">
                        {apt.doctor_profile_pic ? (
                          <img src={apt.doctor_profile_pic.startsWith('http') ? apt.doctor_profile_pic : `${BASE_URL}${apt.doctor_profile_pic}`} alt="Doctor" className="w-full h-full object-cover" />
                        ) : (
                          apt.doctor_first_name?.charAt(0) || "D"
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          Dr. {apt.doctor_first_name} {apt.doctor_last_name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {new Date(apt.date_time).toLocaleDateString()} at{" "}
                          {new Date(apt.date_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                        <p className="text-[10px] mt-1 font-bold">
                          {(() => {
                            const presence = doctorPresenceMap[String(getDoctorIdFromAppointment(apt))];
                            if (!presence?.is_online) return <span className="text-gray-500">Offline</span>;
                            if (presence?.is_busy) return <span className="text-amber-600">Online - Busy</span>;
                            return <span className="text-green-600">Online - Free</span>;
                          })()}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <span className={`${apt.payment_status === "pending" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"} text-[10px] font-bold px-2 py-1 rounded-full tracking-wide`}>
                         <span className="font-bold">{apt.payment_status === "pending" ? "PAYMENT VERIFYING" : "PAID"}</span>
                       </span>
                       <div className="flex gap-3">
                         <button onClick={() => openRescheduleModal(apt)} className="text-blue-400 hover:text-blue-600 text-xs font-bold underline transition-colors">Reschedule</button>
                         <button onClick={() => handleCancelAppointment(apt.id)} className="text-red-400 hover:text-red-600 text-xs font-bold underline transition-colors">Cancel</button>
                       </div>
                    </div>
                  </div>

                   {/* ✅ LIVE COUNTDOWN BADGE */}
                   <LiveCountdown targetDate={apt.date_time} />

                  <div className="flex gap-3 mt-4 pt-4 border-t border-gray-50">
                    <button
                      onClick={() => handleOpenChat(apt)}
                      className="relative flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
                    >
                      <PiChatCircleText size={18} /> Chat
                      {unreadCounts[apt.id] > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-bounce shadow-md">
                          {unreadCounts[apt.id]}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={async () => {
                        if (joiningCallAptId) return;
                         const now = new Date();
                         const aptTime = new Date(apt.date_time);
                         const diffMins = (aptTime - now) / 60000;
                        const joinCall = async () => {
                          setJoiningCallAptId(apt.id);
                          const slot = await requestCallSlot(apt);
                          setJoiningCallAptId(null);

                          if (slot?.status === "offline") {
                            Swal.fire("Doctor Offline", "Doctor is currently offline. Please try again shortly.", "warning");
                            return;
                          }
                          if (slot?.status === "queued") {
                            Swal.fire({
                              icon: "info",
                              title: "Doctor Is With Another Patient",
                              text:
                                slot.message ||
                                `You are in queue position #${slot.queue_position || 1}. You will be notified when the doctor is free.`,
                            });
                            return;
                          }
                          if (slot?.status === "error") {
                            Swal.fire("Cannot Join Yet", slot.message || "Please try again.", "warning");
                            return;
                          }

                           setCallApt(apt);
                           setIncomingCall(null);
                           setActiveCallData({ appointment_id: apt.id, status: 'answered' });
                           try {
                             const ws = new WebSocket(`${WS_URL}/ws/call/${apt.id}/`);
                             ws.onopen = () => ws.send(JSON.stringify({ status: 'answered' }));
                           } catch (error) { }
                         };
                         if (diffMins > 10) {
                           Swal.fire({
                             icon: 'info',
                             title: 'Joining Early',
                             html: `You are joining <strong>${Math.round(diffMins)} minutes</strong> before the scheduled time.<br/><br/>Please wait inside \u2014 the doctor will join at the scheduled time.`,
                             showCancelButton: true,
                             confirmButtonColor: '#1D7D4B',
                             cancelButtonColor: '#6b7280',
                             confirmButtonText: 'Join Anyway',
                             cancelButtonText: 'Wait',
                           }).then((result) => {
                            if (result.isConfirmed) joinCall();
                           });
                         } else {
                           joinCall();
                         }
                       }}
                      className="flex-1 font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors bg-[#1D7D4B] hover:bg-[#155e38] text-white shadow-md hover:-translate-y-0.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                      disabled={joiningCallAptId === apt.id}
                     >
                      <PiVideoCamera size={18} /> {joiningCallAptId === apt.id ? "Checking..." : "Join Video Call"}
                     </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONSULTATION HISTORY & PRESCRIPTIONS */}
        {completedConsultations.length > 0 && (
          <div className="mb-12 animate-slide-in-up">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <PiFileText className="text-[#1D7D4B] text-2xl" /> Consultation History & Prescriptions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedConsultations.map((apt) => (
                <div key={apt.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-3 items-center">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl overflow-hidden border border-blue-100">
                        {apt.doctor_profile_pic ? (
                          <img src={apt.doctor_profile_pic.startsWith('http') ? apt.doctor_profile_pic : `${BASE_URL}${apt.doctor_profile_pic}`} alt="Doctor" className="w-full h-full object-cover" />
                        ) : (
                          apt.doctor_first_name?.charAt(0) || "D"
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">
                          Dr. {apt.doctor_first_name} {apt.doctor_last_name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {new Date(apt.date_time).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-50">
                    <button
                      onClick={() => setSelectedPrescriptionApt(apt)}
                      className="w-full font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm"
                    >
                      <PiFileText size={18} /> View Prescription
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MY CARE TEAM */}
        {myCareTeam.length > 0 && (
          <div className="mb-12 animate-slide-in-up">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <PiChatCircleDots className="text-[#1D7D4B] text-2xl" /> My Care Team & Chats
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myCareTeam.map((apt, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl overflow-hidden border border-blue-100">
                      {apt.doctor_profile_pic ? (
                        <img src={apt.doctor_profile_pic.startsWith('http') ? apt.doctor_profile_pic : `${BASE_URL}${apt.doctor_profile_pic}`} alt="Doctor" className="w-full h-full object-cover" />
                      ) : (
                        apt.doctor_first_name?.charAt(0) || "D"
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 leading-tight">
                        Dr. {apt.doctor_first_name} {apt.doctor_last_name}
                      </h3>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1">{apt.doctor_specialization || "Consulted Provider"}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenChat(apt)}
                    className="relative w-10 h-10 shrink-0 bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white rounded-full flex items-center justify-center transition-colors shadow-sm"
                    title="Open Permanent Chat"
                  >
                    <PiChatCircleText size={20} />
                    {unreadCounts[apt.id] > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-bounce shadow-md">
                        {unreadCounts[apt.id]}
                      </span>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Doctor Consultation Section */}
        <div className="mb-12 animate-slide-in-up">
          <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center mb-6 gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <PiStethoscope className="text-[#1D7D4B] text-2xl" /> Find a Specialist
              </h2>
              <p className="text-sm text-gray-500">Select a category to find the right doctor for you</p>
            </div>
            <div className="w-full sm:w-64">
              <input
                type="text"
                placeholder="Search doctors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#1D7D4B]"
              />
            </div>
          </div>

          <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row items-center gap-4">
            <div className="flex-1 w-full">
              <div className="flex items-center gap-2 mb-2">
                <PiRobot className="text-blue-600 text-xl" />
                <span className="font-bold text-blue-900 text-sm">MedTag AI Assistant</span>
              </div>
              <input
                type="text"
                placeholder="Not sure who to see? Describe your symptoms here (e.g. 'Severe headache and blurry vision')"
                value={symptomQuery}
                onChange={(e) => setSymptomQuery(e.target.value)}
                className="w-full px-4 py-3 border border-blue-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-sm shadow-inner bg-white"
                onKeyDown={(e) => e.key === 'Enter' && handleAiSymptomSearch()}
              />
            </div>
            <button
              onClick={handleAiSymptomSearch}
              disabled={isAiThinking}
              className="w-full md:w-auto mt-4 md:mt-0 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-md transition-transform transform hover:-translate-y-1 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {isAiThinking ? <span className="animate-pulse">Thinking...</span> : <><PiMagicWand size={20} /> Ask AI</>}
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-4 w-full no-scrollbar mb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${selectedCategory === cat
                  ? "bg-[#1D7D4B] text-white shadow-lg shadow-green-200"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataLoading ? (
              <div className="col-span-full py-12 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1D7D4B]"></div>
              </div>
            ) : filteredDoctors.length > 0 ? (
              filteredDoctors.map((doc) => (
                <div key={doc.user.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                  <div className="flex gap-4">
                    <Link to={`/doctor/${doc.user.id}`} className="shrink-0 relative">
                      <img
                        src={
                          doc.user.profile_pic
                            ? doc.user.profile_pic.startsWith("http")
                              ? doc.user.profile_pic
                              : `${BASE_URL}${doc.user.profile_pic}`
                            : "https://via.placeholder.com/150"
                        }
                        alt={doc.user.first_name}
                        className="w-16 h-16 rounded-full border-2 border-gray-100 object-cover bg-gray-50 group-hover:border-[#1D7D4B] transition-all"
                      />
                    </Link>
                    <div>
                      <Link to={`/doctor/${doc.user.id}`}>
                        <h3 className="font-bold text-gray-900 leading-tight group-hover:text-[#1D7D4B] transition-colors cursor-pointer">
                          Dr. {doc.user.first_name} {doc.user.last_name}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-500 line-clamp-1" title={doc.specialization || "General Physician"}>
                        {doc.specialization || "General Physician"}
                      </p>

                      <div className="flex items-center gap-1 text-[#1D7D4B] text-xs mt-1 font-bold">
                        <PiClock /> <span>{doc.experience_years} Years Exp.</span>
                      </div>
                      <div className="text-[10px] mt-1 font-bold">
                        {(() => {
                          const presence = doctorPresenceMap[String(doc?.user?.id || doc?.id)];
                          if (!presence?.is_online) return <span className="text-gray-500">Offline</span>;
                          if (presence?.is_busy) return <span className="text-amber-600">Online - Busy</span>;
                          return <span className="text-green-600">Online - Free</span>;
                        })()}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                    <div className="flex items-center text-gray-400 text-xs truncate max-w-[55%]">
                      <PiMapPin className="mr-1 text-sm shrink-0" /> <span className="truncate">{doc.hospital || "Medical Center"}</span>
                    </div>
                    <button
                      onClick={() => openBookingModal(doc)}
                      className="bg-green-50 text-[#1D7D4B] px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-[#1D7D4B] hover:text-white transition-colors shrink-0"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">No doctors found in this category.</p>
              </div>
            )}
          </div>
        </div>

        <UploadDocument onUploadSuccess={handleUploadSuccess} />

        <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-8 mb-8">
          <button className="group px-6 md:px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center gap-2">
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-blue-600 group-hover:rotate-12 transition-transform">
              ðŸ“Š
            </div>
            Health Summary
          </button>
        </div>

        <div id="files-section">
          <FileList
            refreshTrigger={refreshTrigger}
            onFilePreview={(file) => {
              setPreviewFile(file);
              setIsPreviewOpen(true);
            }}
            onRefresh={() => setRefreshTrigger((prev) => !prev)}
            onShowQr={(file) => setQrFile(file)}
          />
        </div>
      </div>

      {/* --- ALL MODALS --- */}

      {qrFile && <QrModal file={qrFile} onClose={() => setQrFile(null)} />}

      {isPreviewOpen && previewFile && (
        <FilePreviewModal file={previewFile} onClose={() => setIsPreviewOpen(false)} />
      )}

      {/* âœ… RESCHEDULE MODAL */}
      {rescheduleApt && (
        <RescheduleModal
          apt={rescheduleApt}
          doctor={rescheduleDoctor}
          BASE_URL={BASE_URL}
          onClose={() => { setRescheduleApt(null); setRescheduleDoctor(null); }}
          onConfirm={handleRescheduleAppointment}
        />
      )}

      {/* âœ… SECURE PAYMENT MODAL */}
      {showPaymentModal && payAptId && (
        <PaymentModal
          appointmentId={payAptId}
          amount={payAmount}
          onSuccess={() => {
            setShowPaymentModal(false);
            setRefreshTrigger(prev => !prev);
            Swal.fire("Success", "Payment confirmed securely!", "success");
            setTimeout(() => window.location.reload(), 1500); 
          }}
          onCancel={() => setShowPaymentModal(false)}
        />
      )}

      {/* --- SMART BOOKING MODAL --- */}
      {isModalOpen && selectedDoctorForBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="text-lg font-bold text-gray-800">Book Appointment</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 bg-white rounded-full p-1 shadow-sm transition-colors">
                <PiX size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100 mb-2">
                 <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-sm">
                   {selectedDoctorForBooking.user.profile_pic ? (
                     <img src={selectedDoctorForBooking.user.profile_pic.startsWith('http') ? selectedDoctorForBooking.user.profile_pic : `${BASE_URL}${selectedDoctorForBooking.user.profile_pic}`} alt="Doc" className="w-full h-full object-cover"/>
                   ) : (
                     <div className="w-full h-full bg-blue-200 flex justify-center items-center font-bold text-blue-600">{selectedDoctorForBooking.user.first_name.charAt(0)}</div>
                   )}
                 </div>
                 <div>
                    <p className="text-base font-bold text-gray-900">Dr. {selectedDoctorForBooking.user.first_name}</p>
                    <p className="text-sm text-blue-700 font-bold mt-0.5 flex items-center gap-1">
                      <PiMoney /> Fee: ${selectedDoctorForBooking.consultation_fee || 0}
                    </p>
                 </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Available Days</label>
                {availableDaysArr.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
                    {availableDaysArr.map((dateObj, idx) => {
                      const dateStr = formatDateString(dateObj);
                      const isSelected = bookingDate === dateStr;
                      const displayStr = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); 
                      return (
                        <button key={idx} onClick={() => setBookingDate(dateStr)} className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all shadow-sm ${isSelected ? 'bg-[#1D7D4B] text-white border-2 border-[#1D7D4B]' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1D7D4B] hover:text-[#1D7D4B]'}`}>
                          {displayStr}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-center text-sm text-red-600 font-medium">This doctor has no available days configured.</div>
                )}
              </div>
              <div>
                <label className="flex text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide justify-between items-center">
                  <span>Select Time Slot</span>
                  {fetchingSlots && <span className="text-blue-500 text-[10px] animate-pulse">Checking availability...</span>}
                </label>
                {!bookingDate ? (
                  <div className="p-4 bg-gray-50 border border-dashed border-gray-200 rounded-xl text-center text-sm text-gray-500 font-medium">Please select a date above.</div>
                ) : fetchingSlots ? (
                  <div className="p-8 flex justify-center items-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#1D7D4B]"></div></div>
                ) : availableSlots.length > 0 ? (
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                    {availableSlots.map(time => (
                      <button key={time} onClick={() => setBookingTime(time)} className={`py-2 px-6 text-sm font-bold rounded-xl transition-all shadow-sm ${bookingTime === time ? 'bg-[#1D7D4B] text-white border-2 border-[#1D7D4B]' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1D7D4B] hover:text-[#1D7D4B]'}`}>
                        {time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl text-center text-sm text-orange-700 font-medium flex flex-col items-center"><PiClock size={24} className="mb-1 opacity-50" />No slots left for today. Please select the next available day.</div>
                )}
              </div>
              <div>
                 <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Symptoms (Optional)</label>
                 <textarea placeholder="Briefly describe your problem..." value={bookingSymptoms} className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-[#1D7D4B] focus:ring-1 focus:ring-[#1D7D4B] resize-none h-24 text-sm text-gray-700" onChange={(e) => setBookingSymptoms(e.target.value)}></textarea>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-gray-500 font-bold hover:bg-gray-200 hover:text-gray-700 transition-colors">Cancel</button>
              <button onClick={handleBookAppointment} disabled={!bookingDate || !bookingTime || fetchingSlots} className="px-6 py-2.5 rounded-xl bg-[#1D7D4B] text-white font-bold shadow-lg hover:bg-[#155e38] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <PiCheckCircle size={18} /> Confirm Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHAT AND CALL MODALS */}
      {incomingCall && (
        <div className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 shadow-2xl p-8 rounded-[2rem] w-full max-w-sm flex flex-col items-center animate-pulse-slow">
            <div className="w-24 h-24 bg-gray-800 rounded-full border-4 border-green-500 flex items-center justify-center mb-6 shadow-xl shadow-green-500/20"><PiPhoneCall className="text-green-500 text-4xl animate-bounce" /></div>
            <h2 className="text-white text-2xl font-bold mb-1">Incoming Call</h2><p className="text-gray-400 mb-8">{incomingCall.doctor_name} is calling you...</p>
            <div className="flex gap-8 w-full justify-center">
              <button onClick={handleAcceptCall} className="w-16 h-16 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg shadow-green-500/50"><PiPhoneCall size={28} /></button>
              <button onClick={handleDeclineCall} className="w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-lg shadow-red-500/50"><PiPhoneDisconnect size={28} /></button>
            </div>
          </div>
        </div>
      )}

      {chatApt && (
        <div className="fixed bottom-0 right-4 sm:right-10 w-full sm:w-[400px] bg-white shadow-2xl rounded-t-2xl z-50 overflow-hidden flex flex-col h-[550px] border border-gray-200 animate-slide-in-up">
          <div className="bg-[#1D7D4B] p-4 flex justify-between items-center text-white">
            <div><h3 className="font-bold">Dr. {chatApt.doctor_first_name} {chatApt.doctor_last_name}</h3><p className="text-xs text-green-100">Chat</p></div>
            <button onClick={() => setChatApt(null)} className="p-1 hover:bg-white/20 rounded"><MdClose size={24} /></button>
          </div>
          <div className="flex-1 p-4 bg-gray-50 overflow-y-auto space-y-4 flex flex-col">
            {chatMessages.length === 0 && <p className="text-center text-xs text-gray-400 my-4">No messages yet. Start the conversation!</p>}
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${msg.sender_type === "patient" ? "bg-[#1D7D4B] text-white self-end rounded-br-none" : "bg-white border border-gray-200 text-gray-800 self-start rounded-bl-none"}`}>
                {msg.text && <p className="mb-1">{msg.text}</p>}
                {msg.attachment && (
                  <div className="mt-2 bg-black/10 rounded-lg p-1">
                    {msg.attachment.match(/\.(jpeg|jpg|gif|png|webp)$/i) ? <a href={msg.attachment.startsWith('http') ? msg.attachment : `${BASE_URL}${msg.attachment}`} target="_blank" rel="noreferrer"><img src={msg.attachment.startsWith('http') ? msg.attachment : `${BASE_URL}${msg.attachment}`} alt="Attachment" className="max-w-full h-auto rounded-md border border-white/20 hover:opacity-90" /></a> : <a href={msg.attachment.startsWith('http') ? msg.attachment : `${BASE_URL}${msg.attachment}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-2 hover:bg-black/5 rounded-md transition-colors"><PiFile size={24} /><span className="underline text-xs truncate max-w-[150px]">View Document</span></a>}
                  </div>
                )}
                <span className={`text-[10px] mt-1 block ${msg.sender_type === "patient" ? "text-green-200 text-right" : "text-gray-400"}`}>{msg.time}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
            <button type="button" onClick={() => fileInputRef.current.click()} className="p-2 text-gray-400 hover:text-[#1D7D4B] transition-colors rounded-full hover:bg-gray-100 shrink-0"><PiPaperclip size={22} /></button>
            <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setSelectedFile(e.target.files[0])} />
            <div className="flex-1 relative flex items-center bg-gray-100 rounded-full pr-1">
              {selectedFile && <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 ml-2 rounded-full text-[10px] font-bold shrink-0 max-w-[80px]">{selectedFile.type.startsWith('image/') ? <PiImage /> : <PiFile />}<span className="truncate">{selectedFile.name}</span><button type="button" onClick={() => setSelectedFile(null)} className="ml-1 hover:text-red-500"><MdClose /></button></div>}
              <input type="text" value={messageInput} onChange={(e) => setMessageInput(e.target.value)} placeholder={selectedFile ? "Add message..." : "Type a message..."} className="flex-1 bg-transparent px-3 py-2 outline-none text-sm w-full" />
            </div>
            <button type="submit" className="w-10 h-10 shrink-0 bg-[#1D7D4B] text-white rounded-full flex justify-center items-center hover:bg-[#155e38] transition-colors shadow-md"><PiPaperPlaneRight size={18} /></button>
          </form>
        </div>
      )}

      {callApt && (
        <div className="fixed inset-0 bg-black z-[100] flex flex-col">
          <div className="p-4 bg-gray-900 text-white flex justify-between items-center shadow-lg relative z-10 shrink-0 h-[76px]">
            <div><h2 className="text-xl font-bold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>Consultation Call</h2><p className="text-gray-400 text-sm">Dr. {callApt.doctor_first_name} {callApt.doctor_last_name}</p></div>
            <button onClick={() => { const finishedApt = callAptRef.current; setCallApt(null); setActiveCallData(null); notifyCallEnded(finishedApt); if (finishedApt) { setTimeout(() => setReviewApt(finishedApt), 500); } }} className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-full text-white font-bold flex items-center gap-2 shadow-lg shadow-red-900/50 transition-all hover:scale-105"><PiPhoneDisconnect size={20} /> End Call</button>
          </div>
          <div className="flex-1 relative w-full h-[calc(100vh-76px)] bg-black">
            <JitsiMeeting domain="meet.jit.si" roomName={`MedTag_Consultation_Room_${callApt.id}`} configOverwrite={{ startWithAudioMuted: false, startWithVideoMuted: false }} interfaceConfigOverwrite={{ DISABLE_JOIN_LEAVE_NOTIFICATIONS: true }} userInfo={{ displayName: `${userInfo?.first_name} ${userInfo?.last_name}` }} onApiReady={(externalApi) => { externalApi.addListener('videoConferenceLeft', () => { const finishedApt = callAptRef.current; setCallApt(null); setActiveCallData(null); notifyCallEnded(finishedApt); if (finishedApt) { setTimeout(() => setReviewApt(finishedApt), 500); } }); }} getIFrameRef={(iframeRef) => { iframeRef.style.height = '100%'; iframeRef.style.width = '100%'; iframeRef.style.border = 'none'; iframeRef.style.position = 'absolute'; iframeRef.style.top = '0'; iframeRef.style.left = '0'; }} />
          </div>
        </div>
      )}

      {reviewApt && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <button onClick={() => setReviewApt(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1 transition-colors"><MdClose size={24} /></button>
            <div className="bg-gradient-to-r from-[#1D7D4B] to-emerald-400 p-8 text-center text-white">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl text-[#1D7D4B] mx-auto mb-4 shadow-lg"><PiChatCircleDots /></div>
              <h2 className="text-2xl font-bold">Consultation Ended</h2><p className="text-green-100 text-sm mt-1">How was your experience with Dr. {reviewApt.doctor_first_name}?</p>
            </div>
            <div className="p-6">
              <div className="flex justify-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setRating(star)} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} className="focus:outline-none transition-transform hover:scale-110">
                    {star <= (hoverRating || rating) ? <PiStarFill className="text-yellow-400 text-4xl" /> : <PiStar className="text-gray-300 text-4xl" />}
                  </button>
                ))}
              </div>
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Write a Review (Optional)</label>
                <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Share details about the doctor's behavior, expertise, or clinic environment..." className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl resize-none h-28 outline-none focus:ring-2 focus:ring-[#1D7D4B]/50 focus:border-[#1D7D4B] transition-all text-sm"></textarea>
              </div>
              <button onClick={submitReview} disabled={submittingReview} className="w-full bg-gray-900 text-white font-bold py-3.5 rounded-xl hover:bg-[#1D7D4B] transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-70">
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
              <button onClick={() => setReviewApt(null)} className="w-full text-center text-gray-500 text-sm font-semibold mt-4 hover:text-gray-800 transition-colors">Skip for now</button>
            </div>
          </div>
        </div>
      )}

      {/* PRESCRIPTION MODAL */}
      {selectedPrescriptionApt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0 print:hidden">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <PiFileText className="text-blue-600" size={24} /> Official E-Prescription
              </h3>
              <button onClick={() => setSelectedPrescriptionApt(null)} className="text-gray-400 hover:text-gray-600 bg-white rounded-full p-1 shadow-sm transition-colors">
                <PiX size={20} />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto bg-white flex-1 relative print:p-0 print:overflow-visible">
              {/* Prescription Header */}
              <div className="border-b-2 border-gray-200 pb-6 mb-6 flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Dr. {selectedPrescriptionApt.doctor_first_name} {selectedPrescriptionApt.doctor_last_name}</h2>
                  <p className="text-sm text-gray-500 font-medium uppercase tracking-widest">{selectedPrescriptionApt.doctor_specialization || "Medical Specialist"}</p>
                  <p className="text-xs text-gray-400 mt-1">{selectedPrescriptionApt.doctor_hospital || "MedTag Verified Hospital"}</p>
                </div>
                <div className="text-right">
                  <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    MedTag
                  </h2>
                  <p className="text-xs text-gray-400 font-bold">Date: {new Date(selectedPrescriptionApt.date_time).toLocaleDateString()}</p>
                  <p className="text-xs text-gray-400 font-bold">Apt ID: #{selectedPrescriptionApt.id}</p>
                </div>
              </div>

              {/* Patient Info */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100 flex gap-8">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Patient Name</p>
                  <p className="font-bold text-gray-800">{userInfo?.first_name} {userInfo?.last_name}</p>
                </div>
              </div>

              {/* Prescription Body */}
              <div>
                 <div className="flex items-center gap-2 mb-4 text-blue-600 font-serif italic text-3xl font-bold">
                   Rx
                 </div>
                 <div className="whitespace-pre-wrap text-gray-700 leading-relaxed font-medium min-h-[200px]">
                   {selectedPrescriptionApt.prescription}
                 </div>
              </div>
              
              {/* Signature Area */}
              <div className="mt-12 pt-8 flex justify-end">
                <div className="text-center">
                  <div className="border-b border-gray-400 w-48 mb-2"></div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Doctor's Signature</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0 print:hidden">
              <button onClick={() => setSelectedPrescriptionApt(null)} className="px-5 py-2.5 rounded-xl text-gray-500 font-bold hover:bg-gray-200 hover:text-gray-700 transition-colors">Close</button>
              <button onClick={() => window.print()} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                <FaDownload size={16} /> Print / Download
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// ==========================================
// HELPER COMPONENTS (Upload, FileList, FilePreviewModal, QrModal)
// ==========================================

function UploadDocument({ onUploadSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";

  const allowedFileTypes = [
    ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".ppt", ".pptx", ".xls", ".xlsx",
  ];

  const { handleSubmit, setFieldValue, resetForm } = useFormik({
    initialValues: { file: null },
    validationSchema: Yup.object().shape({ file: Yup.mixed().required("A file is required") }),
    onSubmit: async (values) => {
      setIsUploading(true);
      setUploadProgress(0);
      const formData = new FormData();
      formData.append("file", values.file);
      try {
        const token = getAccessToken();
        const response = await axios.post(`${BASE_URL}/api/upload/`, formData, {
          headers: { Authorization: `Bearer ${token}` },
          onUploadProgress: (progressEvent) =>
            setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total)),
        });
        Swal.fire({
          icon: "success",
          title: "Upload Successful!",
          text: "Your medical document has been permanently saved.",
          timer: 2000,
          showConfirmButton: false,
        });
        if (onUploadSuccess && response.data) onUploadSuccess(response.data);
        setTimeout(() => {
          resetForm();
          setSelectedFile(null);
          setIsUploading(false);
          setUploadProgress(0);
        }, 500);
      } catch (error) {
        setIsUploading(false);
        setUploadProgress(0);
        let errorDetails = "Unknown Error occurred.";
        if (error.response && error.response.data) {
          errorDetails =
            typeof error.response.data === "object"
              ? Object.entries(error.response.data)
                .map(([key, value]) => `<b>${key}:</b> ${value}`)
                .join("<br/>")
              : error.response.data;
        }
        Swal.fire({ icon: "error", title: "Backend Rejected File", html: errorDetails, confirmButtonColor: "#d33" });
      }
    },
  });

  const handleFileChange = (event) => validateAndSetFile(event.target.files[0]);
  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    validateAndSetFile(event.dataTransfer.files[0]);
  };

  const validateAndSetFile = (file) => {
    if (!file) return;
    const fileExtension = "." + file.name.split(".").pop().toLowerCase();
    if (!allowedFileTypes.includes(fileExtension)) {
      Swal.fire("Invalid File", "Please select only supported file types.", "warning");
      setSelectedFile(null);
      setFieldValue("file", null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      Swal.fire("File Too Large", "File size should be less than 10MB", "warning");
      setSelectedFile(null);
      setFieldValue("file", null);
      return;
    }
    setSelectedFile(file);
    setFieldValue("file", file);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100 animate-fade-in-up">
      <div className="flex items-center justify-center gap-2 mb-2">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
          <MdOutlineCloudUpload className="text-white text-lg" />
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800">Upload Documents</h2>
      </div>
      <p className="text-gray-600 text-center mb-6">Securely store your prescriptions & reports</p>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer group ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"
          }`}
        onClick={() => document.getElementById("file").click()}
      >
        <MdOutlineCloudUpload
          className={`text-6xl mx-auto mb-4 transition-all ${isDragging ? "text-blue-500 scale-110" : "text-gray-400 group-hover:text-blue-400"
            }`}
        />
        <p className="text-lg font-semibold text-gray-700 mb-2">Drag & Drop files here</p>
        <p className="text-sm text-gray-500 mb-4">PDF, Word, Excel, Images (Max 10MB)</p>
        <input
          type="file"
          id="file"
          name="file"
          onChange={handleFileChange}
          className="hidden"
          accept={allowedFileTypes.join(",")}
        />
        <label
          htmlFor="file"
          className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg cursor-pointer"
        >
          Browse Files
        </label>
      </div>
      {isUploading && (
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Uploading...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}
      {selectedFile && !isUploading && (
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl flex items-center gap-3 animate-fade-in">
          <div className="flex-1">
            <p className="font-semibold text-gray-800 truncate">{selectedFile.name}</p>
            <div className="flex items-center gap-4 mt-1">
              <span className="text-sm text-gray-600">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedFile(null);
              setFieldValue("file", null);
            }}
            className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full"
          >
            <MdClose size={20} />
          </button>
        </div>
      )}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center text-gray-600">
          <FaRegQuestionCircle className="w-5 h-5 mr-2 text-blue-500" />
          <span className="text-sm">Need help?</span>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              resetForm();
            }}
            className="px-5 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            disabled={isUploading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isUploading || !selectedFile}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
          >
            {isUploading ? (
              <>
                <ButtonLoader1 />
                <span>Uploading...</span>
              </>
            ) : (
              "Upload Now"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function FileList({ refreshTrigger, onFilePreview, onRefresh, onShowQr }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true);
      try {
        const token = getAccessToken();
        const response = await axios.get(`${BASE_URL}/api/upload/`, {
          headers: { Authorization: `Bearer ${token}` },
          "Content-Type": "multipart/form-data"
        });
        setFiles(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching files:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFiles();
  }, [refreshTrigger, BASE_URL]);

  const filteredFiles = files.filter((file) => {
    const matchSearch = file.filename?.toLowerCase().includes(searchTerm.toLowerCase());
    if (selectedFilter === "all") return matchSearch;
    const ext = file.filename?.split(".").pop().toLowerCase();
    if (selectedFilter === "pdf" && ext === "pdf") return matchSearch;
    if (selectedFilter === "image" && ["jpg", "jpeg", "png", "gif"].includes(ext)) return matchSearch;
    return false;
  });

  const getFileIconComponent = (filename) => {
    const ext = filename?.split(".").pop().toLowerCase();
    if (["pdf"].includes(ext)) return <FaFilePdf className="text-red-500 text-xl" />;
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return <FaFileImage className="text-green-500 text-xl" />;
    if (["doc", "docx"].includes(ext)) return <FaFileWord className="text-blue-500 text-xl" />;
    if (["xls", "xlsx"].includes(ext)) return <FaFileExcel className="text-green-600 text-xl" />;
    return <FaFileAlt className="text-gray-500 text-xl" />;
  };

  const handleSummarizeReport = async (file, e) => {
    e.stopPropagation();

    const ext = file.filename?.split(".").pop().toLowerCase();
    if (!["pdf", "jpg", "jpeg", "png"].includes(ext)) {
      Swal.fire("Unsupported File", "AI can currently only summarize PDF documents and Images.", "info");
      return;
    }

    Swal.fire({
      title: 'Analyzing Report...',
      html: 'MedTag AI is securely reading your medical document. This may take a few seconds.',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    try {
      const token = getAccessToken();
      const fileUrl = file.document || file.url;

      const response = await axios.post(`${BASE_URL}/api/ai/summarize-report/`,
        {
          file_id: file.id,
          file_url: fileUrl
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Swal.fire({
        title: 'ðŸ“‹ AI Report Summary',
        html: `<div class="text-left text-sm text-gray-700 bg-blue-50 p-4 rounded-xl border border-blue-100">${response.data.summary}</div><p class="text-[10px] mt-4 text-red-500">*Disclaimer: This is an AI-generated summary. Always consult your doctor for medical advice.</p>`,
        icon: 'info',
        confirmButtonColor: '#1D7D4B'
      });

    } catch (error) {
      console.error(error);
      const backendError = error.response?.data?.error || 'Failed to generate AI summary. Ensure backend AI service is running.';
      Swal.fire('AI Error', backendError, 'error');
    }
  };

  const handleDownload = (file, e) => {
    e.stopPropagation();
    const fileUrl = file.document || file.url;
    if (!fileUrl) return;
    const fullUrl = fileUrl.startsWith("http") ? fileUrl : `${BASE_URL}${fileUrl}`;
    window.open(fullUrl, "_blank");
  };

  const handleDelete = async (file, e) => {
    e.stopPropagation();
    Swal.fire({
      title: "Delete file?",
      text: "This cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = getAccessToken();
          await axios.delete(`${BASE_URL}/api/upload/${file.id}/`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          onRefresh();
          Swal.fire("Deleted!", "Your file has been deleted.", "success");
        } catch (error) {
          Swal.fire("Error!", "Failed to delete the file.", "error");
        }
      }
    });
  };

  if (loading && files.length === 0)
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1D7D4B]"></div>
        </div>
      </div>
    );

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Your Files</h2>
        <div className="flex gap-3">
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="all">All</option>
            <option value="pdf">PDF</option>
            <option value="image">Image</option>
          </select>
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full"
          />
        </div>
      </div>
      {filteredFiles.length > 0 ? (
        <div className="space-y-3">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer"
              onClick={() => onFilePreview(file)}
            >
              <div className="p-3 bg-blue-100 rounded-lg">{getFileIconComponent(file.filename)}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{file.filename}</h3>
                <p className="text-sm text-gray-600">{new Date(file.uploaded_at).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={(e) => handleSummarizeReport(file, e)}
                  className="px-3 py-1.5 text-purple-600 hover:text-white hover:bg-purple-500 rounded-lg bg-purple-50 border border-purple-200 font-bold text-xs flex items-center gap-1 transition-colors"
                  title="AI Summarize"
                >
                  <PiMagicWand size={16} /> AI Summary
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onShowQr(file);
                  }}
                  className="p-2 text-gray-500 hover:text-blue-600 rounded-lg bg-gray-50 border border-gray-200 shadow-sm"
                  title="Generate QR Code"
                >
                  <PiQrCode size={20} />
                </button>
                <button
                  onClick={(e) => handleDownload(file, e)}
                  className="p-2 text-gray-500 hover:text-green-600 rounded-lg"
                  title="Download"
                >
                  <FaDownload />
                </button>
                <button
                  onClick={(e) => handleDelete(file, e)}
                  className="p-2 text-gray-500 hover:text-red-600 rounded-lg"
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <MdOutlineCloudUpload className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No files found.</p>
        </div>
      )}
    </div>
  );
}

function FilePreviewModal({ file, onClose }) {
  const modalRef = useRef(null);
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const fileUrl = file.document || file.url;
  const fullUrl = fileUrl?.startsWith("http") ? fileUrl : `${BASE_URL}${fileUrl}`;
  const isImage = file.filename?.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div ref={modalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800 truncate">{file.filename}</h3>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-red-600 rounded-lg">
            <MdClose size={24} />
          </button>
        </div>
        <div className="flex-1 p-6 overflow-auto flex justify-center items-center bg-gray-50">
          {isImage ? (
            <img src={fullUrl} alt="Preview" className="max-w-full max-h-[50vh] rounded-lg" />
          ) : (
            <div className="text-center">
              <FaFileAlt className="text-6xl text-gray-400 mb-4 mx-auto" />
              <p>Preview is only available for images. Please download to view.</p>
            </div>
          )}
        </div>
        <div className="p-6 border-t border-gray-200 flex justify-end">
          <button
            onClick={() => window.open(fullUrl, "_blank")}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"
          >
            <FaDownload /> Download
          </button>
        </div>
      </div>
    </div>
  );
}

function QrModal({ file, onClose }) {
  const rawUrl = file.document || file.url || "";
  const pathOnly = rawUrl.replace(/^https?:\/\/[^/]+/, "");
  const backendUrl = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const fullUrl = pathOnly ? `${backendUrl.replace(/\/$/, "")}${pathOnly}` : null;
  const qrImageUrl = fullUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(fullUrl)}`
    : null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-sm flex flex-col overflow-hidden items-center p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 bg-gray-50 rounded-full transition-colors"
        >
          <MdClose size={24} />
        </button>
        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 text-blue-500">
          <PiQrCode size={36} />
        </div>
        <h3 className="font-bold text-2xl text-gray-900 text-center mb-2">Scan Document</h3>
        <p className="text-sm text-gray-500 text-center mb-6 px-4 truncate w-full">{file.filename}</p>
        <div className="p-4 bg-white border-4 border-dashed border-blue-100 rounded-3xl shadow-sm mb-6">
          {qrImageUrl ? (
            <img src={qrImageUrl} alt="QR Code" className="w-48 h-48 object-contain" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center">
              No document URL available.
            </div>
          )}
        </div>
        <p className="text-xs text-gray-500 text-center leading-relaxed">
          Anyone scanning this QR code will be directly taken to the document link to view or download it securely.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// RESCHEDULE MODAL COMPONENT
// ==========================================
function RescheduleModal({ apt, doctor, BASE_URL, onClose, onConfirm }) {
  const [availableDays, setAvailableDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [manualDateTime, setManualDateTime] = useState("");

  const hasAvailability = doctor?.availability &&
    Object.values(doctor.availability).some(d => d.active);

  // Build available days from doctor's availability schedule
  useEffect(() => {
    if (!hasAvailability) return;
    const days = [];
    const curr = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(curr);
      d.setDate(curr.getDate() + i);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      if (doctor.availability[dayName]?.active) days.push(d);
      if (days.length >= 10) break;
    }
    setAvailableDays(days);
    if (days.length > 0) setSelectedDate(formatDateString(days[0]));
  }, [doctor, hasAvailability]);

  // Fetch available slots when date changes
  useEffect(() => {
    if (!hasAvailability || !selectedDate || !doctor) return;
    const fetchSlots = async () => {
      setFetchingSlots(true);
      setSelectedTime("");
      let bookedSlots = [];
      try {
        const token = getAccessToken();
        const doctorId = doctor?.user?.id || doctor?.id;
        const res = await axios.get(
          `${BASE_URL}/api/appointments/booked-slots/?doctor_id=${doctorId}&date=${selectedDate}&exclude_appointment_id=${apt.id}&t=${Date.now()}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data?.booked_slots) {
          bookedSlots = res.data.booked_slots.map(t => t.substring(0, 5));
        }
      } catch (err) {
        console.error("RescheduleModal: failed to fetch booked slots", err);
      }
      const [y, m, d] = selectedDate.split('-');
      const dateObj = new Date(y, m - 1, d);
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
      const daySchedule = doctor.availability[dayName];
      if (daySchedule?.active) {
        const slots = [];
        let [sh, sm] = daySchedule.start.split(':').map(Number);
        let [eh, em] = daySchedule.end.split(':').map(Number);
        let cur = new Date(); cur.setHours(sh, sm, 0, 0);
        const end = new Date(); end.setHours(eh, em, 0, 0);
        const isToday = formatDateString(new Date()) === selectedDate;
        const now = new Date();
        while (cur < end) {
          const h = cur.getHours().toString().padStart(2, '0');
          const min = cur.getMinutes().toString().padStart(2, '0');
          const t = `${h}:${min}`;
          if ((!isToday || cur > now) && !bookedSlots.includes(t)) slots.push(t);
          cur.setMinutes(cur.getMinutes() + 30);
        }
        setAvailableSlots(slots);
      } else {
        setAvailableSlots([]);
      }
      setFetchingSlots(false);
    };
    fetchSlots();
  }, [selectedDate, doctor, hasAvailability, BASE_URL]);

  const handleConfirm = () => {
    if (hasAvailability) {
      if (!selectedDate || !selectedTime) {
        Swal.fire({ icon: 'warning', text: 'Please select a date and time slot.' });
        return;
      }
      onConfirm(apt.id, `${selectedDate}T${selectedTime}`);
    } else {
      if (!manualDateTime) {
        Swal.fire({ icon: 'warning', text: 'Please select a new date and time.' });
        return;
      }
      onConfirm(apt.id, manualDateTime);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <PiCalendarCheck className="text-blue-600" size={22} /> Reschedule Appointment
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 bg-white rounded-full p-1 shadow-sm transition-colors">
            <PiX size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {/* Doctor Info */}
          <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-xl shrink-0">
              {apt.doctor_profile_pic ? (
                <img src={apt.doctor_profile_pic.startsWith('http') ? apt.doctor_profile_pic : `${BASE_URL}${apt.doctor_profile_pic}`} alt="Dr" className="w-full h-full object-cover" />
              ) : (apt.doctor_first_name?.charAt(0) || "D")}
            </div>
            <div>
              <p className="text-base font-bold text-gray-900">Dr. {apt.doctor_first_name} {apt.doctor_last_name}</p>
              <p className="text-xs text-blue-700 font-bold mt-0.5">
                Current: {new Date(apt.date_time).toLocaleDateString()} at{' '}
                {new Date(apt.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          {hasAvailability ? (
            <>
              {/* Day Picker */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Select New Date</label>
                <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
                  {availableDays.map((dateObj, idx) => {
                    const dateStr = formatDateString(dateObj);
                    const isSelected = selectedDate === dateStr;
                    const displayStr = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedDate(dateStr)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all shadow-sm ${isSelected ? 'bg-[#1D7D4B] text-white border-2 border-[#1D7D4B]' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1D7D4B] hover:text-[#1D7D4B]'}`}
                      >
                        {displayStr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slot Picker */}
              <div>
                <label className="flex text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide justify-between items-center">
                  <span>Select New Time Slot</span>
                  {fetchingSlots && <span className="text-blue-500 text-[10px] animate-pulse">Checking availability...</span>}
                </label>
                {!selectedDate ? (
                  <div className="p-4 bg-gray-50 border border-dashed border-gray-200 rounded-xl text-center text-sm text-gray-500">Please select a date above.</div>
                ) : fetchingSlots ? (
                  <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#1D7D4B]"></div></div>
                ) : availableSlots.length > 0 ? (
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                    {availableSlots.map(time => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`py-2 px-6 text-sm font-bold rounded-xl transition-all shadow-sm ${selectedTime === time ? 'bg-[#1D7D4B] text-white border-2 border-[#1D7D4B]' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1D7D4B] hover:text-[#1D7D4B]'}`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl text-center text-sm text-orange-700 font-medium">No slots available for this date. Please select another.</div>
                )}
              </div>
            </>
          ) : (
            /* Fallback: simple datetime-local input when doctor availability is not loaded */
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Select New Date & Time</label>
              <input
                type="datetime-local"
                value={manualDateTime}
                onChange={e => setManualDateTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#1D7D4B] focus:ring-2 focus:ring-green-100 text-sm"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-gray-500 font-bold hover:bg-gray-200 hover:text-gray-700 transition-colors">Cancel</button>
          <button
            onClick={handleConfirm}
            disabled={hasAvailability ? (!selectedDate || !selectedTime || fetchingSlots) : !manualDateTime}
            className="px-6 py-2.5 rounded-xl bg-[#1D7D4B] text-white font-bold shadow-lg hover:bg-[#155e38] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PiCheckCircle size={18} /> Confirm Reschedule
          </button>
        </div>
      </div>
    </div>
  );
}


export default Home;
