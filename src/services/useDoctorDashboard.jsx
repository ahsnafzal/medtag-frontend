import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { getAccessToken } from "../storage/storage";

const useDoctorDashboard = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [stats, setStats] = useState({
    totalPatients: 0,
    appointmentsToday: 0,
    pendingReports: 0,
    completedCases: 0,
  });

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    const token = getAccessToken();
    if (!token) return;

    setLoading(true);
    try {
      // 1. Fetch Appointments (We derive most stats from this to save API calls)
      const appointmentsRes = await axios.get(`${BASE_URL}/api/appointments/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 2. Fetch Patients
      const patientsRes = await axios.get(`${BASE_URL}/api/patients/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const allAppointments = appointmentsRes.data || [];
      const allPatients = patientsRes.data || [];

      // --- CALCULATE STATS LOCALLY ---
      // (Ideally, backend should provide a /stats/ endpoint, but we can calculate from lists for now)
      
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

      const todayApps = allAppointments.filter(app => 
        app.date_time && app.date_time.startsWith(today)
      );

      const pendingApps = allAppointments.filter(app => app.status === 'pending');
      const completedApps = allAppointments.filter(app => app.status === 'completed');

      setStats({
        totalPatients: allPatients.length,
        appointmentsToday: todayApps.length,
        pendingReports: pendingApps.length, // Using pending appointments as proxy for reports
        completedCases: completedApps.length,
      });

      // --- FORMAT DATA FOR UI ---
      
      // Sort appointments by date (newest first)
      const sortedAppointments = [...allAppointments].sort((a, b) => 
        new Date(b.date_time) - new Date(a.date_time)
      );

      setAppointments(sortedAppointments);
      setPatients(allPatients);
      setLoading(false);

    } catch (err) {
      console.error("Dashboard Error:", err);
      setError("Failed to load dashboard data");
      setLoading(false);
    }
  }, [BASE_URL]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return { loading, error, stats, appointments, patients, refetch: fetchDashboardData };
};

export default useDoctorDashboard;