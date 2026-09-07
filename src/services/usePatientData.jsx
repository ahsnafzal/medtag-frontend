import { useState, useEffect, useContext, useMemo, useCallback } from "react";
import axios from "axios"; 
import Swal from "sweetalert2";
import GlobalContext from "../context/GlobalContext";
import { getAccessToken } from "../storage/storage"; 

const usePatientData = (refreshSignal = 0) => {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const { userInfo } = useContext(GlobalContext);
  
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]); // ✅ New state for appointments
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch Doctors
      const docResponse = await axios.get(`${BASE_URL}/api/doctors/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDoctors(docResponse.data);

      // ✅ Fetch Patient's Appointments
      const apptResponse = await axios.get(`${BASE_URL}/api/patient/appointments/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(apptResponse.data);

    } catch (error) {
      console.error("Error fetching patient data:", error);
    } finally {
      setLoading(false);
    }
  }, [BASE_URL]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshSignal]);

  // ✅ Process Payment Function
  const processPayment = async (appointmentId, method) => {
    const token = getAccessToken();
    try {
      Swal.fire({ title: 'Processing Payment...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      
      await axios.post(`${BASE_URL}/api/appointments/${appointmentId}/pay/`, { method }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      await Swal.fire({ icon: 'success', title: 'Payment Successful!', text: `Paid via ${method}. Your appointment is confirmed.` });
      fetchData(); // Refresh list to remove notification
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Payment Failed', text: 'Something went wrong.' });
    }
  };

  const calculateAge = (dob) => {
    if (!dob) return "N/A";
    const difference = Date.now() - new Date(dob).getTime();
    return Math.abs(new Date(difference).getUTCFullYear() - 1970);
  };

  const patientProfile = useMemo(() => {
    if (!userInfo) return null;
    return { ...userInfo, age: calculateAge(userInfo?.birthday || userInfo?.date_of_birth) };
  }, [userInfo]);

  return { patientProfile, doctors, appointments, loading, processPayment };
};

export default usePatientData;