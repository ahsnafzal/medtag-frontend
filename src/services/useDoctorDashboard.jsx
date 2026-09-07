import { useState, useEffect } from "react";
import axios from "axios";
import { getAccessToken } from "../storage/storage";

const useDoctorDashboard = (refreshSignal = 0) => {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const [loading, setLoading] = useState(true);
  
  const [stats, setStats] = useState({ 
    totalPatients: 0, 
    appointmentsToday: 0, 
    pendingReports: 0, 
    completedCases: 0 
  });
  const [appointments, setAppointments] = useState([]); // Confirmed upcoming
  const [allAppointments, setAllAppointments] = useState([]); // ✅ ADDED: Full History
  const [notifications, setNotifications] = useState([]); // Pending requests
  const [patients, setPatients] = useState([]); 

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const token = getAccessToken();
        
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await axios.get(`${BASE_URL}/api/doctor/dashboard/`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = response.data;
        
        if (data.statistics) setStats(data.statistics);
        if (data.upcomingAppointments) setAppointments(data.upcomingAppointments);
        if (data.notifications) setNotifications(data.notifications); 
        if (data.patients) setPatients(data.patients);
        if (data.allAppointments) setAllAppointments(data.allAppointments); // ✅ Catching full history

      } catch (error) {
        console.error("Error fetching doctor dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [BASE_URL, refreshSignal]);

  return { loading, stats, appointments, allAppointments, patients, notifications };
};

export default useDoctorDashboard;