import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getAccessToken } from "../storage/storage";


const PrivateRoute = () => {
  const token = getAccessToken();
  
  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  // If token exists, render the child routes
  return <Outlet />;
};

export default PrivateRoute;