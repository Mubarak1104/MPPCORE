// AuthGuard.js
import React from "react";
import { Navigate } from "react-router-dom";

// Replace 'YOUR_TOKEN_KEY' with the key your app uses to store the token.
const AuthGuard = ({ children }) => {
  const token = sessionStorage.getItem("YOUR_TOKEN_KEY");

  // If no token is found, redirect to the login page.
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Otherwise, show the protected content.
  return children;
};

export default AuthGuard;
