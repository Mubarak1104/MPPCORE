import React from "react";
import ChangePasswordModal from "./ChangePasswordModal";
import { useLocation, useNavigate } from "react-router-dom";
const URLPassword = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const showModal = location.state?.changePasswordModal || false;
    const credentials = location.state?.Credentials || {};
  return (

    <div>
    {/* {showModal && ( */}
      <ChangePasswordModal
        show={true}
        handleClose={() => navigate("/")}
        Credentials={credentials}
      />
    {/* )} */}
  </div>
  );
};

export default URLPassword;
