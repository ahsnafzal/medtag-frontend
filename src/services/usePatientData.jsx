import { useState, useEffect, useContext, useMemo } from "react";
import axios from "axios"; // Import Axios
import GlobalContext from "../context/GlobalContext";
import { getAccessToken } from "../storage/storage"; // Needed for Auth

const usePatientData = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const { userInfo } = useContext(GlobalContext);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      const token = getAccessToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // ✅ FETCH REAL DOCTORS FROM DB
        const response = await axios.get(`${BASE_URL}/api/doctors/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDoctors(response.data);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        // Optional: Set doctors to empty array on error to prevent crashes
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [BASE_URL]);

  // Calculate Age
  const calculateAge = (dob) => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    const difference = Date.now() - birthDate.getTime();
    const ageDt = new Date(difference);
    return Math.abs(ageDt.getUTCFullYear() - 1970);
  };

  const patientProfile = useMemo(() => {
    if (!userInfo) return null;
    return {
      ...userInfo,
      age: calculateAge(userInfo?.birthday || userInfo?.date_of_birth),
    };
  }, [userInfo]);

  return {
    patientProfile,
    doctors,
    loading
  };
};

export default usePatientData;