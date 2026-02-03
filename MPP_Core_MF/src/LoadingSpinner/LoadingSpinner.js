import React from "react";
import "./LoadingSpinner.css";

export default function LoadingSpinner() {
  return (
   
      <div className="spinner-container modal">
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
}
