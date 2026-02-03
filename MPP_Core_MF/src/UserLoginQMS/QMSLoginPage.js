/*
Author: Arun
Date: 2-04-225
Description:
- For License view screen - Added functionality to navigate to License view page if Liceseview is true
Ticket: MPPL- 124
Author: Arun
Date: 16-04-25
Description:
- For singlelogon using signalr - remove the duplicate tab detection
Ticket: MPPL- 173

*/
import React, { useState,useEffect,useRef,useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchLoginSettingsList } from "../redux/UserLoginSlice";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { login } from "../redux/authSlice";
import { AddCredentials } from "../redux/TemplateSlice";
import PropTypes from "prop-types";
import "./QMSLoginPage.css";
// import Logo from "./RadiantProNewLogo.png";

import swal from "sweetalert2";
import ForgotPassword from "./ForgotPassword";
// import Logo from "./RadiantProNewLogo.png";
import ChangePasswordModal from "./ChangePasswordModal";

import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import axios from "axios";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../authConfig";
import { UserCountContext } from "../UserCountContext";
import { getLoginLogo, getSidebarLogin } from "../Utils/getLoginLogo";

import { LicenseConfirmation } from "../ConfirmationBox/LicenseConfirmation";

import { startConnection } from "../HelperFuctions/ConnectionHub";



window.Swal = swal;
const swalWithBootstrapButtons = swal.mixin({
  customClass: {
    confirmButton: "btn btn-success",
    denyButton: "btn btn-danger",
  },
  buttonsStyling: false,
});
//console.log ("loginRequest",loginRequest)
const remoteLicenseView = process.env.REACT_REMOTE_APP;
const isLicenseProject = process.env.REACT_HAS_LICENSEPROJECT;

 
const QMSLoginPage = ({ setToken }) => {
  const [dynamicLogo, setDynamicLogo] = useState("");
 const [dynamicSideBar, setDynamicSidebarLogo] = useState("");
   const navigate = useNavigate();
   const modalRef = useRef(false);
   const dispatch = useDispatch();
   const [modalKey, setModalKey] = useState(0); // Key to force re-render
   const userCount = useContext(UserCountContext); // Get live user count from Context
   const { LoginSettingsList, Loading } = useSelector((state) => state.loginSettingsList);
  const { instance } = useMsal();
  const [configurationValue,setConfigurationValue]=useState(0);
  const [domainName, setDomainName] = useState("");
  const [userData, setUserData] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [changePasswordModal, setChangePasswordModal] = useState(null);
  const [isForgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [loggedUserCount, setLoggedUserCount] = useState(1);

// console.log("startConnection",startConnection)
  

  const [showLicenseModal, setShowLicenseModal] = useState(false);

  useEffect(() => {
    const loadLogos = async () => {
      const logoImage = await getLoginLogo();
      const sidebarImage = await getSidebarLogin();
      setDynamicLogo(logoImage);
      setDynamicSidebarLogo(sidebarImage);
    };

    loadLogos();
  }, []);
  
  useEffect(() => {
    if(remoteLicenseView!=="true"){
    dispatch(fetchLoginSettingsList());}
  }, [dispatch]);
 
  let showChangePasswordClose = () => setChangePasswordModal(false);
 
  useEffect(() => {
    console.log("changePasswordModal updated:", changePasswordModal);
  }, [changePasswordModal]); // This should log whenever state changes

  const showChangePassword = () => {
    setChangePasswordModal(true);
    //setChangePasswordModal(false); // Reset before opening
    // setTimeout(() => {
    //   setChangePasswordModal(true);
    //   setModalKey((prevKey) => prevKey + 1); // Force re-render
    // }, 0);
  };
  
 

   useEffect(() => {
      if (LoginSettingsList && remoteLicenseView!=="true") {
          setConfigurationValue(LoginSettingsList[0]?.ConfigurationValue)
          setDomainName(LoginSettingsList[0]?.Domain)
      }
    }, [LoginSettingsList,Loading ]);

    const ConfirmChangePopup = (Tmsg,Credentials) => {
      var onemsg = Tmsg;
      swal
        .fire({
          title: "Confirmation",
          text: onemsg + " Do You want to Change Password ?",
          showDenyButton: true,
          confirmButtonColor: "#65c069",
          denyButtonColor: "#669aef",
          confirmButtonText: "Yes",
          denyButtonText: `No, Continue`,
          allowOutsideClick: false,
          allowEscapeKey: false,
        })
        .then((result) => {
          if (result.isConfirmed) {
            navigate("/ChangePassword", { state: { changePasswordModal: true, Credentials } });
          } else if (result.isDenied) {
            navigate('/');
          }
        });
    };
  
    const ConfirmOkPopup = (Tmsg,Credentials) => {
      swal
        .fire({
          title: "Do You want to Change Password ?",
          confirmButtonColor: "#65c069",
          confirmButtonText: "Yes",
          allowOutsideClick: false,
          allowEscapeKey: false,
        })
        .then((result) => {
          if (result.isConfirmed) {
            navigate("/ChangePassword", { state: { changePasswordModal: true, Credentials } });
          } else {
            navigate('/');
          }
        });
    };

    const LicenseOkPopup = (title = "Confirmation", message = "") => {
      swal.fire({
        title: `<strong>${title}</strong>`,
        html: message,
        icon: "warning",
        confirmButtonColor: "#65c069",
        confirmButtonText: "Ok",
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/');
        }
      });
    };

  // Validation schema using Yup
  const validationSchema = Yup.object().shape({
    username: Yup.string().required("Username/Email is required"),
    password: Yup.string().required("Password is required"),
  });
 
  useEffect(() => {
    if(configurationValue == 1 && remoteLicenseView !== "true"){
    const checkSession = async () => {
        const accounts = instance.getAllAccounts();
        if (accounts.length > 0) {
            try {
                const silentToken = await instance.acquireTokenSilent({
                    scopes: ["openid", "profile", "User.Read"],
                    account: accounts[0],
                });
                //console.log ("Auto-logged in with token:", silentToken);
                // Proceed with your login flow
            } catch (error) {
                console.warn("Silent token acquisition failed on load:", error);
            }
        }
    };
 
    checkSession();
  }
}, []);
async function fetchUserCount(data) {
  try {
    const response = await fetch(
      `${process.env.REACT_APP_WEB_API_URL}UserManagement/count`,
      {
        method: "GET",
        headers: {
          Authorization: "Bearer " + data.token,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    // console.log("User count:", result?.ConnectedUserCount);
    setLoggedUserCount(result?.ConnectedUserCount + 1);


    return result;
  } catch (error) {
    console.error("Failed to fetch user count:", error);
    return null;
  }
}


const ApplicationhandleSubmit = async (values, { setSubmitting }) => {
  window.history.replaceState(null, '', '/');
  const ipResponse = await fetch("https://api4.ipify.org?format=json");
      const ipData = await ipResponse.json();
      const systemIPAddress = ipData.ip; // Get system's IP
  try {
    const response = await fetch(
      process.env.REACT_APP_LOGIN_API_URL,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          UserName: values.username,
          Password: values.password,
          IPAddress:systemIPAddress
        }),
      }
    );
 
    const data = await response.json();
    var Tmsg = data.Message;
    if (data.StatusCode === 1) {
      fetchUserCount(data)
      const HasLicense=process.env.REACT_HAS_LICENSEPROJECT;
      
      if(HasLicense=="false")
      {
        LicenseValidatorSubmit(data);
      }else{
        setToken(data);
        dispatch(login());
        sessionStorage.setItem('token', JSON.stringify(data));
        dispatch(AddCredentials(data));
        navigate("/");

      }
      // sessionStorage.setItem("MPPCoreREACT_APP_WEB_API_URL", process.env.REACT_APP_WEB_API_URL);
      // setToken(data);
      // console.log("ConfirmOkPopup",data)
      // dispatch(login());
      // sessionStorage.setItem('token', JSON.stringify(data));
      // dispatch(AddCredentials(data));
      // navigate('/');
    } else if(data.StatusCode == 0) {
      //setIsLoading(false);
      NotificationManager.error(data.Message, "Failed");
    } else if (data.StatusCode == -1) {
      setToken(data);
      var credentials = data;
      ConfirmOkPopup(Tmsg,credentials);
    } else if (data.StatusCode == -2) {
      setToken(data);
      var credentials = data;
      ConfirmChangePopup(Tmsg,credentials);
    } else if (data.StatusCode == -3) {
      setToken(data);
      var credentials = data;
      ConfirmOkPopup(Tmsg,credentials);
      sessionStorage.setItem("token", JSON.stringify(token));
    }else {
      NotificationManager.error(data.Message, "Failed");
    }
  } catch (error) {
    NotificationManager.error("Login failed. Please try again.", "Error");
  } finally {
    setSubmitting(false);
  }
};
 
const LDAPhandleSubmit= async (values, { setSubmitting }) => {
  var FullName = `${values.username}@${domainName}`
  const ipResponse = await fetch("https://api4.ipify.org?format=json");
  const ipData = await ipResponse.json();
  const systemIPAddress = ipData.ip; // Get system's IP
  try {
      const accounts = instance.getAllAccounts();
      let idToken;
 
      // ✅ Step 1: Try acquiring token silently if user is already logged in
      if (accounts.length > 0) {
          try {
              const silentToken = await instance.acquireTokenSilent({
                  scopes: ["openid", "profile", "User.Read"],
                  account: accounts[0],
              });
              //console.log ("Silent Token:", silentToken);
              idToken = silentToken.idToken;
          } catch (error) {
              const loginResponse = await instance.loginPopup({
                  scopes: ["openid", "profile", "User.Read"],
              });
              idToken = loginResponse.idToken;
          }
      } else {
          // ✅ Step 2: Attempt silent SSO if no cached accounts
          try {
              const silentLoginResponse = await instance.ssoSilent({
                  scopes: ["openid", "profile", "User.Read"],
                  loginHint: FullName,
                  prompt: "none", // ✅ No password prompt if session exists
              });
            
              idToken = silentLoginResponse.idToken;
              
          } catch (ssoError) {
              console.warn("SSO failed, fallback to loginPopup:", ssoError);
              const loginResponse = await instance.loginPopup({
                  scopes: ["openid", "profile", "User.Read"],
                  loginHint: FullName,
              });
              idToken = loginResponse.idToken;
          }
      }
 
      if (idToken) {
          // ✅ No need for password here, only send the ID token
          const response = await fetch(process.env.REACT_APP_LOGIN_API_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                  UserName: FullName,
                  Password: values.password,
                  Token: idToken, // Send only the ID token
                  IPAddress:systemIPAddress
              }),
          });
 
          const data = await response.json();
          if (data.StatusCode === 1) {
              LicenseValidatorSubmit(data);
              // sessionStorage.setItem("MPPCoreREACT_APP_WEB_API_URL", process.env.REACT_APP_WEB_API_URL);
              // setToken(data);
              // dispatch(login());
              // sessionStorage.setItem('token', JSON.stringify(data));
              // dispatch(AddCredentials(data));
              // navigate('/');
          } else {
              NotificationManager.warning(data.Message, "User Login");
          }
      }
  } catch (error) {
      console.error("Azure login failed:", error);
      NotificationManager.error("Azure login failed. Please try again.", "Error");
  }
 
  setSubmitting(false);
};

const LicenseValidatorSubmit = async (License) => {
  if (License.token != null) {
    try {
      // Fetch system's public IP address
      const response = await fetch(
        `${process.env.REACT_APP_WEB_API_URL}LicenseValidator/ValidateLicenseDetails?ProductCodeStr=${License?.ProductCode}&VersionVal=${License?.Version}&FeatchDataContent=MaxConcurrentUser`,
          //`${process.env.REACT_APP_WEB_API_URL}LicenseValidator/ValidateLicenseDetails?ProductCodeStr=E-Log&VersionVal=1.0.0&FeatchDataContent=MaxConcurrentUser`,
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + License.token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}), // Send an empty JSON body if required
        }
      );
      const data = await response.json();


      if (!data || !data.result || Object.keys(data.result).length === 0) {
        setShowLicenseModal(true);
        return;
      }
      if (data.statusCode === 1) {
        const { ValidateLicense, MaxConcurrentUsers } = data.result || {};
        const currentUserCount = 10;
        const maxUsers = parseInt(MaxConcurrentUsers, 10);      
        let isLicenseDateValid = false;
        let isWithinUserLimit = false;
        let LicenseMsg = "";

     // ✅ License date validation
    if (ValidateLicense) {
      const { StartDate, EndDate } = ValidateLicense;
      if (StartDate!="" && EndDate!="") {
        const startDate = new Date(StartDate.split("/").reverse().join("-"));
        const endDate = new Date(EndDate.split("/").reverse().join("-"));
        const today = new Date();
  
        if (today >= startDate && today <= endDate) {
          isLicenseDateValid = true;
        } else if (today < startDate) {
          LicenseMsg = `Your license will be activated on ${StartDate}. Please check again after this date.`;
        } else if (today > endDate) {
          LicenseMsg = "Your license has expired.";
          isLicenseDateValid = false;

        }
      }else{
        isLicenseDateValid = true;

      }
    }
    // ✅ Concurrent users validation
    if (MaxConcurrentUsers) {
      if (loggedUserCount <= maxUsers) {
        isWithinUserLimit = true;
      } else {
        LicenseMsg = `Only a maximum of ${maxUsers} concurrent users can use this application.`;
        isWithinUserLimit = false;
      }
    }
  
            // ✅ Final decision
    if (isLicenseDateValid && isWithinUserLimit) {
      sessionStorage.setItem("MPPCoreREACT_APP_WEB_API_URL", process.env.REACT_APP_WEB_API_URL);
      setToken(License);
      dispatch(login());
      sessionStorage.setItem("token", JSON.stringify(License));
      dispatch(AddCredentials(License));
      navigate("/");
    } else {
      if(!isLicenseDateValid){
        const LicenseTitle = "License Expired";
        LicenseOkPopup(LicenseMsg,LicenseTitle || "License validation failed. Please contact your administrator.");
      }else{
      if(!isWithinUserLimit){
        const LicenseTitle = "Exceeded Concurrent User Limit";
      LicenseOkPopup(LicenseMsg,LicenseTitle || "Please contact your administrator.");
      }}
    }

      }
      else if (data.statusCode === 0){
        NotificationManager.warning(data.Message, "License Management");
      }else{
        NotificationManager.error(data.Message, "License Management");
      }
    } catch (error) {
      NotificationManager.error("Failed to fetch License Details","License Management");
    }
  } else {
    sessionStorage.clear();
    window.location.href = "/UserLogin";
  }
};


  return (
    <div className="login-page" style={{ display: remoteLicenseView === "true" ? "none" : "" }}>
      <div className="login-container">
        <div className="login-left">
          <img src={dynamicSideBar} alt="Sidebar Logo" className="login-image" />
        </div>
        <div className="login-right">
              <div className="login-scrollable">
          <div className="login-header">
            <img src={dynamicLogo} alt="Logo" className="imagelogo" />
          <h6 className="logoheader">Enter your credentials here</h6>
  </div>
          {/* Formik Form */}
          <Formik
            initialValues={{ username: "", password: "" }}
            validationSchema={validationSchema}
            onSubmit={configurationValue ==1 ? LDAPhandleSubmit:ApplicationhandleSubmit}
           
          >
            {({ isSubmitting,errors, touched,setFieldValue }) => (
              //console.log (errors,"errors"),
              <Form className="login-form">
                {/* Username Field */}
                <label>Username/Email</label>
                <Field
                  type="text"
                  name="username"
                  placeholder="Username/Email"
                  className={touched.username && errors.username ? "input-error" : ""}
                  autoComplete="off"
                />
 
                <ErrorMessage
                  name="username"
                  component="div"
                  className="error-message"
                />
 
                {/* Password Field */}
                <label>Password</label>
                <Field
                  type="password"
                  name="password"
                  placeholder="Password"
                  className={touched.password && errors.password ? "input-error" : ""}
                   autoComplete="off"
                   style={{
                    // here we are mentioning these style bcuse some of the browser wont support this by default
                    WebkitTextSecurity: 'disc', // for chrome
                    MozTextSecurity: 'disc', // for Firefox
                    textSecurity: 'disc', // std property
                  }}
                />
                <ErrorMessage
                  name="password"
                  component="div"
                  className="error-message"
                />
 
                {/* Forgot Password */}
                <div
                  className="forgot-password"
                  onClick={() => setForgotPasswordOpen(true)}
                >
                  Forgot password?
                </div>
 
                {/* API Error Message */}
                {errors.api && (
                  <div className="api-error-message">{errors.api}</div>
                )}
 
                {/* Submit Button */}
                <button
                  type="submit"
                  className="login-button"
                   disabled={isSubmitting}
                >
                 
                  {isSubmitting ? "Logging in..." : "Login"}
                </button>
              </Form>
            )}
          </Formik>
 
          {/* Social Media Links */}
          <div className="social-media">
            <div className="line"></div>
            <span>Follow us online</span>
            <div className="line"></div>
          </div>
          <div className="icons">
            <i className="fab fa-linkedin" style={{ color: "#0077b5" }}></i>
            <i className="fab fa-facebook" style={{ color: "#3b5998" }}></i>
           {/* Replaced Twitter with X logo */}
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="18" height="18" fill="#000000" style={{ margin: '0 10px' }}>
            <path d="M370.6 0H477L304.7 217.5 512 512H352.8L229.8 341.3 87.6 512H-19L165.3 278.2 0 0h165.5l106.4 150.2L370.6 0zM343.3 464h58.7L171.3 48h-63.6L343.3 464z"/>
          </svg>

            <i className="fab fa-instagram" style={{ color: "#e4405f" }}></i>
          </div>
</div>
          <NotificationContainer/>
          {/* Forgot Password Modal */}
          <ForgotPassword
            isOpen={isForgotPasswordOpen}
            onClose={() => setForgotPasswordOpen(false)}
          />
        
        </div>
      </div>
      <LicenseConfirmation
        showModal={showLicenseModal}
        handleClose={() => setShowLicenseModal(false)}
      />
    </div>
  );
};
 
QMSLoginPage.propTypes = {
  setToken: PropTypes.func.isRequired,
};
 
export default QMSLoginPage;