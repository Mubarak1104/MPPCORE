/*
Author: Arun
Date: 2-04-25
Description:
- For License view screen - taking the token from session storage using get token function
Ticket: MPPL- 124

Author: Veena
Date: 3-04-25,4-04-25
Description:
- For License view screen - if remote app true is there that time only license view should bind
Ticket: MPPL- 147

Author: Arun
Date: 07-04-25
Description:
- For License view screen - Restrict the multiple rendering of sidebar
Ticket: MPPL- 147

Author: Arun

Date: 16-04-25
Description:
- For singlelogon using signalr - remove the duplicate tab detection
Ticket: MPPL- 173
=======
Date: 08-04-25 - 10-04-25
Description:
- For Session timeout alert screen added
Ticket: MPPL- 175

*/
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { connect } from "react-redux";
import { lazy, Suspense } from "react";
import { Link, useNavigate, useLocation,Navigate  } from "react-router-dom";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { fetchData } from "./apiUtils"; // Make sure to define the fetchData function
import {AddBasicPageCntrlData, AddSidebar, ResetTemplateState } from "./redux/TemplateSlice"; // Import the action
import { AddCredentials } from "./redux/TemplateSlice";
import { selectIsAuthenticated } from "./redux/authSlice"; // Selector to check auth status
import QMSLoginPage from "./UserLoginQMS/QMSLoginPage";
import QMSSidebar from "./UserLoginQMS/QMSSidebar";
import QMSFooter from "./UserLoginQMS/QMSFooter";
import { IdleTimeOutModal } from "./IdealTimeOut/IdleModal";
import { IdleTimerProvider } from "react-idle-timer";
import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-notifications/dist/react-notifications.css";
import useToken from "./Component/App/useToken";
import ClearStorage from "./ClearStorage";
import PropTypes from "prop-types";
import { login } from "./redux/authSlice";
import styled from "styled-components";
import QMSDashboard from "./UserLoginQMS/QMSDashboard";
import ErrorBoundary from "./ErrorBoundary";
import { logout } from "./redux/authSlice";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";

import SessionAlert from "./IdealTimeOut/SessionAlert";
import { useRef } from "react";

import OperationForm from "./BodyComponents/AllOperation/OperationForm";

import { startConnection } from "./HelperFuctions/ConnectionHub";
// import useDetectDuplicateTab from "./NotificationComponent/useDetectDuplicateTab";
import { useDetectDuplicateTab } from "./NotificationComponent/useDetectDuplicateTab";
const UserManagementUser = lazy(() =>import("./RemoteProjectComponents/UserManagementApp"));

const Wrapper = styled.div`
  max-width: 80% !important;
  margin-left: 20%;

  margin-top: 7% !important;
  @media (max-width: 767px) {
    margin-top: 2% !important;
    max-width: 100% !important ;
    margin-left: 0% !important ;
  }
`;


const App = (props) => {
  useEffect(() => {
    const handleBeforeUnload = () => {
      localStorage.removeItem("selectedChild");
      localStorage.removeItem("selectedSubtitle");
      localStorage.removeItem("selectedTitle");
    };
  
    window.addEventListener("beforeunload", handleBeforeUnload);
  
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);



  const basicControlData = useSelector((state) => state.template.BasicPageCntrlData);

  const { token, setToken } = useToken();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [HasSideBarData,setHasSideBarData]=useState(false);
  const [SideBarData,setSideBarData]=useState();
  const remoteLicenseView = process.env.REACT_REMOTE_APP;

//  const [timeout] = useState(1000 * 1195 * 1); //pass dynamic value
  // const [timeout] = useState(1000 * 10 * 1); // 10 sec
  const [timeout, setTimeoutValue] = useState(null); // use a safe default

  useEffect(() => {
    if (basicControlData?.Session_Value) {
      const timeoutInMs = basicControlData.Session_Value * 60 * 1000;
      setTimeoutValue(timeoutInMs);
    }
    // setTimeoutValue(1.5* 60 * 1000);
  }, [basicControlData])
  const [showModal, setShowModal] = useState(false);
  const [userLoggedIn] = useState(false);
  const [isTimedOut, setIsTimedOut] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  
  const alertBeforeIdle = 180 * 1000; // 180 seconds before idle
  const alertTimeoutRef = useRef(null);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const Credentials = useSelector(AddCredentials);
  const alertTargetTimeRef = useRef(null); // stores the expected alert trigger time
  const [alertTimeRemaining, setAlertTimeRemaining] = useState(null);

  let idleTimer = null;
  const handleClose = () => {
         dispatch(logout());
          sessionStorage.clear();
          const WebAPIURL = localStorage.getItem('REACT_APP_WEB_API_URL');
          const LoginAPIURL = localStorage.getItem('REACT_APP_LOGIN_API_URL');
          localStorage.clear();
          localStorage.setItem('REACT_APP_WEB_API_URL', WebAPIURL);
          localStorage.setItem('REACT_APP_LOGIN_API_URL', LoginAPIURL);
          navigate("/LogoutPage");
          dispatch(ResetTemplateState()) 
          sessionStorage.removeItem("token");
  };

  const handleSessionLogOut = () => {
    setShowModal(false);
    sessionStorage.clear();
    dispatch(logout());
    dispatch(ResetTemplateState())
    sessionStorage.removeItem("token");
        //history.push("/UserLogin");
    window.location.href = "/UserLogin";
  };
  const showAlertBeforeIdle = () => {
    if (showModal) return;
    clearTimeout(alertTimeoutRef.current);
    // Store target timestamp for alert
  alertTargetTimeRef.current = Date.now() + (timeout - alertBeforeIdle);
    alertTimeoutRef.current = setTimeout(() => {
      setShowAlertModal(true);
    }, timeout - alertBeforeIdle); // Show alert 30s before timeout
  };
  const onAction = (e) => {
    if (showModal || showAlertModal) return;
    setIsTimedOut(false);
    showAlertBeforeIdle();
  };

  const onActive = (e) => {
    if (showModal || showAlertModal) return;
    setIsTimedOut(false);
    showAlertBeforeIdle();
  };

  const onIdle = (e) => {
    if (isTimedOut) {
      //history.push("/");
    } else {
      setShowModal(true);
      // Ensure idleTimerRef.current is not null
      // idleTimer.reset();
      setShowAlertModal(false);
      setIsTimedOut(true);
      clearTimeout(idleTimer);
    }
  };

  useEffect(() => {
    return () => {
      clearTimeout(idleTimer);
      clearTimeout(alertTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (alertTargetTimeRef.current) {
        const remainingMs = alertTargetTimeRef.current - Date.now();
        const remainingSeconds = Math.max(Math.ceil(remainingMs / 1000), 0); // avoids negative values
  
        // console.log("Remaining time for alert (seconds):", remainingSeconds);
        setAlertTimeRemaining(remainingSeconds);
  
        if (remainingMs <= 0) {
          alertTargetTimeRef.current = null; 
        }
      }
    }, 1000);
  
    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    // Disable right-click
   document.addEventListener("contextmenu", (e) => e.preventDefault());

    // Disable certain keyboard shortcuts
    // document.addEventListener("keydown", (e) => {
    //   if (
    //     // e.keyCode === 123 || // F12
    //     (e.ctrlKey && e.shiftKey && e.key === "I") || // Ctrl + Shift + I
    //     (e.ctrlKey && e.shiftKey && e.key === "J") || // Ctrl + Shift + J
    //     (e.ctrlKey && e.key === "U") // Ctrl + U
    //   ) {
    //     e.preventDefault();
    //   }
    // });


    // DevTools detection
    const detectDevTools = setInterval(() => {
      const before = new Date().getTime();
      // debugger;
      const after = new Date().getTime();
      if (after - before > 100) {
        //alert("Developer tools detected! Please close DevTools.");
        window.location.reload();
      }
    }, 1000);


    return () => {
      clearInterval();
    };
  }, []);


  
  // to disable the cntrl c and antrl v and cntrl x
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase(); // Normalize to lowercase
      if (
        (event.ctrlKey || event.metaKey) &&
        (key === "c" || key === "v" || key === "x"||key === "a")
      ) {
        event.preventDefault();
      }
    };
  
    document.addEventListener("keydown", handleKeyDown);
  
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  
// To disable the backward and forward button of browser
  useEffect(() => {
    // Push the current state to the history stack
    history.pushState(null, null, location.href);
    // Prevent back navigation by forcing forward navigation
    const handlePopState = (event) => {
      history.go(1);
      // Prevent the default behavior (refreshing or navigating back)
      event.preventDefault();
    };

    // Attach the popstate event handler
    window.onpopstate = handlePopState;

    // Cleanup function to remove the handler when the component unmounts
    return () => {
      window.onpopstate = null;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated == false) {
      setToken(null);
      dispatch(AddCredentials(null));
    }
  }, [isAuthenticated]);

  useEffect(() => {
    //MPPL-147 if child project the featch tocken from session
    if (remoteLicenseView == "true") {
        // const userToken= 
  //   {
  //     "token": "eyJhbGciOiJodHRwOi8vd3d3LnczLm9yZy8yMDAxLzA0L3htbGRzaWctbW9yZSNobWFjLXNoYTI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoiVmVlbmEiLCJqdGkiOiJiYmQ3NDAzYS00NWFkLTRhMGQtOGY5ZC0xZjgwZGJkYmI1ZmEiLCJleHAiOjE3NDU1OTU5MjMsImlzcyI6Iklzc3VlciIsImF1ZCI6IkF1ZGllbmNlIn0.qJL8zuDm37sgP8fib0Ck3JPq9e4bw0FGOKbhdHZYSMI",
  //   "ExpirationDate": "2025-04-25T15:45:23.378389Z",
  //   "UserId": 2,
  //   "UserName": "Veena",
  //   "RoleId": 3,
  //   "RoleName": "Admin",
  //   "Message": "1",
  //   "StatusCode": 1,
  //   "EmailAddress": "veena.br@pragvastechnologies.com",
  //   "CompanyInformationId": 1,
  //   "ProductCode": "E-Log",
  //   "Version": "1.0.0"
  // }
      
    //sessionStorage.setItem("token", JSON.stringify(userToken));
 
   const tokens = sessionStorage.getItem("token");
   //const tokens = sessionStorage.getItem("token");
 const userToken=JSON.parse(tokens);
     setToken(userToken);
     dispatch(AddCredentials(userToken));
    fetchSidebarData(tokens);
    
    }
    
  }, [remoteLicenseView]);

  const handleLogout = async () => {
    try {
        const response = await fetch(`${process.env.REACT_APP_WEB_API_URL}AuditLog/InsertAuditLogDts`, {
            method: 'POST',
            headers: {
              'Authorization': 'Bearer ' + token.token,
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({
              AppUserId: token.UserId,
              RoleId: token.RoleId,
              Reason: "User Logout",
              Datetime: new Date().toISOString(),
              ActivityName: "User Logout",
              AppUserName: token.UserName,
              RoleName: token.RoleName,
              XProductName: SideBarData.length>0 ? SideBarData[0].MPPProduct.MPPProductName :"",
              xProductId: SideBarData.length>0 ? SideBarData[0].MPPProduct.MPPProductId :0,
              ModuleId: 1,
              ModuleName: "User Management",
              CompanyInformationId: token.CompanyInformationId,
          }),
        });
        const result = await response.json();
        if (result.statusCode === 1) {
          dispatch(logout());
          sessionStorage.clear();
          const WebAPIURL = localStorage.getItem('REACT_APP_WEB_API_URL');
          const LoginAPIURL = localStorage.getItem('REACT_APP_LOGIN_API_URL');
          localStorage.clear();
          localStorage.setItem('REACT_APP_WEB_API_URL', WebAPIURL);
          localStorage.setItem('REACT_APP_LOGIN_API_URL', LoginAPIURL);
          navigate("/LogoutPage");
      }
    } catch (error) {
        NotificationManager.error("Failed to process request", "Audit Log Details");
        navigate("/LogoutPage");
    }
  };
  
   const duplicatehandleLogout = () => {
    dispatch(logout());
          sessionStorage.clear();
          const WebAPIURL = localStorage.getItem('REACT_APP_WEB_API_URL');
          const LoginAPIURL = localStorage.getItem('REACT_APP_LOGIN_API_URL');
          localStorage.clear();
          localStorage.setItem('REACT_APP_WEB_API_URL', WebAPIURL);
          localStorage.setItem('REACT_APP_LOGIN_API_URL', LoginAPIURL);
          navigate("/LogoutPage");
  };

 
// useEffect(() => { 
// useDetectDuplicateTab(duplicatehandleLogout);
//   }, []);

useEffect(() => {
  // Parse query params
  const params = new URLSearchParams(location.search);
  // If logout=true is present in the URL, logout the user
  if (params.get("logout") == "true") {
    // console.log("dispatch",dispatch(logout()))
    handleLogout()
  }
}, [dispatch, navigate, location.search]);

  useEffect(() => {
    if (token) {
      dispatch(AddCredentials(token));
      setToken(token);
      dispatch(login());
    }
fetchSidebarData(token);
    fetchBasicPageCntrlData(token);

  }, [token]);
  
  const fetchBasicPageCntrlData = async (tokendata) => {
    try {
      if (!tokendata) {
        console.warn("No token provided");
        return;
      }
  
      const { UserId, RoleId, CompanyInformationId, token } = tokendata;
  
      if (!UserId || !RoleId || !CompanyInformationId || !token) {
        console.warn("Missing required fields in token");
        return;
      }
  
      const response = await fetch(
        `${process.env.REACT_APP_WEB_API_URL}UserManagement/GetBesicPgaeControlsSettingsList/${CompanyInformationId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
  
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
  
      const data = await response.json();
  
      if (
        data?.ObjectResult &&
        Array.isArray(data.ObjectResult) &&
        data.ObjectResult.length > 0
      ) {
        // setTimeoutValue(data?.ObjectResult[0]?.Session_Value * 60 * 1000)
        // setTimeoutValue(4*60*1000)
        dispatch(AddBasicPageCntrlData(data.ObjectResult[0]));
      } else {
        console.warn("No data found in ObjectResult");
      }
    } catch (error) {
      console.error("Error fetching page control settings:", error);
    }
  };
  const fetchSidebarData = async (tokendata) => {
    if (token) {
      // console.log("fetchSidebarData",token);
      (token)
      try {
        const UserId = token.UserId;
        const RoleId = token.RoleId;
         //const MPPProductId = "673dd6e664243110fecb8581"; //MPP Core
        //const MPPProductId = "67b4553ee8cdda084990d9f3"; //License validatior
       
        const response = await fetch(
          process.env.REACT_APP_WEB_API_URL +
            "MPPCore/GetTemplates?UserId=" +
            UserId +
            "&RoleId=" +
            RoleId ,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token.token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.statusText}`);
        }
  
        const data = await response.json();
        setSideBarData(data);
        setHasSideBarData(true);
        dispatch(AddSidebar(data));

        if (remoteLicenseView == "false")
        {
        sessionStorage.removeItem('ProductInfo');
 //MPPL-147 if child project the featch Product info dts
        const ProductInfo={
          "ProductName":data[0].MPPProduct.MPPProductCode=="LicenseVAL"?data[0].MPPProduct.MPPProductName:data[0].MPPProduct.MPPProductName,
          "ProductCode":data[0].MPPProduct.MPPProductCode=="LicenseVAL"?data[0].MPPProduct.MPPParentProductCode:data[0].MPPProduct.MPPProductCode,
          "ProductVersion":data[0].MPPProduct.MPPProductCode=="LicenseVAL"?data[0].MPPProduct.MPPParentProductVersion:data[0].MPPProduct.MPPProductVersion,
          "ProductId":data[0].MPPProduct.MPPProductCode=="LicenseVAL"?data[0].MPPProduct.MPPParentProductId:data[0].MPPProduct.MPPProductId
        }
        // console.log("ProductInfo",ProductInfo);
        sessionStorage.setItem('ProductInfo', JSON.stringify(ProductInfo));

       //const result = await startConnection(); // This should wait for switch confirmation
      //  console.log("result app.js",result)

      }
      else{
        const ProductInfo=sessionStorage.getItemItem('ProductInfo');
        sessionStorage.setItem('ProductInfo', JSON.stringify(ProductInfo));
      }


      } catch (error) {
        //console.error("Error fetching sidebar data:", error);
      }
    }
  };

  useEffect(() => {
    try {
      //this is for License View
      if ( HasSideBarData &&SideBarData.length > 0 && remoteLicenseView === "true") {
        const product = SideBarData[0]?.MPPProduct || {};
        const templateGroups = product?.TemplateGroup || [];
  
        if (templateGroups.length > 0) {
          const firstTemplate = templateGroups[0]?.Template?.[1];
          if (firstTemplate) {
            const firstSection = firstTemplate?.TemplateSection?.[0];
            const firstFlow = firstSection?.TemplateFlow?.[2];
  
            if (firstFlow?.TemplateMasterControls?.length > 0) {
              // Extract DesignObject[0] and wrap it inside an array
              const filteredControls = firstFlow?.TemplateMasterControls?.[0]?.DesignObject?.[0];
  
              if (filteredControls) {
            
                navigate("/LicenseViewDts", {
                  state: {
                    templateMasterControls: [filteredControls], // Send as an array
                    tempXproductDetail: product,
                  },
                });
              } else {
                console.warn("No valid data found for navigation.");
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error in processing License Data:", error);
    }
  }, [SideBarData, remoteLicenseView]);

  if (token != null && isAuthenticated  && remoteLicenseView != "true") {
     //MPPL-147 if child project then timeout and login page should not come
    return (
      <div className="col-md-12 Mobilevie" style={{ position: "absolute" }}>
 {timeout !== null && HasSideBarData && (
 <IdleTimerProvider
 ref={(ref) => {
   idleTimer = ref;
 }}
 element={document}
 onActive={onActive}
 onIdle={onIdle}
 onAction={onAction}
 debounce={250}
 timeout={timeout}
>
 <>
   <QMSSidebar />
   <IdleTimeOutModal
     showModal={showModal}
     handleClose={handleClose}
     handleLogout={handleSessionLogOut}
   />
   <SessionAlert
     show={showAlertModal}
    //  remainingTime={countdown}
     onClose={() => setShowAlertModal(false)}
     onFinalTimeout={() => {
       setShowAlertModal(false);
       setShowModal(true); //  Trigger final login modal
     }}
     handleSessionLogOut={handleSessionLogOut}
        />
 </>
</IdleTimerProvider>
)}
      </div>
    );
  }
 else if (token != null && remoteLicenseView == "true") {
     //MPPL-147 if child project then directly bind licenseview
    return (
      <div className="col-md-12 Mobilevie" style={{ position: "absolute" }}>
       {/* {HasSideBarData && <QMSSidebar />} */}
        {HasSideBarData && <OperationForm />}      </div>
    );
  }
  else if (token == null && remoteLicenseView == "true") {
      //MPPL-147 if child project then directly bind licenseview
    return (
      <div className="col-md-12 Mobilevie" style={{ position: "absolute" }}>
       {/* {HasSideBarData && <QMSSidebar />} */}
       {HasSideBarData && <OperationForm />}
    </div>
    );
  }
 else
 return (
  <>
    <ClearStorage />
    <QMSLoginPage setToken={setToken} />
   
  </>
);
};

App.propTypes = {
  match: PropTypes.any.isRequired,
  history: PropTypes.func.isRequired,
};

export default App;
