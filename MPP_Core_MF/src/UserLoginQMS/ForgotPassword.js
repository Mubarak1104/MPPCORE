import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { NotificationManager } from "react-notifications";
import { Formik, Field, ErrorMessage, Form as FormikForm } from "formik";
import * as Yup from "yup";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";

const ForgotPassword = ({ isOpen, onClose }) => {
  // Validation schema
  const validationSchema = Yup.object().shape({
    username: Yup.string()
      .required("Username is required")
      .min(4, "Username must be at least 4 characters"),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const response = await fetch(
        process.env.REACT_APP_WEB_API_URL + `User/ForgotPassword/${values.username}`, // API URL with username
        { method: "GET" }
      );

      const data = await response.json();

      if (data.StatusCode === 1) {
        NotificationManager.success(
          "Forgot password: Password sent to your email successfully. Please check it",
          "Success",
          5000
        );
        onClose();
      } else {
        NotificationManager.error(data.Message, "Failed");
      }
    } catch (error) {
      NotificationManager.error("An error occurred.", "Error");
    }
    setSubmitting(false);
  };

  return (
    <Modal show={isOpen} onHide={onClose} centered>
      {/* Header */}
      <Modal.Header
      
          style={{
                      backgroundColor: "transparent",
                      borderBottom: "none",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      position: "relative",
                    }}
      >
        {/* Close Icon */}
        <HighlightOffIcon
          onClick={onClose}
            sx={{
            fontSize: "30px",
            cursor: "pointer",
            color: "#3a3b3b",
            position: "absolute",
            left: "450px",
          }}
        />
        {/* Large centered "?" icon */}
                <div
          style={{
            width: "60px",
            height: "60px",
            backgroundColor: "#007bff",
            borderRadius: "50%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            fontSize: "36px",
            fontWeight: "bold",
            margin: "10px auto 5px",
          }}
        >
          ?
        </div>

        {/* Title text */}
        <div
          style={{
            fontSize: "20px",
            color: "#333",
            marginBottom: "10px", // Reduced bottom margin
          }}
        >
          Forgot Password?
        </div>
      </Modal.Header>

      {/* Body */}
      <Modal.Body style={{ padding: "24px", marginTop: "5px" }}>
        <p
          style={{
            marginTop: "5px",
            marginBottom: "15px",
            color: "#555",
            textAlign: "center",
            fontSize: "18px",
          }}
        >
          Please enter your username. We will send you a temporary password.
        </p>

        <Formik
          initialValues={{ username: "" }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <FormikForm>
              {/* Input Field */}
              <Form.Group controlId="formUsername" style={{ marginBottom: "20px" }}>
                <Field
                  type="text"
                  name="username"
                  placeholder="Enter username"
                  className="form-control"
                   autoComplete="off"
                  style={{
                    padding: "10px",
                    borderRadius: "5px",
                    border: "1px solid #ccc",
                    fontSize: "16px",
                    width: "90%",
                    margin: "0 auto",
                    display: "block",
                  }}
                />
                <ErrorMessage name="username" component="div" style={{ color: "red", fontSize: "14px", textAlign: "center" }} />
              </Form.Group>

              {/* Submit Button */}
              <Button
                variant="primary"
                type="submit"
                disabled={isSubmitting}
                style={{
                  width: "90%",
                  padding: "10px",
                  fontSize: "16px",
                  borderRadius: "5px",
                  backgroundColor: "#007bff",
                  borderColor: "#007bff",
                  margin: "0 auto",
                  display: "block",
                }}
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </Button>
            </FormikForm>
          )}
        </Formik>
      </Modal.Body>
    </Modal>
  );
};

export default ForgotPassword;

