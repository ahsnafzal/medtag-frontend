import React, { useState, useContext, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import GlobalContext from "../../context/GlobalContext";
import useDoctorDashboard from "../../services/useDoctorDashboard";
import { removeAccessToken, removeRefreshToken, getAccessToken } from "../../storage/storage";
import { PageLoader } from "../../components/shared/PageLoader";
import {
  PiUsersThree, PiCalendarCheck, PiFirstAidKit, PiSignOut, PiBell, PiGear,
  PiTrendUp, PiChartPieSlice, PiCheck, PiX, PiXCircle,
  PiChatCircleText, PiVideoCamera, PiPaperPlaneRight, PiPhoneDisconnect,
  PiPaperclip, PiFile, PiImage, PiUser, PiCheckCircle,
  PiWallet, PiClock, PiBank, PiTrash, PiPlus
} from "react-icons/pi";
import { MdClose } from "react-icons/md";

// ✅ IMPORT JITSI FOR REAL VIDEO CALLS
import { JitsiMeeting } from '@jitsi/react-sdk';

const DoctorDashboard = () => {
  const { userInfo } = useContext(GlobalContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showNotifications, setShowNotifications] = useState(false);
  const [dashboardRefreshSignal, setDashboardRefreshSignal] = useState(0);

  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const WS_URL = BASE_URL.replace(/^http/, 'ws');
  const notificationSocketRef = useRef(null);
  const [patientPresenceMap, setPatientPresenceMap] = useState({});
  const [doctorQueueInfo, setDoctorQueueInfo] = useState({ queue_length: 0 });

  const { loading, stats, appointments, allAppointments, patients, notifications } = useDoctorDashboard(dashboardRefreshSignal);

  // ✅ Chat, Call & Unread States
  const [chatApt, setChatApt] = useState(null);
  const chatAptRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const [callApt, setCallApt] = useState(null);
  const callAptRef = useRef(null);

  const [messageInput, setMessageInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});

  // ✅ RESCHEDULE STATE
  const [rescheduleApt, setRescheduleApt] = useState(null);

  // ✅ CLINICAL NOTES & PRESCRIPTION STATE
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [prescription, setPrescription] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // ✅ WALLET & PAYOUT STATE
  const [walletInfo, setWalletInfo] = useState(null);
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [payoutMethod, setPayoutMethod] = useState(null);
  const [, setFetchingPayout] = useState(false);

  const messagesEndRef = useRef(null);
  const messageCountsRef = useRef({});

  const confirmedApts = useMemo(
    () => (allAppointments?.length ? allAppointments : appointments)?.filter(
      (apt) => apt.status === "confirmed" && ["paid", "pending"].includes(apt.payment_status)
    ) || [],
    [allAppointments, appointments]
  );

  useEffect(() => {
    chatAptRef.current = chatApt;
  }, [chatApt]);

  useEffect(() => {
    callAptRef.current = callApt;
    if (callApt) {
      // Fetch existing notes when call starts
      const fetchNotes = async () => {
        try {
          const token = getAccessToken();
          const response = await axios.get(`${BASE_URL}/api/appointments/${callApt.id}/record/`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setClinicalNotes(response.data.clinical_notes || "");
          setPrescription(response.data.prescription || "");
        } catch (error) {
          console.error("Error fetching notes:", error);
        }
      };
      fetchNotes();
    } else {
      setClinicalNotes("");
      setPrescription("");
    }
  }, [callApt, BASE_URL]);

  useEffect(() => {
    if (!userInfo?.id) return;
    const ws = new WebSocket(`${WS_URL}/ws/notifications/${userInfo.id}/`);
    notificationSocketRef.current = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ action: "register_presence", role: "doctor" }));
      const patientIds = [
        ...(confirmedApts || []).map((apt) => apt?.patient_id || apt?.patient),
        ...(patients || []).map((p) => p?.patient_id),
      ]
        .filter(Boolean)
        .map((id) => Number(id));
      ws.send(JSON.stringify({ action: "monitor_patients", patient_ids: Array.from(new Set(patientIds)) }));
    };
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "patient_presence_update") {
          setPatientPresenceMap((prev) => ({ ...prev, [String(data.patient_id)]: data.is_online }));
        }
        if (data.type === "doctor_queue_update") {
          setDoctorQueueInfo(data);
        }
        if (data.type === "incoming_call_request") {
          Swal.fire({
            icon: "info",
            title: "Patient Is Calling",
            text: `${data.patient_name || "A patient"} is waiting for call.`,
            toast: true,
            position: "top-end",
            timer: 3500,
            showConfirmButton: false,
          });
        }
        if (
          data.type === "appointment_request" ||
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
          setDashboardRefreshSignal((prev) => prev + 1);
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
  }, [WS_URL, userInfo?.id, confirmedApts, patients]);

  useEffect(() => {
    const ws = notificationSocketRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const patientIds = [
      ...(confirmedApts || []).map((apt) => apt?.patient_id || apt?.patient),
      ...(patients || []).map((p) => p?.patient_id),
    ]
      .filter(Boolean)
      .map((id) => Number(id));
    ws.send(JSON.stringify({ action: "monitor_patients", patient_ids: Array.from(new Set(patientIds)) }));
  }, [confirmedApts, patients]);

  const fetchWalletInfo = useCallback(async (silent = false) => {
    if (!silent) setLoadingWallet(true);
    try {
      const token = getAccessToken();
      const response = await axios.get(`${BASE_URL}/api/doctor/earnings-analytics/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWalletInfo(response.data);
    } catch (error) {
      console.error("Error fetching wallet info:", error);
    } finally {
      if (!silent) setLoadingWallet(false);
    }
  }, [BASE_URL]);

  const fetchPayoutMethod = useCallback(async (silent = false) => {
    if (!silent) setFetchingPayout(true);
    try {
      const token = getAccessToken();
      const response = await axios.get(`${BASE_URL}/api/doctor/payout-method/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayoutMethod(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setPayoutMethod(null);
      }
    } finally {
      if (!silent) setFetchingPayout(false);
    }
  }, [BASE_URL]);

  // ✅ REAL-TIME WALLET POLLING (Every 5 seconds)
  useEffect(() => {
    let interval;
    if (activeTab === "wallet") {
      fetchWalletInfo();
      fetchPayoutMethod();
      interval = setInterval(() => {
        fetchWalletInfo(true); // silent fetch
        fetchPayoutMethod(true);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [activeTab, fetchWalletInfo, fetchPayoutMethod]);

  // ✅ STRIPE CONNECT ONBOARDING (GENERATE LINK & REDIRECT)
  const handleManagePayoutMethod = async () => {
    try {
      const token = getAccessToken();
      const response = await axios.post(`${BASE_URL}/api/doctor/payout-method/generate-link/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.url) {
        // Redirection to Stripe
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error("Stripe Link Error:", error.response?.data);
      Swal.fire('Error', error.response?.data?.error || 'Failed to generate Stripe onboarding link.', 'error');
    }
  };

  // ✅ REAL-TIME STRIPE CALLBACK VERIFICATION
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const stripeCallback = urlParams.get('stripe_callback');

    if (stripeCallback === 'success') {
      const verifyAccount = async () => {
        Swal.fire({
          title: 'Verifying Account...',
          text: 'Please wait while we sync with Stripe',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        try {
          const token = getAccessToken();
          const response = await axios.post(`${BASE_URL}/api/doctor/payout-method/verify/`, {}, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (response.data.charges_enabled) {
            Swal.fire('Success!', 'Your Stripe account is now fully connected.', 'success');
            fetchPayoutMethod(); // Refresh state
          } else {
            Swal.fire('Partial Success', 'Your account is connected but needs more details in Stripe.', 'warning');
            fetchPayoutMethod();
          }

          // CLEAN URL WITHOUT REFRESH
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (error) {
          Swal.fire('Verification Failed', 'Could not verify your Stripe status.', 'error');
        }
      };
      
      verifyAccount();
    }
  }, [BASE_URL, fetchPayoutMethod]);

  // ✅ DELETE PAYOUT METHOD
  const handleDeletePayoutMethod = async () => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to withdraw funds without a payout method.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        const token = getAccessToken();
        await axios.delete(`${BASE_URL}/api/doctor/payout-method/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        Swal.fire('Deleted!', 'Payout method has been removed.', 'success');
        setPayoutMethod(null);
      } catch (error) {
        Swal.fire('Error', 'Failed to delete payout method.', 'error');
      }
    }
  };

  // ✅ WITHDRAW FUNDS (WITH OPTIMISTIC UI)
  const handleWithdrawRequest = async () => {
    if (!payoutMethod) {
      Swal.fire('Payout Method Required', 'Please add a Stripe account before withdrawing funds.', 'info');
      return;
    }

    if (!walletInfo || walletInfo.available_for_withdrawal <= 0) {
      Swal.fire('Insufficient Funds', 'You do not have enough available balance to withdraw.', 'warning');
      return;
    }

    const { value: amount } = await Swal.fire({
      title: 'Withdraw Funds',
      input: 'number',
      inputLabel: `Available for Withdrawal: $${walletInfo.available_for_withdrawal}`,
      inputPlaceholder: 'Enter amount to withdraw',
      inputAttributes: {
        min: 1,
        max: walletInfo.available_for_withdrawal,
        step: 0.01
      },
      showCancelButton: true,
      confirmButtonText: 'Submit Request',
      confirmButtonColor: '#1D7D4B',
      inputValidator: (value) => {
        if (!value) return 'Please enter an amount!';
        if (parseFloat(value) <= 0) return 'Amount must be greater than zero!';
        if (parseFloat(value) > walletInfo.available_for_withdrawal) return 'Amount exceeds available balance!';
      }
    });

    if (amount) {
      const withdrawalAmount = parseFloat(amount);
      
      // 👉 OPTIMISTIC UI UPDATE
      const previousWallet = { ...walletInfo };
      setWalletInfo(prev => ({
        ...prev,
        available_for_withdrawal: prev.available_for_withdrawal - withdrawalAmount,
        pending_clearance: prev.pending_clearance + withdrawalAmount,
        withdrawal_history: [
          {
            id: 'temp-' + Date.now(),
            amount: withdrawalAmount,
            status: 'pending',
            requested_at: new Date().toLocaleString()
          },
          ...prev.withdrawal_history
        ]
      }));

      try {
        const token = getAccessToken();
        await axios.post(`${BASE_URL}/api/doctor/wallet/withdraw/`, { amount: withdrawalAmount }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        Swal.fire({
          icon: 'success',
          title: 'Requested!',
          text: 'Withdrawal request submitted successfully.',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000
        });
        // Silent refresh to get actual data
        fetchWalletInfo(true);
      } catch (error) {
        // Rollback optimistic update
        setWalletInfo(previousWallet);
        Swal.fire('Error', error.response?.data?.error || 'Failed to submit withdrawal request.', 'error');
      }
    }
  };

  const handleSaveRecords = async () => {
    if (!callApt) return;
    setSavingNotes(true);
    try {
      const token = getAccessToken();
      await axios.put(`${BASE_URL}/api/appointments/${callApt.id}/record/`, {
        clinical_notes: clinicalNotes,
        prescription: prescription
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      Swal.fire({
        icon: 'success',
        title: 'Saved',
        text: 'Records saved successfully',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to save records',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
      });
    } finally {
      setSavingNotes(false);
    }
  };

  // ✅ 5-Minute Reminder Logic
  useEffect(() => {
    if (confirmedApts.length === 0) return;

    const interval = setInterval(() => {
      const now = new Date();
      confirmedApts.forEach(apt => {
        const aptTime = new Date(apt.date_time);
        const diffMs = aptTime - now;
        const diffMins = Math.round(diffMs / 60000);

        if (diffMins === 5) {
          Swal.fire({
            icon: 'info',
            title: 'Upcoming Consultation',
            text: `Your appointment with ${apt.patient_first_name} ${apt.patient_last_name} starts in exactly 5 minutes!`,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 10000,
            timerProgressBar: true
          });
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [confirmedApts]);

  // ✅ GLOBAL CHAT POLLING & UNREAD TRACKER
  useEffect(() => {
    if (confirmedApts.length === 0) return;

    const pollAllChats = async () => {
      const token = getAccessToken();
      if (!token) return;

      const localSeen = JSON.parse(localStorage.getItem('doctor_chat_seen') || '{}');

      for (const apt of confirmedApts) {
        try {
          const response = await axios.get(`${BASE_URL}/api/appointments/${apt.id}/chat/`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          const messages = response.data;
          const currentCount = messages.length;
          const previousCount = messageCountsRef.current[apt.id];
          const seenCount = localSeen[apt.id] || 0;

          const isChatCurrentlyOpen = chatAptRef.current && chatAptRef.current.id === apt.id;

          if (isChatCurrentlyOpen) {
            if (currentCount > seenCount) {
              localSeen[apt.id] = currentCount;
              localStorage.setItem('doctor_chat_seen', JSON.stringify(localSeen));
            }
            setUnreadCounts(prev => ({ ...prev, [apt.id]: 0 }));
            if (previousCount === undefined || currentCount !== previousCount) {
              setChatMessages(messages);
            }
          } else {
            if (currentCount > seenCount) {
              const lastMsg = messages[messages.length - 1];
              if (lastMsg && lastMsg.sender_type === 'patient') {
                setUnreadCounts(prev => ({ ...prev, [apt.id]: currentCount - seenCount }));
              }
            }
          }

          if (previousCount !== undefined && currentCount > previousCount) {
            const lastMsg = messages[currentCount - 1];
            if (lastMsg.sender_type === 'patient' && !isChatCurrentlyOpen) {
              Swal.fire({
                icon: 'info',
                title: `New Message from ${apt.patient_first_name}`,
                text: lastMsg.text?.length > 40 ? lastMsg.text.substring(0, 40) + '...' : (lastMsg.text || 'Sent an attachment'),
                toast: true,
                position: 'bottom-right',
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true,
                background: '#eff6ff',
                color: '#1e3a8a'
              });
            }
          }

          messageCountsRef.current[apt.id] = currentCount;
        } catch (error) {
          console.error("Error polling chat:", error);
        }
      }
    };

    pollAllChats();
    const intervalId = setInterval(pollAllChats, 3000);

    return () => clearInterval(intervalId);
  }, [confirmedApts, BASE_URL]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (loading) return <PageLoader />;

  const handleLogout = () => {
    removeAccessToken();
    removeRefreshToken();
    navigate("/login");
  };

  const handleAppointmentAction = async (appointmentId, action) => {
    try {
      const token = getAccessToken();
      let statusToSend = 'pending';
      if (action === 'approve') statusToSend = 'confirmed';
      if (action === 'reject') statusToSend = 'cancelled';
      if (action === 'complete') statusToSend = 'completed';

      await axios.put(`${BASE_URL}/api/appointments/${appointmentId}/status/`,
        { status: statusToSend },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (action === 'complete') {
        Swal.fire({ icon: "success", title: "Call Ended", text: "Appointment marked as completed. Patient added to My Patients.", timer: 2000, showConfirmButton: false });
      } else {
        Swal.fire({
          icon: "success",
          title: action === 'approve' ? "Approved!" : "Rejected!",
          text: action === 'approve' ? "Patient has been notified to do payment" : "Appointment rejected.",
          timer: 2000,
          showConfirmButton: false
        });
      }
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      Swal.fire("Error", "Could not process request.", "error");
    }
  };

  // ==========================================
  // ✅ DOCTOR CANCEL APPOINTMENT
  // ==========================================
  const handleDoctorCancelAppointment = async (appointmentId) => {
    Swal.fire({
      title: "Cancel Appointment?",
      text: "Are you sure you want to cancel this appointment?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#1D7D4B",
      confirmButtonText: "Yes, Cancel"
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const token = getAccessToken();
          await axios.put(
            `${BASE_URL}/api/appointments/${appointmentId}/cancel/`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
          Swal.fire("Cancelled!", "Appointment cancelled successfully.", "success")
            .then(() => window.location.reload());
        } catch (error) {
          Swal.fire("Error", "Failed to cancel the appointment.", "error");
        }
      }
    });
  };

  // ==========================================
  // ✅ DOCTOR RESCHEDULE APPOINTMENT
  // ==========================================
  const handleDoctorReschedule = async (appointmentId, newDateTime) => {
    try {
      const token = getAccessToken();
      await axios.put(
        `${BASE_URL}/api/appointments/${appointmentId}/reschedule/`,
        { new_date_time: newDateTime },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRescheduleApt(null);
      Swal.fire({
        icon: 'success',
        title: 'Rescheduled!',
        text: 'Appointment rescheduled. Patient will be notified.',
        confirmButtonColor: '#1D7D4B'
      }).then(() => window.location.reload());
    } catch (error) {
      Swal.fire('Error', error.response?.data?.error || 'Failed to reschedule.', 'error');
    }
  };

  const handleOpenChat = async (apt) => {
    setChatApt(apt);
    setSelectedFile(null); 
    try {
      const token = getAccessToken();
      const response = await axios.get(`${BASE_URL}/api/appointments/${apt.id}/chat/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const msgs = response.data;
      setChatMessages(msgs);
      messageCountsRef.current[apt.id] = msgs.length;

      const localSeen = JSON.parse(localStorage.getItem('doctor_chat_seen') || '{}');
      localSeen[apt.id] = msgs.length;
      localStorage.setItem('doctor_chat_seen', JSON.stringify(localSeen));

      setUnreadCounts(prev => ({ ...prev, [apt.id]: 0 }));
    } catch (error) {
      console.error("Error loading chat history:", error);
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
        sender_type: 'doctor',
        text: messageInput,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => {
        const newMsgs = [...prev, optimisticMsg];
        const localSeen = JSON.parse(localStorage.getItem('doctor_chat_seen') || '{}');
        localSeen[chatApt.id] = newMsgs.length;
        localStorage.setItem('doctor_chat_seen', JSON.stringify(localSeen));
        return newMsgs;
      });
    }

    setMessageInput("");
    setSelectedFile(null);

    try {
      const token = getAccessToken();
      await axios.post(`${BASE_URL}/api/appointments/${chatApt.id}/chat/`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      const res = await axios.get(`${BASE_URL}/api/appointments/${chatApt.id}/chat/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChatMessages(res.data);
    } catch (error) {
      console.error("Failed to send message", error);
      Swal.fire("Error", "Failed to send message.", "error");
    }
  };

  const requestCallSlot = async (apt) => {
    const appointmentId = Number(apt?.id);
    const doctorId = Number(userInfo?.id);
    if (!appointmentId || Number.isNaN(appointmentId) || !doctorId || Number.isNaN(doctorId)) {
      return {
        status: "error",
        message: "Missing appointment information. Try refreshing the page.",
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
          actor_role: "doctor",
          patient_name:
            `${apt?.patient_first_name || ""} ${apt?.patient_last_name || ""}`.trim() || "Patient",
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
      ws.onopen = () => {
        ws.send(JSON.stringify({ status: "ended" }));
      };
    } catch (err) {
      console.error("WebSocket close error:", err);
    }

    const doctorId = Number(userInfo?.id);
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

  const handleStartCall = async (apt) => {
    const slot = await requestCallSlot(apt);
    if (slot?.status === "offline") {
      Swal.fire("Doctor Offline", "Your status appears offline, reconnecting socket...", "warning");
      return;
    }
    if (slot?.status === "error") {
      Swal.fire("Cannot Start Call", slot.message || "Please try again.", "warning");
      return;
    }
    if (slot?.status === "queued" || slot?.status === "busy") {
      Swal.fire("Already In Call", "Finish the current consultation before starting another.", "info");
      return;
    }

    setCallApt(apt);

    const ws = new WebSocket(`${WS_URL}/ws/call/${apt.id}/`);
    ws.onopen = () => {
      ws.send(JSON.stringify({
        status: 'ringing',
        doctor_name: `Dr. ${userInfo?.first_name} ${userInfo?.last_name}`
      }));
    };
  };

  const handleEndCall = () => {
    const currentApt = callAptRef.current;

    if (!currentApt) return;

    callAptRef.current = null; 
    setCallApt(null); 

    notifyCallEnded(currentApt);

    setTimeout(() => {
      Swal.fire({
        title: "Call Ended",
        text: `Did ${currentApt.patient_first_name} ${currentApt.patient_last_name} attend the consultation?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#1D7D4B",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Completed",
        cancelButtonText: "No, Missed",
        allowOutsideClick: false, 
      }).then((result) => {
        if (result.isConfirmed) {
          handleAppointmentAction(currentApt.id, 'complete');
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          Swal.fire({ icon: "info", title: "Call Missed", text: "The appointment remains in your confirmed list.", timer: 2000, showConfirmButton: false });
        }
      });
    }, 500);
  };

  const formatTime = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const pendingRequests = notifications || [];

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans relative pb-10">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full hidden md:flex flex-col z-20">
        <div className="p-6 flex items-center gap-2 border-b border-gray-100">
          <img src="/assets/logo/logo.svg" alt="MedTag" className="h-8 w-8" />
          <span className="text-xl font-[900] text-[#1D7D4B]">MedTag</span>
          <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold ml-1">DOC</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <SidebarItem icon={<PiTrendUp />} label="Dashboard" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
          <SidebarItem icon={<PiUsersThree />} label="My Patients" active={activeTab === "patients"} onClick={() => setActiveTab("patients")} />
          <SidebarItem icon={<PiCalendarCheck />} label="Appointments" active={activeTab === "appointments"} onClick={() => setActiveTab("appointments")} />
          <SidebarItem icon={<PiWallet />} label="Wallet & Earnings" active={activeTab === "wallet"} onClick={() => setActiveTab("wallet")} />
        </nav>

        <div className="p-4 border-t border-gray-100">
          {/* ✅ FIXED SIDEBAR PROFILE PIC */}
          <SidebarItem 
            icon={
              userInfo?.profile_pic ? (
                <img 
                  src={userInfo.profile_pic.startsWith('http') ? userInfo.profile_pic : `${BASE_URL}${userInfo.profile_pic}`} 
                  alt="Profile" 
                  className="w-6 h-6 rounded-full object-cover shadow-sm border border-gray-200" 
                />
              ) : (
                <PiUser />
              )
            } 
            label="Profile" 
            onClick={() => navigate("/profile")} 
          />
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium mt-1">
            <PiSignOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 transition-all duration-300">

        {/* Top Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome back, Dr. {userInfo?.first_name || "Doctor"} 👋
            </h1>
            <p className="text-sm text-gray-500 mt-1">Here is your daily activity overview</p>
            <p className="text-xs font-bold text-[#1D7D4B] mt-1">
              Call Queue: {doctorQueueInfo?.queue_length || 0} waiting
            </p>
          </div>

          <div className="flex items-center gap-4 mt-4 md:mt-0 relative">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative transition-colors"
              >
                <PiBell size={24} />
                {pendingRequests.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                    {pendingRequests.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  <div className="p-3 bg-gray-50 border-b border-gray-100 font-bold text-gray-700 flex justify-between items-center">
                    Appointment Requests
                    <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">{pendingRequests.length} New</span>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {pendingRequests.length === 0 ? (
                      <p className="p-4 text-center text-sm text-gray-500">No new requests.</p>
                    ) : (
                      pendingRequests.map(req => (
                        <div key={req.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-sm font-bold text-gray-800">{req.patient_first_name} {req.patient_last_name}</p>
                              <p className="text-xs text-gray-500">{formatDate(req.date_time)} at {formatTime(req.date_time)}</p>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 mb-3 bg-gray-100 p-2 rounded-md italic">"{req.symptoms || "No specific reason provided."}"</p>

                          <div className="flex gap-2">
                            <button onClick={() => handleAppointmentAction(req.id, 'approve')} className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1">
                              <PiCheck /> Approve
                            </button>
                            <button onClick={() => handleAppointmentAction(req.id, 'reject')} className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1">
                              <PiX /> Reject
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ✅ FIXED TOP RIGHT PROFILE BUTTON */}
            <button 
              onClick={() => navigate("/profile")} 
              className="flex items-center gap-3 pl-4 border-l border-gray-200 hover:opacity-75 transition-opacity text-left cursor-pointer focus:outline-none"
              title="Go to Profile"
            >
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-800">{userInfo?.first_name} {userInfo?.last_name}</p>
                <p className="text-xs text-gray-500">{userInfo?.specialization || "General"}</p>
              </div>
              <div className="w-10 h-10 bg-[#1D7D4B] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-md shadow-green-100 overflow-hidden border-2 border-white">
                {userInfo?.profile_pic ? (
                  <img 
                    src={userInfo.profile_pic.startsWith('http') ? userInfo.profile_pic : `${BASE_URL}${userInfo.profile_pic}`} 
                    alt="Profile" 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  userInfo?.first_name?.charAt(0) || "D"
                )}
              </div>
            </button>
          </div>
        </header>

        {/* ✅ DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <div className="animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard icon={<PiUsersThree className="text-blue-600" />} title="Total Patients" value={stats.totalPatients || patients?.length || 0} trend="All time" color="bg-blue-50" />
              <StatCard icon={<PiCalendarCheck className="text-purple-600" />} title="Today's Appointments" value={stats.appointmentsToday} trend="Paid & Confirmed" color="bg-purple-50" />
              <StatCard icon={<PiFirstAidKit className="text-green-600" />} title="Pending Requests" value={pendingRequests.length} trend="Requires Action" color="bg-green-50" />
              <StatCard icon={<PiChartPieSlice className="text-orange-600" />} title="Completed Cases" value={stats.completedCases} trend="All time" color="bg-orange-50" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Confirmed Appointments Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[500px]">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <PiCalendarCheck className="text-blue-600" /> Confirmed Appointments
                  </h2>
                </div>
                <div className="p-4 flex-1 overflow-y-auto">
                  {confirmedApts.length > 0 ? (
                    <div className="space-y-4">
                      {confirmedApts.map((apt) => (
                        <div key={apt.id} className="p-4 bg-white border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-md transition-all">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg uppercase">
                                {apt.patient_first_name?.charAt(0) || "P"}
                              </div>
                              <div>
                                <h4 className="font-bold text-gray-800 text-base">
                                  {apt.patient_first_name} {apt.patient_last_name}
                                </h4>
                                <p className={`text-[10px] px-2 py-0.5 rounded-full inline-block mt-1 font-bold tracking-wide ${apt.payment_status === "pending" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                                  {apt.payment_status === "pending" ? "PAYMENT VERIFYING" : "PAID ✓"}
                                </p>
                                <p className={`text-[10px] mt-1 font-bold ${patientPresenceMap[String(apt?.patient_id || apt?.patient)] ? "text-green-600" : "text-gray-500"}`}>
                                  {patientPresenceMap[String(apt?.patient_id || apt?.patient)] ? "Patient Online" : "Patient Offline"}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-base font-bold text-gray-800">{formatTime(apt.date_time)}</p>
                              <p className="text-xs text-gray-500 font-medium">{formatDate(apt.date_time)}</p>
                            </div>
                          </div>

                          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                            <button
                              onClick={() => handleOpenChat(apt)}
                              className="relative flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
                            >
                              <PiChatCircleText size={18} /> Chat
                              {unreadCounts[apt.id] > 0 && (
                                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-bounce shadow-md">
                                  {unreadCounts[apt.id]}
                                </span>
                              )}
                            </button>
                            <button
                              onClick={() => handleStartCall(apt)}
                              className="flex-1 bg-green-500 text-white hover:bg-green-600 font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm shadow-md shadow-green-200"
                            >
                              <PiVideoCamera size={18} /> Start Call
                            </button>
                          </div>

                          {/* ✅ CANCEL & RESCHEDULE ROW */}
                          <div className="flex gap-2 mt-2">
                            <button
                              onClick={() => setRescheduleApt(apt)}
                              className="flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors text-xs"
                            >
                              <PiCalendarCheck size={15} /> Reschedule
                            </button>
                            <button
                              onClick={() => handleDoctorCancelAppointment(apt.id)}
                              className="flex-1 bg-red-50 text-red-500 hover:bg-red-100 font-bold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors text-xs"
                            >
                              <PiXCircle size={15} /> Cancel
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                      <PiCalendarCheck size={40} className="mb-2 opacity-50" />
                      <p className="text-sm text-center">No confirmed appointments.<br />Check your notifications to approve pending requests.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[500px] justify-center items-center text-gray-400 p-6 text-center">
                <PiTrendUp size={60} className="mb-4 text-gray-300" />
                <p className="text-lg font-bold text-gray-500">More analytics coming soon</p>
                <p className="text-sm mt-2">AI-driven patient insights will appear here in the next update.</p>
              </div>
            </div>
          </div>
        )}

        {/* ✅ MY PATIENTS TAB */}
        {activeTab === "patients" && (
          <div className="animate-fade-in-up">
            <div className="bg-white rounded-2xl p-6 border shadow-sm min-h-[500px]">
              <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2 border-b pb-4">
                <PiUsersThree className="text-[#1D7D4B] text-2xl" /> My Patients Directory
              </h2>
              {patients && patients.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {patients.map((p, i) => (
                    <div key={i} className="p-4 border rounded-xl flex items-center justify-between bg-gray-50 hover:bg-white hover:border-green-200 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl uppercase overflow-hidden border-2 border-white shadow-sm">
                          {p.profile_pic ? (
                            <img src={p.profile_pic.startsWith('http') ? p.profile_pic : `${BASE_URL}${p.profile_pic}`} alt="P" className="w-full h-full object-cover" />
                          ) : (
                            p.first_name?.charAt(0)
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800 text-lg leading-none">{p.first_name} {p.last_name}</h4>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1.5">{p.email}</p>
                          <p className={`text-[10px] mt-1 font-bold ${patientPresenceMap[String(p.patient_id)] ? "text-green-600" : "text-gray-500"}`}>
                            {patientPresenceMap[String(p.patient_id)] ? "Online" : "Offline"}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenChat({
                          id: p.latest_appointment_id,
                          patient_first_name: p.first_name,
                          patient_last_name: p.last_name
                        })}
                        className="relative w-11 h-11 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        title="Open Patient History"
                      >
                        <PiChatCircleText size={22} />
                        {unreadCounts[p.latest_appointment_id] > 0 && (
                          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 rounded-full border border-white animate-bounce">
                            {unreadCounts[p.latest_appointment_id]}
                          </span>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <PiUsersThree size={60} className="opacity-10 mb-4" />
                  <p className="text-center font-bold uppercase tracking-widest text-xs">Directory is empty</p>
                  <p className="text-sm mt-1">Completed cases appear here.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ✅ APPOINTMENTS TAB */}
        {activeTab === "appointments" && (
          <div className="animate-fade-in-up">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">All Appointments History</h2>
              
              {allAppointments && allAppointments.length > 0 ? (
                <div className="space-y-4">
                  {allAppointments.map(apt => (
                    <div key={apt.id} className="p-4 border border-gray-100 rounded-xl flex justify-between items-center bg-gray-50 hover:bg-white hover:shadow-sm transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center font-bold">
                          {apt.patient_first_name?.charAt(0) || "P"}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800">{apt.patient_first_name} {apt.patient_last_name}</h4>
                          <p className="text-xs text-gray-500">
                            {formatDate(apt.date_time)} at {formatTime(apt.date_time)}
                          </p>
                        </div>
                      </div>
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700 border border-green-200' :
                          apt.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                            apt.status === 'completed' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                              'bg-red-100 text-red-700 border border-red-200'
                        }`}>
                        {apt.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  <PiCalendarCheck size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="font-bold text-gray-600">No appointment records found.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ✅ WALLET TAB (FIVERR STYLE) */}
        {activeTab === "wallet" && (
          <div className="animate-fade-in-up">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <PiWallet className="text-[#1D7D4B]" /> Earnings Overview
            </h2>

            {loadingWallet && !walletInfo ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-[#1D7D4B] border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* 4-COLUMN METRIC GRID */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Net Income</p>
                    <p className="text-2xl font-black text-gray-900">${walletInfo?.net_income || '0.00'}</p>
                  </div>
                  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Withdrawn</p>
                    <p className="text-2xl font-black text-gray-900">${walletInfo?.withdrawn_to_date || '0.00'}</p>
                  </div>
                  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2">Pending</p>
                    <p className="text-2xl font-black text-gray-900">${walletInfo?.pending_clearance || '0.00'}</p>
                  </div>
                  <div className="bg-[#1D7D4B]/5 p-6 rounded-xl border border-[#1D7D4B]/20 shadow-sm">
                    <p className="text-xs font-bold text-[#1D7D4B] uppercase mb-2">Available for Withdrawal</p>
                    <p className="text-2xl font-black text-[#1D7D4B]">${walletInfo?.available_for_withdrawal || '0.00'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* WITHDRAWAL HISTORY */}
                  <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                      <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <PiClock className="text-orange-600" /> Withdrawal History
                      </h3>
                      <button 
                        onClick={handleWithdrawRequest}
                        disabled={!payoutMethod || walletInfo?.available_for_withdrawal <= 0}
                        className="bg-[#1D7D4B] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[#155e38] transition-colors shadow-md disabled:opacity-50 disabled:grayscale"
                      >
                        <PiBank size={18} /> Withdraw Balance
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      {walletInfo?.withdrawal_history?.length > 0 ? (
                        <table className="w-full text-left">
                          <thead className="bg-gray-50/50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                            <tr>
                              <th className="p-4">Date</th>
                              <th className="p-4">Amount</th>
                              <th className="p-4">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {walletInfo.withdrawal_history.map(req => (
                              <tr key={req.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="p-4 text-sm text-gray-800 font-medium">{req.requested_at}</td>
                                <td className="p-4 text-sm font-bold text-gray-800">${req.amount}</td>
                                <td className="p-4 text-sm">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                    req.status === 'completed' ? 'bg-green-100 text-green-700' :
                                    req.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                    'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {req.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="p-10 text-center flex flex-col items-center justify-center">
                          <PiBank size={48} className="text-gray-200 mb-3" />
                          <h4 className="text-gray-500 font-bold">No History</h4>
                          <p className="text-xs text-gray-400 mt-1">Withdrawal history will appear here.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* MANAGE PAYOUT METHOD */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-fit">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                      <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <PiBank className="text-blue-600" /> Payout Method
                      </h3>
                    </div>
                    <div className="p-6">
                      {payoutMethod?.stripe_account_id ? (
                        <div className="space-y-4">
                          <div className={`p-4 rounded-xl border ${payoutMethod.charges_enabled ? 'bg-green-50 border-green-100' : 'bg-orange-50 border-orange-100'}`}>
                            <div className="flex items-center justify-between mb-2">
                              <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-5" />
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-black tracking-wider ${
                                payoutMethod.charges_enabled ? 'bg-green-600 text-white' : 'bg-orange-500 text-white'
                              }`}>
                                {payoutMethod.charges_enabled ? 'CONNECTED ✅' : 'PENDING ⚠️'}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-gray-800 truncate mb-1">ID: {payoutMethod.stripe_account_id}</p>
                            {!payoutMethod.charges_enabled && (
                              <p className="text-[10px] text-orange-700 font-medium leading-tight">Please complete your onboarding to enable withdrawals.</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={handleManagePayoutMethod}
                              className="flex-1 bg-white border border-gray-200 text-gray-700 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
                            >
                              <PiGear /> Manage in Stripe
                            </button>
                            <button 
                              onClick={handleDeletePayoutMethod}
                              className="w-11 bg-red-50 text-red-600 py-2.5 rounded-xl flex items-center justify-center hover:bg-red-100 transition-all"
                            >
                              <PiTrash size={18} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <PiPlus size={32} className="text-gray-300" />
                          </div>
                          <h4 className="font-bold text-gray-800 mb-2">No Payout Method</h4>
                          <p className="text-xs text-gray-500 mb-6">Connect your Stripe account to receive payouts directly to your bank.</p>
                          <button 
                            onClick={handleManagePayoutMethod}
                            className="w-full bg-[#1D7D4B] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#155e38] shadow-lg shadow-green-100 transition-all transform active:scale-95"
                          >
                            <PiBank size={20} /> Connect with Stripe
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ✅ DOCTOR CHAT MODAL WITH FILE UPLOAD */}
      {chatApt && (
        <div className="fixed bottom-0 right-4 sm:right-10 w-full sm:w-[400px] bg-white shadow-2xl rounded-t-2xl z-50 overflow-hidden flex flex-col h-[550px] border border-gray-200 animate-slide-in-up">
          <div className="bg-[#1D7D4B] p-4 flex justify-between items-center text-white">
            <div>
              <h3 className="font-bold">{chatApt.patient_first_name} {chatApt.patient_last_name}</h3>
              <p className="text-xs text-green-100">Chat</p>
            </div>
            <button onClick={() => setChatApt(null)} className="p-1 hover:bg-white/20 rounded transition-colors">
              <MdClose size={24} />
            </button>
          </div>

          <div className="flex-1 p-4 bg-gray-50 overflow-y-auto space-y-4 flex flex-col">
            {chatMessages.length === 0 && (
              <p className="text-center text-xs text-gray-400 my-4">No messages yet.</p>
            )}
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${msg.sender_type === "doctor"
                  ? "bg-[#1D7D4B] text-white self-end rounded-br-none"
                  : "bg-white border border-gray-200 text-gray-800 self-start rounded-bl-none"
                }`}>
                {msg.text && <p className="mb-1">{msg.text}</p>}

                {msg.attachment && (
                  <div className="mt-2 bg-black/10 rounded-lg p-1">
                    {msg.attachment.match(/\.(jpeg|jpg|gif|png|webp)$/i) ? (
                      <a href={msg.attachment.startsWith('http') ? msg.attachment : `${BASE_URL}${msg.attachment}`} target="_blank" rel="noreferrer">
                        <img src={msg.attachment.startsWith('http') ? msg.attachment : `${BASE_URL}${msg.attachment}`} alt="Attachment" className="max-w-full h-auto rounded-md border border-white/20 hover:opacity-90" />
                      </a>
                    ) : (
                      <a href={msg.attachment.startsWith('http') ? msg.attachment : `${BASE_URL}${msg.attachment}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-2 hover:bg-black/5 rounded-md transition-colors">
                        <PiFile size={24} />
                        <span className="underline text-xs truncate max-w-[150px]">View Document</span>
                      </a>
                    )}
                  </div>
                )}

                <span className={`text-[10px] mt-1 block ${msg.sender_type === "doctor" ? "text-right text-green-200" : "text-gray-400"}`}>
                  {msg.time}
                </span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
            <button type="button" onClick={() => fileInputRef.current.click()} className="p-2 text-gray-400 hover:text-[#1D7D4B] transition-colors rounded-full hover:bg-gray-100 shrink-0">
              <PiPaperclip size={22} />
            </button>
            <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setSelectedFile(e.target.files[0])} />

            <div className="flex-1 relative flex items-center bg-gray-100 rounded-full pr-1">
              {selectedFile && (
                <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 ml-2 rounded-full text-[10px] font-bold shrink-0 max-w-[80px]">
                  {selectedFile.type.startsWith('image/') ? <PiImage /> : <PiFile />}
                  <span className="truncate">{selectedFile.name}</span>
                  <button type="button" onClick={() => setSelectedFile(null)} className="ml-1 hover:text-red-500"><MdClose /></button>
                </div>
              )}
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={selectedFile ? "Add message..." : "Type a message..."}
                className="flex-1 bg-transparent px-3 py-2 outline-none text-sm w-full"
              />
            </div>

            <button type="submit" className="w-10 h-10 shrink-0 bg-[#1D7D4B] text-white rounded-full flex justify-center items-center hover:bg-[#155e38] transition-colors shadow-md">
              <PiPaperPlaneRight size={18} />
            </button>
          </form>
        </div>
      )}

      {/* ✅ DOCTOR VIDEO CALL MODAL */}
      {callApt && (
        <div className="fixed inset-0 bg-black z-[100] flex flex-col">
          <div className="p-4 bg-gray-900 text-white flex justify-between items-center shadow-lg relative z-10 shrink-0 h-[76px]">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                Consultation Call
              </h2>
              <p className="text-gray-400 text-sm">Patient: {callApt.patient_first_name} {callApt.patient_last_name}</p>
            </div>
            <button
              onClick={handleEndCall}
              className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-full text-white font-bold flex items-center gap-2 shadow-lg shadow-red-900/50 transition-all hover:scale-105"
            >
              <PiPhoneDisconnect size={20} /> End Call
            </button>
          </div>
          <div className="flex-1 w-full h-[calc(100vh-76px)] flex bg-black">
            {/* JITSI MEETING (70%) */}
            <div className="w-[70%] h-full relative">
              <JitsiMeeting
                domain="meet.jit.si"
                roomName={`MedTag_Consultation_Room_${callApt.id}`}
                configOverwrite={{ startWithAudioMuted: false, startWithVideoMuted: false }}
                interfaceConfigOverwrite={{ DISABLE_JOIN_LEAVE_NOTIFICATIONS: true }}
                userInfo={{ displayName: `Dr. ${userInfo?.first_name} ${userInfo?.last_name}` }}
                onApiReady={(externalApi) => {
                  externalApi.addListener('videoConferenceLeft', () => {
                    handleEndCall();
                  });
                }}
                getIFrameRef={(iframeRef) => {
                  iframeRef.style.height = '100%';
                  iframeRef.style.width = '100%';
                  iframeRef.style.border = 'none';
                  iframeRef.style.position = 'absolute';
                  iframeRef.style.top = '0';
                  iframeRef.style.left = '0';
                }}
              />
            </div>

            {/* NOTES & PRESCRIPTION PANEL (30%) */}
            <div className="w-[30%] h-full bg-white flex flex-col border-l border-gray-200">
              <div className="p-4 bg-gray-50 border-b border-gray-200 shadow-sm shrink-0">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <PiFirstAidKit className="text-[#1D7D4B] text-xl" /> Consultation Records
                </h3>
                <p className="text-xs text-gray-500 mt-1">Changes are automatically linked to the appointment.</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Clinical Notes */}
                <div className="flex flex-col h-1/2 min-h-[250px]">
                  <label className="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">
                    Clinical Notes (Private)
                  </label>
                  <textarea
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Enter private observations, symptoms, diagnosis..."
                    className="flex-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#1D7D4B] focus:ring-2 focus:ring-green-100 resize-none text-sm bg-gray-50 text-gray-800"
                  />
                </div>

                {/* E-Prescription */}
                <div className="flex flex-col h-1/2 min-h-[250px]">
                  <label className="inline-grid text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider items-center gap-1">
                    E-Prescription <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full ml-1 normal-case font-bold">Shared with Patient</span>
                  </label>
                  <textarea
                    value={prescription}
                    onChange={(e) => setPrescription(e.target.value)}
                    placeholder="Enter prescribed medications, dosage, instructions..."
                    className="flex-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none text-sm bg-blue-50/30 text-gray-800"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-4 bg-gray-50 border-t border-gray-200 shrink-0">
                <button
                  onClick={handleSaveRecords}
                  disabled={savingNotes}
                  className="w-full bg-[#1D7D4B] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-[#155e38] transition-colors shadow-md disabled:opacity-50"
                >
                  {savingNotes ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <PiCheckCircle size={20} />
                  )}
                  {savingNotes ? "Saving..." : "Save Records"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ DOCTOR RESCHEDULE MODAL */}
      {rescheduleApt && (
        <DoctorRescheduleModal
          apt={rescheduleApt}
          onClose={() => setRescheduleApt(null)}
          onConfirm={handleDoctorReschedule}
        />
      )}
    </div>
  );
};

// ==========================================
// DOCTOR RESCHEDULE MODAL
// ==========================================
function DoctorRescheduleModal({ apt, onClose, onConfirm }) {
  const [newDateTime, setNewDateTime] = useState("");

  const handleConfirm = () => {
    if (!newDateTime) {
      Swal.fire({ icon: 'warning', text: 'Please select a new date and time.' });
      return;
    }
    onConfirm(apt.id, newDateTime);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <PiCalendarCheck className="text-blue-600" size={22} /> Propose New Time
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <PiX size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-xl border border-blue-100">
            <div className="w-10 h-10 bg-blue-200 text-blue-700 rounded-full flex items-center justify-center font-bold text-lg">
              {apt.patient_first_name?.charAt(0) || "P"}
            </div>
            <div>
              <p className="font-bold text-gray-900">{apt.patient_first_name} {apt.patient_last_name}</p>
              <p className="text-xs text-blue-700 font-bold mt-0.5">
                Current: {new Date(apt.date_time).toLocaleDateString()} at{' '}
                {new Date(apt.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">New Date & Time</label>
            <input
              type="datetime-local"
              value={newDateTime}
              onChange={e => setNewDateTime(e.target.value)}
              min={new Date().toISOString().slice(0, 16)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-[#1D7D4B] focus:ring-2 focus:ring-green-100 text-sm"
            />
          </div>

          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg p-3">
            ⚠️ Rescheduling will reset the appointment to <strong>Pending</strong>. The patient will need to re-confirm with the doctor.
          </p>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-gray-500 font-bold hover:bg-gray-200 transition-colors">Cancel</button>
          <button
            onClick={handleConfirm}
            disabled={!newDateTime}
            className="px-6 py-2.5 rounded-xl bg-[#1D7D4B] text-white font-bold hover:bg-[#155e38] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PiCheckCircle size={18} /> Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;

const SidebarItem = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${active ? "bg-[#1D7D4B] text-white shadow-md shadow-green-200" : "text-gray-600 hover:bg-green-50 hover:text-[#1D7D4B]"
      }`}
  >
    <span className={`text-xl flex items-center justify-center ${active ? "text-white" : "text-gray-400 group-hover:text-[#1D7D4B]"}`}>{icon}</span>
    <span>{label}</span>
  </button>
);

const StatCard = ({ icon, title, value, trend, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color}`}><span className="text-2xl">{icon}</span></div>
      <span className="text-[10px] font-bold text-gray-500 bg-gray-50 border border-gray-100 px-2 py-1 rounded-md uppercase tracking-wider">{trend}</span>
    </div>
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-3xl font-[900] text-gray-800 mt-1 tracking-tight">{value || 0}</p>
  </div>
);