import axios from "axios";
import Swal from "sweetalert2";
import {
  getAccessToken,
  removeAccessToken,
  removeRefreshToken
} from "../storage/storage";
import { useState } from "react";

function useDeleteProfile() {
  const token = getAccessToken();
  const BASE_URL = process.env.REACT_APP_BASE_URL;
  const [loading, setLoading] = useState(false);

  const DeleteProfile = async (payload) => {
    setLoading(true);
    await axios
      .delete(`${BASE_URL}/api/profile/`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        setLoading(false);
        removeAccessToken();
        removeRefreshToken();
        window.location.href = "/";
        Swal.fire({
          icon: "success",
          text: response.data.message,
          customClass: {
            confirmButton: "custom-green-button"
          }
        });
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
  return { DeleteProfile };
}
export default useDeleteProfile;
