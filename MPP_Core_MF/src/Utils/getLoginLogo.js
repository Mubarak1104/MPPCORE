/*Author: Mubarak R
Date:09/07/2025
Description:-Dynamic Binding User Login Logo in UI
Ticket: MPPL-223
*/


import React from "react";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";

// Simple in-memory cache and flags
let cachedLogoData = null;
let hasShownEmptyWarning = false;
let hasShownError = false;

export const fetchLogoData = async () => {
  if (cachedLogoData) return cachedLogoData;

  try {
    const response = await fetch(
      `${process.env.REACT_APP_DYNAMIC_LOGO_API_URL}Logo/GetProductLogoDetails`
    );

    const data = await response.json();

    if (Array.isArray(data)) {
      if (data.length > 0) {
        cachedLogoData = data[0];
        return cachedLogoData;
      } else if (!hasShownEmptyWarning) {
        hasShownEmptyWarning = true;
        NotificationManager.warning("Empty data from logo API.", "Product Logo Details");
      }
    } else if (typeof data === "object" && data !== null) {
      cachedLogoData = data;
      return cachedLogoData;
    } else if (!hasShownEmptyWarning) {
      hasShownEmptyWarning = true;
      NotificationManager.warning("Empty data from logo API.", "Product Logo Details");
    }
  } catch (err) {
    if (!hasShownError) {
      hasShownError = true;
      NotificationManager.error("Failed to process request", "Product Logo Details");
    }
  }

  return null;
};

export const getLoginLogo = async () => {
  const logoData = await fetchLogoData();
  return logoData?.LogoIcon || "";
};

export const getSidebarLogin = async () => {
  const logoData = await fetchLogoData();
  return logoData?.LoginImage || "";
};

 <NotificationContainer />


