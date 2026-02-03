import React from "react";
import "./loadingSpinnerFunc.css";

const LoadingSpinnerFunc = ({ show }) => {
    if (!show) return null; // Don't render if show is false
  return (
    <div className="spinner-container">
      <div className="loader">
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__bar"></div>
        <div className="loader__ball"></div>
      </div>
    </div>
  );
};

export default LoadingSpinnerFunc;