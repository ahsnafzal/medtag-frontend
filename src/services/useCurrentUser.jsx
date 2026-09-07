import axios from "axios";
import { useContext, useState } from "react";
import GlobalContext from "../context/GlobalContext";
import { removeAccessToken, removeRefreshToken } from "../storage/storage";

const useCurrentUser = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  // Get userInfo from context so we can return it as 'currentUser'
  const { userInfo, setUserInfo, setUpdateResponse } = useContext(GlobalContext);
  const [loading, setLoading] = useState(false);

  const getCurrentUser = async (token) => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/profile/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (setUpdateResponse) {
        setUpdateResponse(false);
      }

      setUserInfo(response.data);
      setLoading(false);

    } catch (error) {
      console.error("Failed to fetch user:", error);
      setLoading(false);
      setUserInfo(null); // Critical: Clear user so Routing knows to redirect

      if (error?.response?.status === 401) {
        removeAccessToken();
        removeRefreshToken();
        // Routing.jsx will handle the redirect when it detects currentUser is null
      }
    }
  };

  // Return 'userInfo' aliased as 'currentUser' to match Routing.jsx expectations
  return { loading, getCurrentUser, currentUser: userInfo };
};

export default useCurrentUser;