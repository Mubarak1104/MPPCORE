// src/ClearStorage.js
import { useEffect } from "react";

const ClearStorage = () => {
  useEffect(() => {
   
    // Clear sessionStorage to remove any stored tokens.
    sessionStorage.clear();
  }, []);

  return null; // This component renders nothing.
};

export default ClearStorage;
