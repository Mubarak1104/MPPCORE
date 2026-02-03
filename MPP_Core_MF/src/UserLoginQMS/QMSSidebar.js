/*
Auther: Mubarak
Date: 27-07-2025
Description:Search field added to the else part

*/// Author: Veena
// Date: 3-04-25,4-04-25
// Description:
// - For License view screen - if remote app true is there that time only license view should bind
/*
Auther: Arun
Date: 23-04-2025
Description:Search field added to filter the template
Ticket: MPPL-190

*/

import React, { useState, useEffect, useRef } from "react";
import { Sidebar, Menu, MenuItem, SubMenu } from "react-pro-sidebar";
import { Link, useNavigate, useLocation,Navigate  } from "react-router-dom";
import { Autocomplete, InputAdornment, Popover, TextField, Typography } from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import { connect } from "react-redux";
import { Modal, Button, Row, Col, Form, ModalHeader } from "react-bootstrap";
import { Container, Nav, Navbar } from "react-bootstrap";
import Avatar from "@mui/material/Avatar";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import Tooltip from "@mui/material/Tooltip";
import { Routes, Route } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
//import QMSForm from "../BodyComponents/QualityManagementSystem/QMSForm";
import OperationForm from "../BodyComponents/AllOperation/OperationForm";
import VerifiedIcon from "@mui/icons-material/Verified";
import QMSDashboard from "./QMSDashboard";
import "./QMSSidebar.css";
import QLogo from "./QLogo.png";
import FormatIndentDecreaseIcon from "@mui/icons-material/FormatIndentDecrease";
import FormatIndentIncreaseIcon from "@mui/icons-material/FormatIndentIncrease";
import List from "@mui/material/List";
import InfoIcon from "@mui/icons-material/Info";
import KeyIcon from "@mui/icons-material/Key";
import ListItem from "@mui/material/ListItem";
import Divider from "@mui/material/Divider";
import SettingsPowerIcon from "@mui/icons-material/SettingsPower";
import AddSidebar from "../redux/TemplateSlice";
import AddCredentials from "../redux/TemplateSlice";
import { useDispatch } from "react-redux";
import { logout } from "../redux/authSlice";
import { lazy, Suspense } from "react";
import ErrorBoundary from "../ErrorBoundary";
import QMSNavbar from "./QMSNavbar";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import { startTransition } from "react";
import ChangePasswordModal from "./ChangePasswordModal";
import AboutModal from "./AboutModal";
import RedirectChangePassword from "./RedirectChangePassword";
import FAQ from "../BodyComponents/FormControl/FAQ";
const UserManagementUser = lazy(() =>import("../RemoteProjectComponents/UserManagementApp"));
const ReportTemplate = lazy(() =>import("../RemoteProjectComponents/ReportTemplateApp"));
const AuditTrail= lazy(() =>import("../RemoteProjectComponents/AuditTrailApp"));
const HelpTemplate = lazy(() =>import("../RemoteProjectComponents/HelpApp"));
const Licensemanagement=lazy(() =>import("../RemoteProjectComponents/LicenseManagementApp"));
const modalHeaderStyle = {
  marginTop: "10px",
  border: "1px solid #ccc", // Outline border
  borderRadius: "8px", // Rounded corners
  padding: "10px", // Space inside the border
  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
  backgroundColor: "#e0f3f3",// Background color as a string
  color: "gray",
  margin: "30px 16px 0 16px",
};
const contentContainerStyle = {
  border: "1px solid #ccc",
  borderRadius: "8px",
  padding: "16px",
  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
  backgroundColor: "#fff",
  margin: "30px 16px 0 16px",
};

const QMSSidebar = (props) => {
    const scrollContainerRef = useRef(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedTitle, setSelectedTitle] = useState("");
  const [selectedSubtitle, setSelectedSubtitle] = useState("");
  const [selectedChild, setSelectedChild] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [menuState, setMenuState] = useState({}); // State for expand/collapse
  const [anchorEl, setAnchorEl] = useState(null);
  const SidebarAllData = props.SidebarOptions;
  // console.log(SidebarAllData[0],"SidebarAllData");
   const Credentials = props.Credentials;
  const [licenseTemplateMasterControls, setLicenseTemplateMasterControls] = useState([]);
  const [FAQTemplateMasterControls, setFAQTemplateMasterControls] = useState([]);
  const [licenseTempXproductDetail, setLicenseTempXproductDetail] = useState([]);
  const dispatch = useDispatch();
  const [helpAnchorEl, setHelpAnchorEl] = useState(null); // For help popover
  const [profileAnchorEl, setProfileAnchorEl] = useState(null); // For profile popover
  const [profileOption, setProfileOption] = useState(null);
  const [changePasswordModal, setChangePasswordModal] = useState(false);
  const [aboutModal, setAboutModal] = useState(false);
  const [notifications, setNotifications] = useState([
    "Lorem Ipsum is a dummy text 1.",
    "Lorem Ipsum is a dummy text 2.",
    "Lorem Ipsum is a dummy text 3.",
    "Lorem Ipsum is a dummy text 4.",
    "Lorem Ipsum is a dummy text 5.",
  ]);
  const [showFAQ, setShowFAQ] = useState(false);
  const [FAQAnchor, setFAQAnchor] = useState(null); // optional for positioning
    const openFAQ= (e) => setFAQAnchor(e.currentTarget);
  const closeFAQ = () => setFAQAnchor(null);

  const applyFAQ = () => {
    closeFAQ();
    // Add filter logic here and update filteredData
  };
  const versionNo=sessionStorage.getItem("MPPProductVersion");
  const handleClearAll = () => {
    setNotifications([]); // Clears all notifications
  };

  const handleRemoveNotification = (index) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  };

  let showChangePasswordClose = () => setChangePasswordModal(false)
  let showAboutModalClose = () => setAboutModal(false)
  
  const openPopover = (event, type) => {
    if (type === "notifications") {
      setAnchorEl(event.currentTarget);
    } else if (type === "help") {
      setHelpAnchorEl(event.currentTarget);
    } else if (type === "profile") {
      setProfileAnchorEl(event.currentTarget);
    }
  };

  const closePopover = (type) => {
    if (type === "notifications") {
      setAnchorEl(null);
    } else if (type === "help") {
      setHelpAnchorEl(null);
    } else if (type === "profile") {
      setProfileAnchorEl(null);
    }
  };
 
   
  const handleLogout = async () => {
    try {
        const response = await fetch(`${process.env.REACT_APP_WEB_API_URL}AuditLog/InsertAuditLogDts`,{
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + Credentials.token,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                AppUserId: Credentials.UserId,
                RoleId: Credentials.RoleId,
                Reason: "User Logout",
                Datetime: new Date().toISOString(),
                ActivityName: "User Logout",
                AppUserName: Credentials.UserName,
                RoleName: Credentials.RoleName,
                XProductName: "E-Log",
                xProductId: 1,
                ModuleId: 1,
                ModuleName: "User Management",
                CompanyInformationId: Credentials.CompanyInformationId,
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
        navigate("/LogoutPage");  // Ensuring navigation happens even if API call fails
    }
};


  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };
  const toggleMenu = (key) => {
    setMenuState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    // Initialize all items as open
    const initializeState = (data) => {
      const state = {};
      data.forEach((item, itemIndex) => {
        state[`product-${itemIndex}`] = true; // Expand main product
        item.MPPProduct?.TemplateGroup?.forEach((template, templateIndex) => {
          state[`template-${itemIndex}-${templateIndex}`] = true; // Expand template group
          template?.Template?.forEach((templateOne, templateOneIndex) => {
            state[
              `child-${itemIndex}-${templateIndex}-${templateOneIndex}`
            ] = true; // Expand child template
          });
        });
      });
      return state;
    };
    setMenuState(initializeState(SidebarAllData));
  }, [SidebarAllData]);

  // useEffect(() => {
  //   // const currentPath = location.pathname;
  //   if (!location?.pathname) return;
  //   const currentPath = decodeURIComponent(location.pathname); // Decode path
  //   SidebarAllData.forEach((item) => {
  //     const productName = item.MPPProduct?.MPPProductName;

  //     item.MPPProduct?.TemplateGroup?.forEach((template) => {
  //       const groupName = template?.TemplateGroupName;

  //       template?.Template?.forEach((sub) => {
  //         const child = sub.TemplateName;

  //         sub?.TemplateSection?.forEach((section) => {
  //           if (currentPath === `/${sub.TemplateName}`) {
  //             setSelectedTitle(productName);
  //             setSelectedSubtitle(groupName);
  //           }

  //           if (currentPath === section.TemplateSectionName) {
  //             setSelectedTitle(productName);
  //             setSelectedSubtitle(groupName);
  //             setSelectedChild(child);
  //           }
  //         });
  //       });
  //     });
  //   });
  //    if (SidebarAllData.length === 0) {
  //          navigate('/');
  //     localStorage.removeItem("selectedChild");
  //     localStorage.removeItem("selectedSubtitle");
  //     localStorage.removeItem("selectedTitle");
    
  //   }
  // }, [location, SidebarAllData]);

  
  useEffect(() => {
    if (!location?.pathname || SidebarAllData.length === 0) {
      navigate('/');
      localStorage.removeItem("selectedChild");
      localStorage.removeItem("selectedSubtitle");
      localStorage.removeItem("selectedTitle");
      return;
    }
  
    const currentPath = decodeURIComponent(location.pathname.replace(/^\//, ''));
    // const currentPath = decodeURIComponent(location.pathname); // Decode path
  
    let found = false;
  
    SidebarAllData.forEach((item) => {
      const product = item.MPPProduct;
      const productName = product?.MPPProductName;
      const productCode = product?.MPPProductCode;
      const productVersion = product?.MPPProductVersion;
      const productCompanyName = product?.MPPProductCompanyName ? product?.MPPProductCompanyName : "Pragvas";
      localStorage.setItem("ProductName", productName);
      localStorage.setItem("ProductVersion", productVersion);
      localStorage.setItem("ProductCompanyName", productCompanyName);
      
      product?.TemplateGroup?.forEach((template) => {
        const groupName = template?.TemplateGroupName;
  
        template?.Template?.forEach((sub) => {
          const child = sub?.TemplateName;
  
          sub?.TemplateSection?.forEach((section) => {
            section?.TemplateFlow?.[2]?.TemplateMasterControls?.forEach((flowItem) => {
              const navURL = flowItem?.DesignObject?.[0]?.NavigationURL;
               setFAQTemplateMasterControls(flowItem.DesignObject[4])
              if (navURL && navURL === currentPath && !found) {
                found = true;
                const selectedTitle = productName.length > 20 ? productCode : productName;
                const selectedSubtitle = groupName || "No Group Name";
                const selectedChild = child || "No Template Name";
  
                setSelectedTitle(selectedTitle);
                setSelectedSubtitle(selectedSubtitle);
                setSelectedChild(selectedChild);
                console.log("flowItem.DesignObject[4]",flowItem.DesignObject[4])
                localStorage.setItem("selectedTitle", selectedTitle);
                localStorage.setItem("selectedSubtitle", selectedSubtitle);
                localStorage.setItem("selectedChild", selectedChild);
  
                navigate(`/${navURL}`, {
                  state: {
                    templateMasterControls: flowItem.DesignObject,
                    tempXproductDetail: product,
                  },
                  replace: true,
                });
              }
            });
          });
        });
      });
    });
  }, []);
  


  
  

  useEffect(() => {
    if (SidebarAllData[0]?.MPPProduct) {
      sessionStorage.setItem("MPPProductIcon", SidebarAllData[0].MPPProduct.MPPProductIcon);
      sessionStorage.setItem("MPPProductCode", SidebarAllData[0].MPPProduct.MPPProductCode);
      sessionStorage.setItem("MPPProductTitle", SidebarAllData[0].MPPProduct.MPPProductName);
      
    }
  }, [SidebarAllData]);
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    const fetchOptions = async () => {
       if(process.env.REACT_HAS_LICENSEPROJECT==true)
        {
      try {
       
        const response = await fetch(
          `${process.env.REACT_APP_WEB_API_URL}MPPCore/Get_Functionality_List_For_Search?RoleId=${Credentials?.RoleId}&UserId=${Credentials?.UserId}`,
          {
            method: "GET",
            headers: {
              Authorization: "Bearer " + Credentials.token,
              "Content-Type": "application/json",
            },
          }
        );

        const result = await response.json();

        if (Array.isArray(result)) {
          const filtered = result.filter(
            (item) => item.TemplateName && item.NavigationUrl
          );
          setOptions(filtered); // store full objects
        }
      } catch (error) {
        console.error("Error fetching options:", error);
      }
    }
    else {   
 const sidebarOptionsOnly = [];

SidebarAllData?.forEach((item) => {
  item.MPPProduct?.TemplateGroup?.forEach((templateGroup) => {
    templateGroup.Template?.forEach((templateOne) => {
      if (templateOne?.TemplateStatus?.TemplateStatus === "Published") {
        templateOne.TemplateSection?.forEach((section) => {
          const flow = section?.TemplateFlow?.[2];
          const designObj = flow?.TemplateMasterControls?.[0]?.DesignObject?.[0];

          if (
            designObj?.Title &&
            designObj?.NavigationURL &&
            !designObj.NavigationURL.toLowerCase().includes("add")
          ) {
            // Remove "List" from the title (if exists)
            const cleanedTitle = designObj.Title.replace(/List\s*$/i, '').trim();

            sidebarOptionsOnly.push({
              TemplateName: cleanedTitle,
              NavigationUrl: designObj.NavigationURL,
            });
          }
        });
      }
    });
  });
});

setOptions(sidebarOptionsOnly);
    }
  };

  fetchOptions();
}, [Credentials, SidebarAllData]);

useEffect(() => {
  const savedOption = localStorage.getItem("selectedSearchOption");
  if (savedOption) {
    try {
      const parsed = JSON.parse(savedOption);
      setSelectedOption(parsed);
    } catch (e) {
      console.error("Error parsing saved search option", e);
    }
  }
}, []);


  const handleSelection = (event, newValue) => {
    setSelectedOption(newValue);
    // window.location.reload(true);
    if (newValue) {
    localStorage.setItem("selectedSearchOption", JSON.stringify(newValue));
     window.location.href = `${newValue.NavigationUrl}`;
  } else {
    localStorage.removeItem("selectedSearchOption");
  }
  };
  
  const getActiveClass = (path) => {
    const decodedPath = decodeURIComponent(location.pathname);
    return decodedPath === path ? "active-menu" : "default-menu";
  };





  return (
    <div className="app-layout">
      {/* Sidebar */}

      <Sidebar className="sidebar-container"   collapsed={isCollapsed}>
        <div className="sidebar-header" style={{ textAlign: "center" }}>
          {isCollapsed ? (
            <img src={`data:image/png;base64,${SidebarAllData[0]?.MPPProduct?.MPPProductIcon}`} alt="Logo" className="logo-small" />
          ) : (
            <>
              <img src={`data:image/png;base64,${SidebarAllData[0]?.MPPProduct?.MPPProductIcon}`}  alt="Logo" className="logo-big" />
              <h6 style={{ color: "#666666"}}>
                {/* <span className="icon-style">
                  {SidebarAllData[0]?.MPPProduct?.Icon}
                </span>{" "} */}
                {/* Icon dynamically */}
                {SidebarAllData[0]?.MPPProduct?.MPPProductCode}
              </h6>
            </>
          )}
          <button onClick={toggleCollapse} className="collapse-button">
            {isCollapsed ? (
           <FormatIndentIncreaseIcon style={{ color: "#666666", fontSize: "16px" }} />
            ) : (
              <FormatIndentDecreaseIcon style={{ color: "#666666", fontSize: "16px" }}/>
            )}
          </button>
        </div>
<p  style={{ color: "#666666",fontWeight: "normal",
                  fontSize: "13px",
                  fontStyle: "normal",marginLeft:"20px",marginTop:"8px",display:"flex"}}>All Page</p>
        <Menu className="menu-container">
          {SidebarAllData.map((item, itemIndex) =>
            item.MPPProduct?.TemplateGroup?.map((template, templateIndex) => (
              <SubMenu
                key={`template-${itemIndex}-${templateIndex}`}
                label={
                  <span
                    className={`sidebar-item ${getActiveClass(
                      `/${template?.TemplateGroupName}`
                    )}`}
                    // style={{color: "#666666" }}
                  >
                    <span
                      className={`icon-style ${template?.TemplateGroupIcon}`}
                      style={{ fontSize: "16px", marginRight: "14px",color: "#666666"}}
                    ></span>
                    <span >{template?.TemplateGroupName}</span>
                  </span>
                }
                open={menuState[`template-${itemIndex}-${templateIndex}`]}
                onClick={() =>
                  toggleMenu(`template-${itemIndex}-${templateIndex}`)
                }
              >
              
                {template?.Template?.map(
                  (templateOne) =>
                    templateOne?.TemplateStatus?.TemplateStatus ===
                      "Published" &&
                    templateOne?.TemplateSection?.map((section) =>
                      section?.TemplateFlow?.[2]?.TemplateMasterControls?.map(
                        (flowItem, flowIndex) => {
                          const navigationURLs =
                            flowItem?.DesignObject?.[0]?.NavigationURL || "";
                          return (
                            <MenuItem
                              key={`section-${flowIndex}`}
                              component={
                                <Link
                                  to={`/${navigationURLs}`}
                                  state={{
                                    templateMasterControls:flowItem.DesignObject,
                                    tempXproductDetail :SidebarAllData[0]?.MPPProduct
                                  }}
                                />
                              }
                              className={`child-menu-item ${getActiveClass(
                                `/${navigationURLs}`
                              )}`}
                            
                              onClick={() => {
                               setFAQTemplateMasterControls(flowItem.DesignObject[4])
                                // setSelectedTitle(
                                //   item.MPPProduct?.MPPProductName ||
                                //     "No Product Name"
                                // );
                                // setSelectedSubtitle(
                                //   template?.TemplateGroupName || "No Group Name"
                                // );
                                // setSelectedChild(
                                //   templateOne?.TemplateName ||
                                //     "No Template Name"
                                // );
                                // navigate("/");
                                const selectedTitle = item.MPPProduct?.MPPProductName || "No Product Name";
                                const selectedSubtitle = template?.TemplateGroupName || "No Group Name";
                                const selectedChild = templateOne?.TemplateName || "No Template Name";
                                const licenseView=document.getElementById("LicenseViewDiv")
                                const licenseViewMobileView=document.getElementById("DivMPPCoreLicenseProject1")

                                  if(selectedChild=="License View"){
                                    licenseView.style.display="block";
                                    // licenseViewMobileView.style.width="1190px";
                                    licenseViewMobileView.style.padding="80px 7px 0px 311px; !important"
                                  }else{
                                    licenseView.style.display="none";
                          
                                  }
                                // Set state
                                setSelectedTitle(selectedTitle);
                                setSelectedSubtitle(selectedSubtitle);
                                setSelectedChild(selectedChild);

                                // Save to localStorage
                                localStorage.setItem("selectedTitle", selectedTitle);
                                localStorage.setItem("selectedSubtitle", selectedSubtitle);
                                localStorage.setItem("selectedChild", selectedChild);
                                  // ✅ SET SEARCH BOX VALUE
                                const matchedOption = options.find(
                                  (opt) => opt.NavigationUrl === flowItem?.DesignObject?.[0]?.NavigationURL
                                );
                                if (matchedOption) {
                                  setSelectedOption(matchedOption);
                                  localStorage.setItem("selectedSearchOption", JSON.stringify(matchedOption));
                                }
                                
                              }}
                            >
                              <span className="bullet-style">
                                {section.TemplateFlow[2]?.TextName ||
                                  "Unnamed Template"}
                              </span>
                            </MenuItem>
                          );
                        }
                      )
                    )
                )}
              </SubMenu>
            ))
          )}
        </Menu>
      </Sidebar>

      {/* Main Content */}
      
      <div className="main-content" ref={scrollContainerRef}>
        <Navbar className="top-navbar" variant="light">
          <QMSNavbar
            selectedTitle={selectedTitle}
            selectedSubtitle={selectedSubtitle}
            selectedChild={selectedChild}
          />

          <Nav className="ms-auto navbar-nav">
            {/*Notifications*/}
           

<div className="search-bar">
  <Autocomplete
    disablePortal
    popupIcon={null} //removes the dropdown icon
    options={options}
    getOptionLabel={(option) => option?.TemplateName || ""}
    value={selectedOption}
    onChange={handleSelection}
    sx={{ width: 300 }}
    isOptionEqualToValue={(option, value) => option.NavigationUrl === value.NavigationUrl}
    renderInput={(params) => (
      <TextField
        {...params}
        placeholder="Search Here"
        variant="outlined"
        InputProps={{
          ...params.InputProps,
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon style={{ color: "#999" }} />
            </InputAdornment>
          ),
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            height: "36px",
            borderRadius: "12px",
            backgroundColor: "#e4f1f1",
            paddingRight: "8px",
            fontSize: "14px",
          },
          "& .MuiInputBase-input": {
            padding: "0 8px",
            display: "flex",
            alignItems: "center",
            height: "100%",
          },
        }}
      />
    )}
  />
</div>

            <Nav.Link>
              <Tooltip title="Notifications">
                <Avatar
                  sx={{
                    bgcolor: "#e0f3f3",
                    width: 36,
                    height: 36,
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "rgb(150, 200, 200)",
                      transform: "scale(1.05)",
                      transition: "all 0.3s ease",
                    },
                  }}
                  onClick={(e) => openPopover(e, "notifications")}
                >
                  <NotificationsIcon sx={{ color: "#564f4f" }} />
                </Avatar>
              </Tooltip>

              <Popover
                open={Boolean(anchorEl)}
                anchorEl={anchorEl}
                onClose={() => closePopover("notifications")}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
                PaperProps={{
                  style: {
                    borderRadius: "12px",
                    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
                    width: "320px",
                    overflow: "hidden",
                  },
                }}
              >
                {/* Popup Container */}
                <div>
                  {/* Header Section */}
                  <div
                    style={{
                      backgroundColor: "#e0f3f3",
                      //borderBottom: "1px solid #ddd",
                      borderRadius: "8px", // Rounded corners at the top
                      padding: "14px", // Padding for the header
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexDirection: "row", // Keep title and close icon on one line
                      marginTop: "16px", // Shift the entire header downward
                      marginLeft: "8px", // Add left spacing
                      marginRight: "8px", // Add right spacing
                    }}
                  >
                    {/* Notification Title */}
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <NotificationsIcon
                        sx={{
                          color: "#007bff",
                          fontSize: "24px",
                          marginRight: "8px",
                        }}
                      />
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: "18px",
                          fontWeight: "bold",
                          color: "#666666",
                        }}
                      >
                        Notifications
                      </Typography>
                    </div>

                    {/* Close Icon */}
                    <HighlightOffIcon
                      onClick={() => closePopover("notifications")}
                      sx={{
                        fontSize: "20px",
                        cursor: "pointer",
                        color: "#666666",
                      }}
                    />
                  </div>

                  {/* Clear All */}
                  <div
                    style={{
                      textAlign: "right",
                      padding: "8px 16px", // Proper padding for Clear All
                    }}
                  >
                    <span
                      onClick={handleClearAll}
                      style={{
                        fontSize: "14px",
                        color: "gray",
                        cursor: "pointer",
                        //textDecoration: "underline",
                      }}
                    >
                      Clear All
                    </span>
                  </div>

                  {/* Notification List */}
                  <div
                    style={{
                      maxHeight: "300px",
                      overflowY: "auto",
                      backgroundColor: "#fff",
                      padding: "12px 0", // Add padding between items
                    }}
                  >
                    {notifications.length > 0 ? (
                      notifications.map((text, index) => (
                        <div
                          key={index}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "12px 16px",
                            borderBottom:
                              index < notifications.length - 1
                                ? "1px solid #f1f1f1"
                                : "none",
                            backgroundColor: "#f9f9f9",
                            cursor: "pointer",
                            transition: "all 0.3s ease",
                            borderRadius: "8px", // Slight rounding for items
                            margin: "0 16px", // Add spacing on sides
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = "#e8f4f4")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor = "#f9f9f9")
                          }
                        >
                          <div style={{ flex: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{ fontSize: "14px", color: "#666666" }}
                            >
                              {text}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ fontSize: "12px", color: "#999" }}
                            >
                              Today 11:00 am
                            </Typography>
                          </div>

                          {/* Close Icon for Individual Notification */}
                          <span
                            onClick={() => handleRemoveNotification(index)}
                            style={{
                              fontSize: "14px",
                              color: "black",
                              cursor: "pointer",
                            }}
                          >
                            ✕
                          </span>
                        </div>
                      ))
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          padding: "16px",
                          textAlign: "center",
                          fontSize: "14px",
                          color: "#999",
                        }}
                      >
                        No notifications
                      </Typography>
                    )}
                  </div>
                </div>
              </Popover>
            </Nav.Link>

            {/* Help */}
         <>
  <Nav.Link>
    <Tooltip title="Help">
      <Avatar
        sx={{
          bgcolor: "#e0f3f3",
          width: 36,
          height: 36,
          cursor: "pointer",
          "&:hover": {
            bgcolor: "rgb(150, 200, 200)",
            transform: "scale(1.05)",
            transition: "all 0.3s ease",
          },
        }}
        onClick={(e) => {
          if (SidebarAllData[0].MPPProduct.IsFAQActive) {
            setShowFAQ(true);
            setFAQAnchor(e.currentTarget);
          } else {
            startTransition(() => openPopover(e, "help"));
          }
        }}
      >
        <HelpOutlineIcon sx={{ color: "#564f4f" }} />
      </Avatar>
    </Tooltip>
  </Nav.Link>

  {/* Place Popovers outside the Nav.Link — prevents layout shift */}
  {!showFAQ && (
    <Popover
      open={Boolean(helpAnchorEl)}
      anchorEl={helpAnchorEl}
      onClose={() => closePopover("help")}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      PaperProps={{
        style: {
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
          width: "40%",
          overflow: "hidden",
          marginTop: "13px",
        },
      }}
    >
      <div>
        <div
          style={{
            backgroundColor: "rgb(233, 236, 239)",
            padding: "14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontSize: "18px",
              fontWeight: "bold",
              color: "#666666",
            }}
          >
            Help
          </Typography>
          <HighlightOffIcon
            onClick={() => closePopover("help")}
            sx={{ fontSize: "20px", cursor: "pointer", color: "#666666" }}
          />
        </div>

        <div style={{ padding: "16px" }}>
          <Suspense fallback={<div>Loading Help Content...</div>}>
            <HelpTemplate />
          </Suspense>
        </div>

        <div style={{ display: "flex", justifyContent: "center", padding: "12px" }}>
          <a
            className="aboutus"
            href="https://www.pragvastechnologies.com/contact"
            target="_blank"
            rel="noopener noreferrer"
          >
            Contact Us
          </a>
          &nbsp; | &nbsp; Version {versionNo}
        </div>
      </div>
    </Popover>
  )}

  {showFAQ && (
    <FAQ
      anchorEl={FAQAnchor}
      onOpen={() => {}}
      onClose={() => setShowFAQ(false)}
      filtersaAllObject={FAQTemplateMasterControls}
      Credentials={Credentials}
    />
  )}
</>



            {/* Profile */}
            <Nav.Link>
              <Tooltip title="Your Profile">
                <Avatar
                  sx={{
                    bgcolor: "#e0f3f3",
                    width: 36,
                    height: 36,
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "rgb(201, 237, 237)",
                      transform: "scale(1.05)",
                      transition: "all 0.3s ease",
                    },
                  }}
                  onClick={(e) => openPopover(e, "profile")}
                >
                  <span
                    style={{
                      color: "#564f4f",
                      fontSize: "16px",
                      fontWeight: "600",
                    }}
                  >
                    {Credentials?.UserName?.match(/\b(\w)/g)}
                  </span>
                </Avatar>
              </Tooltip>

              <Popover
                open={Boolean(profileAnchorEl)}
                anchorEl={profileAnchorEl}
                onClose={() => closePopover("profile")}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "left",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "left",
                }}
              >
                <div
                  style={{
                    width: "250px",
                    color: "black",
                    fontStyle: "normal",
                  }}
                >
                  <List>
                    {/* About Button */}
                    <ListItem
                      button
                      onClick={() => {
                        // setProfileOption("about");
                        setAboutModal(true);
                        closePopover("profile");
                      }}
                      sx={{ height: "50px" }} // Adjust height here
                    >
                      <InfoIcon sx={{ color: "blue", marginRight: "12px" }} />
                      About
                    </ListItem>
                    <Divider
                      sx={{ borderColor: "#bde4f0", borderWidth: "1px" }}
                    />

                    {/* Change Password Button */}
                    <ListItem
                      button
                      onClick={() => {
                        navigate("/ChangePassword", { state: { changePasswordModal: true, Credentials } });
                        closePopover("profile");
                      }}
                      sx={{ height: "50px" }} // Adjust height here
                    >
                      <KeyIcon sx={{ color: "blue", marginRight: "12px" }} />
                      Change Password
                    </ListItem>
                    <Divider
                      sx={{ borderColor: "#bde4f0", borderWidth: "1px" }}
                    />

                    {/* Logout Button */}
                    <ListItem
                      button
                      onClick={handleLogout}
                      sx={{ height: "50px" }}
                    >
                      <SettingsPowerIcon
                        sx={{ color: "blue", marginRight: "12px" }}
                      />
                      Logout
                    </ListItem>
                  </List>
                </div>
              </Popover>
            </Nav.Link>
          </Nav>

          {/* About Dialog */}
          {aboutModal && (
            <AboutModal
            show={aboutModal}
            handleClose={showAboutModalClose}
            Credentials={Credentials}
           />
          )}

        </Navbar>

        <Container fluid className="content-container">
          <Routes location={location} key={location.key}>
              <>
              <Route path="/ChangePassword" element={<RedirectChangePassword />} />
              <Route path="/" element={<QMSDashboard />} />
              {/* <Route path="/:formType" element={<OperationForm/>} /> */}
              <Route path="/:formType" element={<OperationForm scrollContainerRef={scrollContainerRef}/>} />
              
                <Route
                  path="/UserModal"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      {/* <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                            color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Users"}
                        </Modal.Title>
                      </Modal.Header> */}

                      {/* <div style={contentContainerStyle}> */}
                        <UserManagementUser  />
                      {/* </div> */}
                    </Suspense>
                  }
                />

                <Route
                  path="/Role"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      {/* <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Roles"}
                        </Modal.Title>
                      </Modal.Header> */}

                      {/* <div style={contentContainerStyle}> */}
                        <UserManagementUser  />
                      {/* </div> */}
                    </Suspense>
                  }
                />

                <Route
                  path="/UserManagementSettings"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Settings"}
                        </Modal.Title>
                      </Modal.Header>

                      <div style={contentContainerStyle}>
                        <UserManagementUser />
                      </div>
                    </Suspense>
                  }
                />

                <Route
                  path="/CompanyInfo"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Company Informations"}
                        </Modal.Title>
                      </Modal.Header>

                      <div style={contentContainerStyle}>
                        <UserManagementUser />
                      </div>
                    </Suspense>
                  }
                />
               <Route
                  path="/LoginSettings"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"User Login Settings"}
                        </Modal.Title>
                      </Modal.Header>

                      <div style={contentContainerStyle}>
                        <UserManagementUser />
                      </div>
                    </Suspense>
                  }
                />
                <Route
                  path="/Report"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      {/* <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Report Template"}
                        </Modal.Title>
                      </Modal.Header> */}

                      {/* <div style={contentContainerStyle}> */}
                        <ReportTemplate />
                      {/* </div> */}
                    </Suspense>
                  }
                />
                 <Route
                  path="/Configuration"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      {/* <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Approval WorkFlow Configuration"}
                        </Modal.Title>
                      </Modal.Header> */}

                      {/* <div style={contentContainerStyle}> */}
                        <ReportTemplate />
                      {/* </div> */}
                     </Suspense>
                  }
                />
                 <Route
                  path="/AuditTrail"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                      {/* <Modal.Header style={modalHeaderStyle}>
                        <Modal.Title
                          id="contained-modal-title-vcenter"
                          style={{
                             color: "#666666",fontWeight: "normal",
                            fontSize: "15px",
                            fontStyle: "normal",
                          }}
                        >
                          {"Audit Trail"}
                        </Modal.Title>
                      </Modal.Header>

                      <div style={contentContainerStyle}> */}
                        <AuditTrail/>
                      {/* </div> */}
                    </Suspense>
                  }
                />
                {(process.env.REACT_REMOTE_APP==true) &&
                 <Route
                  path="/LicenseViewDts"
                  element={
                    <Suspense
                      fallback={<div>Loading Remote Application...</div>}
                    >
                        <Licensemanagement/>
                    </Suspense>
                  }
                />
                }
                   {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
              </>
            {/* ) : (
              <Route path="/" element={<QMSDashboard />} /> // Default route
            )} */}
          </Routes>
        </Container>
      </div>
      <NotificationContainer/>
    </div>
  );
};
const mapStateToProps = (state) => {
  return {
    SidebarOptions: state.template.SidebarFlow,
    Credentials: state.template.Credentials,
  };
};
// export default QMSSidebar;
const mapDispatchToProps = (dispatch) => {
  return {
    dispatcSidebarOptions: (data) => dispatch(AddSidebar(data)),
    dispatcToken: (data) => dispatch(AddCredentials(data)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(QMSSidebar);
