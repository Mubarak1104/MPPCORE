import React, { useEffect, useRef } from "react";
import { Form, Row, Col } from "react-bootstrap";
import { ErrorMessage, useFormikContext } from "formik";

const FileUpload = ({ fieldName, description, setFieldValue, setFieldError, handleBlur, touched, errors, requiredsymbol, isReadOnly }) => {
  // console.log("FileUploadErrorMessage",fieldName, description, setFieldValue, handleBlur, touched, errors, requiredsymbol, isReadOnly)
  const fileInputRef = useRef(null);
  const { values } = useFormikContext(); // Access Formik context

  // Watch for values reset
  useEffect(() => {
    if (!values[fieldName] && fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear file input manually
    }
  }, [values[fieldName]]);
  return (
    <React.Fragment>
      <Form.Group as={Row} controlId={fieldName}>
        <Form.Label column sm="4" className={requiredsymbol}>
          {description}
        </Form.Label>
        <Col sm="7">
          <Form.Control
            type="file"
            name={fieldName}
            ref={fileInputRef}
            // onChange={(event) => {
            //   const file = event.currentTarget.files[0]; // Get actual file object
            //   setFieldValue(fieldName, file|| null); // Store file object in Formik
            // }}
            onChange={(event) => {
              const file = event.currentTarget.files[0]; 
              setFieldValue(fieldName, file || null);
              setFieldError(fieldName, ""); // Clears previous errors
            }}
            onBlur={handleBlur}
            isInvalid={touched[fieldName] && errors[fieldName]}
            disabled={isReadOnly}
            autoComplete="off"
          />
          <Form.Control.Feedback type="invalid">
            <div style={{ color: "red", marginTop: "0.25rem" }}>
              <ErrorMessage name={fieldName} />
            </div>
          </Form.Control.Feedback>
        </Col>
      </Form.Group>
      <br />
    </React.Fragment>
  );
};

export default FileUpload;
