import axios from "axios";
import Swal from "sweetalert2";
import { getAccessToken } from "../storage/storage";
import { useContext, useState } from "react";
import GlobalContext from "../context/GlobalContext";

function useEditProfile() {
  const token = getAccessToken();
  const { setUserInfo } = useContext(GlobalContext);
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [loading, setLoading] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const EditProfile = async (payload) => {
    setLoading(true);
    await axios
      .put(`${BASE_URL}/api/profile/`, payload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        setUserInfo(response.data.data);
        setLoading(false);
        if (showMessage) {
          Swal.fire({
            icon: "success",
            text: response.data.message,
            customClass: {
              confirmButton: "custom-green-button"
            }
          });
        }
      })
      .catch((error) => {
        setLoading(false);
        Swal.fire({
          icon: "error",
          text:
            error?.response?.data?.message ||
            "Oops! Something went wrong on our end. Please give us a moment to fix it. Feel free to try again later",
          customClass: {
            confirmButton: "custom-red-button"
          }
        });
      });
  };
  return { EditProfile, loading, setShowMessage };
}
export default useEditProfile;
