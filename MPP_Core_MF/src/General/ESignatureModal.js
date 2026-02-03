import React, { useState, useEffect } from "react";
import { Modal, Button, Row, Col, Form, ButtonToolbar } from "react-bootstrap";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import CloseIcon from "@mui/icons-material/Close";
import { connect } from "react-redux";
import { AddCredentials } from "../redux/TemplateSlice";
import { useDispatch } from "react-redux";
import LoadingSpinnerFunc from "../LoadingSpinner/LoadingSpinnerFunc";
// const LogedDts = sessionStorage.getItem("token");
// const Credentials = JSON.parse(LogedDts); // Replace with the path to your ReactAPI module
const ESignatureModal = ({ onHide, username, activity, parentcallback,Token, ...props }) => {
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState({});
  const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(false);
  const [maxPassword, setMaxPassword] = useState("");
  const [minPassword, setMinPassword] = useState("");
  const Credentials=props.Credentials;
 

  const closeModal = () => {
    onHide();
    clearData();
  };

  const clearData = () => {
    setPassword("");
    setReason("");
    setErrors({});
  };

  const validatePassword = (value) => {
    if (!value) return "Please enter the E-Signature Password.";
    return "";
  };

  const validateReason = (value) => {
    if (!value) return "Please enter the E-Signature Reason.";
    return "";
  };

  const handleValidation = () => {
    const validationErrors = {
      Password: validatePassword(password),
      Reason: validateReason(reason),
    };
    setErrors(validationErrors);
    return validationErrors;
  };

  const isValid = (validationErrors) => {
    return Object.values(validationErrors).every((error) => !error);
  };

  const saveData = (event) => {
    event.preventDefault();
    const validationErrors = handleValidation();
    if (isValid(validationErrors)) {
      setLoadingSpinnerShow(true);
      fetch(process.env.REACT_APP_WEB_API_URL+`Account/VerifyESigMod`,{
          method: "POST",
          headers: {
            Authorization: `Bearer ${Credentials?.token}`,
            "Content-Type": "application/json",
          },
            body: JSON.stringify({
              UserName: username,
              Password: password,
            }),
        }
      )
        .then((res) => res.json())
        .then((result) => {
          // console.log("result"+ result)
          if (result.StatusCode === 200) {
            setLoadingSpinnerShow(false);
            parentcallback(reason,"",event);
            clearData();
          } else {
            setLoadingSpinnerShow(false);
            NotificationManager.warning(result.Message, "Failed");
          }
        })
        .catch(() => {
          setLoadingSpinnerShow(false);
          NotificationManager.error("Something went wrong", "Failed");
        });
    }
  };



  return (
    <div className="container">
      <LoadingSpinnerFunc show={loadingSpinnerShow} />
      <Modal {...props} backdrop="static" keyboard={false} centered>
        <Modal.Header  style={{
          //marginTop: "10px",
          border: "1px solid #ccc", // Outline border
          //borderRadius: "8px", // Rounded corners
          padding: "10px", // Space inside the border
          //boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
          backgroundColor: "rgb(188 229 229)", // Background color as a string
          color: "#666666",fontWeight: "normal",
        }}>
          <Modal.Title id="contained-modal-title-vcenter" style={{   color: "#666666",fontWeight: "normal", fontSize: "20px", fontStyle: "normal" }}>E-Signature</Modal.Title>
          {/* <CloseIcon onClick={closeModal} style={{marginLeft:"600px"}}/> */}
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col sm={14}>
              <Form>
               
                <Form.Group  className="mb-3">
                  <Form.Label column sm={4} className="lblHdrclass">
                  User Name
                  </Form.Label>
                  <Col sm={12}>
                    <Form.Control
                       type="text"
                      value={username}
                      placeholder="User name"
                      maxLength={30}
                      readOnly
                    />
                   
                  </Col>
                </Form.Group>
                <Form.Group  className="mb-3">
                  <Form.Label column sm={4} className="lblHdrclass">
                  Activity
                  </Form.Label>
                  <Col sm={12}>
                    <Form.Control
                       type="text"
                      value={activity}
                      placeholder="Activity"
                      maxLength={30}
                      readOnly
                    />
                   
                  </Col>
                </Form.Group>
                <Form.Group  className="mb-3">
                  <Form.Label column sm={4} className="lblHdrclass required" >
                    Password
                  </Form.Label>
                  <Col sm={12}>
                    <Form.Control
                   name="password-input" // Provide a unique name to prevent auto-fill
                   type="password"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   placeholder="Password"
                   maxLength={30}
                   onKeyUp={() => setErrors((prev) => ({ ...prev, Password: "" }))}
                   autoComplete="new-password" // Prevent auto-fill
                   data-lpignore="true" // Ignore LastPass or similar plugins
                   data-form-type="password" // Hint for some browsers
                    />
                    {errors.Password && (
                      <div className="text-danger">{errors.Password}</div>
                    )}
                  </Col>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label column sm={4} className="lblHdrclass required">
                    Reason
                  </Form.Label>
                  <Col sm={12}>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Reason"
                      maxLength={256}
                      onKeyUp={() => setErrors((prev) => ({ ...prev, Reason: "" }))}
                    />
                    {errors.Reason && (
                      <div className="text-danger">{errors.Reason}</div>
                    )}
                  </Col>
                </Form.Group>
                
                 <Modal.Footer  style={{
            borderTop: "none", // Remove default border
            justifyContent: "flex-start", // Center align the button
            padding: "16px",
          }}>
            {/* <Button style={{
              backgroundColor: "blue",
              color: "#fff",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "none",
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
            }} variant="primary" onClick={saveData}>
              Submit
            </Button>
            <Button style={{
              backgroundColor: "gray",
              color: "#fff",
              padding: "8px 16px",
              borderRadius: "8px",
              border: "none",
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
              
            }} onClick={closeModal}>
              Cancel
            </Button> */}
            <div className="text-center">
          <Button type="submit" variant="success" onClick={saveData}>Submit</Button>
          <Button variant="btn btn-primary" onClick={closeModal} className="ms-2" >
            Cancel
          </Button>
        </div>
          </Modal.Footer>
              </Form>
            </Col>
          </Row>
        </Modal.Body>
       
      </Modal>
      <NotificationContainer />
    </div>
  );
};

// export default ESignatureModal;
const mapStateToProps = (state) => {
  return {
    Credentials: state.template.Credentials
  };
};
// export default QMSSidebar;
const mapDispatchToProps = (dispatch) => {
  return {
    dispatcToken: (data) => dispatch(AddCredentials(data))
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(ESignatureModal);
