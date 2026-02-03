import React, { useState, useEffect  } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Modal, Button, Form } from "react-bootstrap";
import { Formik, Field, Form as FormikForm, ErrorMessage } from "formik";
import * as Yup from "yup";
import KeyIcon from "@mui/icons-material/Key";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import "react-notifications/lib/notifications.css";
import { logout } from "../redux/authSlice";
import { Link, useNavigate, useLocation,Navigate  } from "react-router-dom";
import {NotificationContainer,NotificationManager} from "react-notifications";
import { fetchUserSettings } from "../redux/userSettingsSlice";
const productCode = sessionStorage.getItem("MPPProductCode");

// const validationSchema = Yup.object().shape({
//   oldPassword: Yup.string().required("Current Login Password is required"),
//   newPassword: Yup.string()
//     .min(8, "Password must be at least 8 characters")
//     .matches(/[a-z]/, "Must contain at least one lowercase letter")
//     .matches(/[A-Z]/, "Must contain at least one uppercase letter")
//     .matches(/[0-9]/, "Must contain at least one number")
//     .required("New Login Password is required"),
//   confirmPassword: Yup.string()
//     .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
//     .required("Confirm Login Password is required"),
// });

const ChangePasswordModal = ({ show, handleClose,Credentials }) => {
  const dispatch = useDispatch();
  const { settings, status, error } = useSelector((state) => state.userSettings);
      const navigate = useNavigate();
        const location = useLocation();
  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [validationSchema, setValidationSchema] = useState(Yup.object().shape({}));

  useEffect(() => {
    if (Credentials) {
      dispatch(fetchUserSettings(Credentials));
    }
  }, [Credentials, dispatch]);
  // console.log("productCode",productCode)

  useEffect(() => {
    if (settings && settings.length > 0) {
      const minLengthSetting = settings.find((s) => s.SettingKey === "Minimum Number of Password Characters");
      const maxLengthSetting = settings.find((s) => s.SettingKey === "Maximum Number of Password Characters");

      const minLength = minLengthSetting ? parseInt(minLengthSetting.SettingValue, 10) : 8; // Default to 8 if not found
      const maxLength = maxLengthSetting ? parseInt(maxLengthSetting.SettingValue, 10) : 10; // Default to 10 if not found

      setValidationSchema(
        Yup.object().shape({
          oldPassword: Yup.string().required("Current Login Password is required"),
          newPassword: Yup.string()
            .min(minLength, `Password must be at least ${minLength} characters`)
            .max(maxLength, `Password must be at most ${maxLength} characters`)
            .matches(/[a-z]/, "Must contain at least one lowercase letter")
            .matches(/[A-Z]/, "Must contain at least one uppercase letter")
            .matches(/[0-9]/, "Must contain at least one number")
            .required("New Login Password is required"),
          confirmPassword: Yup.string()
            .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
            .required("Confirm Login Password is required"),
        })
      );
    }
  }, [settings]);

  const togglePasswordVisibility = (field) => {
    setShowPassword((prevState) => ({
      ...prevState,
      [field]: !prevState[field],
    }));
  };

  const handleSubmit = (values) => {
    if (Credentials.token) {
      fetch(process.env.REACT_APP_WEB_API_URL + "User/User_Change_Password", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + Credentials.token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
            AppUserId: Credentials.UserId,
            AppUserRoleId: Credentials.RoleId,
            NewPassword: values.newPassword, // Use values from Formik
            AppUserName: Credentials.UserName,
            AppUserRole: Credentials.RoleName,
            OldPassword: values.oldPassword, // Use values from Formik
            CompanyInformationId: Credentials.CompanyInformationId,
            xProductId: 1,
            XProductName:productCode,
            ModuleId: 32,
            ModuleName: "Users",
        }),
      })
        .then((res) => res.json())
        .then(
          (result) => {
            const resultMsg = result.Message;
            if (result.StatusCode == 1) { 
              NotificationManager.success(resultMsg, "User Change Password"); 
                        dispatch(logout());
                        sessionStorage.clear();
                        const WebAPIURL = localStorage.getItem('REACT_APP_WEB_API_URL');
                        const LoginAPIURL = localStorage.getItem('REACT_APP_LOGIN_API_URL');
                        localStorage.clear();
                        localStorage.setItem('REACT_APP_WEB_API_URL', WebAPIURL);
                        localStorage.setItem('REACT_APP_LOGIN_API_URL', LoginAPIURL);
                        navigate("/LogoutPage");                          
            } 
            else if(result.StatusCode === 0) {
              NotificationManager.warning(resultMsg,"User Change Password");
              // alert(resultMsg)
            } else {
              NotificationManager.error(resultMsg, "User Change Password");
             
            }
          },
          (error) => {
            NotificationManager.error(error, "User Change Password");
          
          }
        )
        .finally(() => {
          
        });
    } else {
      sessionStorage.clear();
      window.location.href = "/UserLogin";
    }
  };

  return (
    <div>
       <NotificationContainer /> 
   <Modal show={show} onHide={handleClose} 
       style={{ borderRadius: "8px", overflow: "hidden" }}>
      <Modal.Header
        style={{
          backgroundColor: "#e0f3f3",
          borderRadius: "8px",
          padding: "14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexDirection: "row",
          marginTop: "16px",
          marginLeft: "10px",
          marginRight: "10px",
        }}
      >
        <Modal.Title style={{ display: "flex", alignItems: "center", fontSize: "16px", color: "#666666", fontStyle: "normal" }}>
          <KeyIcon style={{ color: "blue", marginRight: "8px" }} /> Change Password
        </Modal.Title>
        <HighlightOffIcon
          onClick={handleClose}
          sx={{ fontSize: "20px", cursor: "pointer", color: "#666666" }}
        />
      </Modal.Header>
      <Modal.Body style={{ padding: "26px" }}>
        <Formik
          initialValues={{ oldPassword: "", newPassword: "", confirmPassword: "" }}
          validationSchema={validationSchema}
          onSubmit={(values, { resetForm }) => {
            handleSubmit(values); 
            resetForm();
            handleClose();
          }}
        >
          {({ isSubmitting }) => (
            <FormikForm>
              {["oldPassword", "newPassword", "confirmPassword"].map((field, index) => (
                <Form.Group className="mb-3" key={index} controlId={field}>
                  <Form.Label style={{ fontSize: "14px", fontStyle: "normal", color: "black" }}>
                    {field === "oldPassword" && "Current Login Password"}
                    {field === "newPassword" && "New Login Password"}
                    {field === "confirmPassword" && "Confirm Login Password"}
                  </Form.Label>
                  <div style={{ position: "relative" }}>
                    <Field
                      name={field}
                      type={showPassword[field] ? "text" : "password"}
                      className="form-control"
                      placeholder={
                        field === "oldPassword" ? "Current Password" :
                        field === "newPassword" ? "New Password" :
                        "Confirm Password"
                      }
                      style={{
                        backgroundColor: "#f5f5f5",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        color: "#666",
                        paddingRight: "40px",
                      }}
                    />
                    <span
                      onClick={() => togglePasswordVisibility(field)}
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        color: "#666",
                      }}
                    >
                      {showPassword[field] ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </span>
                  </div>
                  <ErrorMessage name={field} component="div" className="text-danger" />
                </Form.Group>
              ))}
              
              <Modal.Footer style={{ borderTop: "none", justifyContent: "flex-start", padding: "16px" }}>
                <Button type="submit" disabled={isSubmitting} variant="primary"  
                  style={{
                    backgroundColor: "blue",
                    color: "#fff",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
                  }}>
                  Save
                </Button>
                <Button variant="secondary" onClick={handleClose}  
                  style={{
                    backgroundColor: "gray",
                    color: "#fff",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
                  }}>
                  Cancel
                </Button>
              </Modal.Footer>
            </FormikForm>
          )}
        </Formik>
      </Modal.Body>
    </Modal> 
  
    </div>
   );
};

 export default ChangePasswordModal;
