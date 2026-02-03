// TextArea.js
import React from "react";
import { Form, Row, Col } from "react-bootstrap";
import { ErrorMessage } from "formik";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css"; // Quill's default theme
import "./Style.css"

const TextArea = ({
  fieldName,
  description,
  value,
  handleChange,
  handleBlur,
  touched,
  errors,
  requiredsymbol,
  isReadOnly,
}) => {
  // Quill toolbar config (customizable)
  const modules = {
    toolbar: [
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["link", "image"],
      ["clean"],
    ],
  };

  const formats = [
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "link",
    "image",
  ];

  return (
    <React.Fragment>
      <Form.Group as={Row} controlId={fieldName}>
        <Form.Label column sm="4" className={requiredsymbol}>
          {description}
        </Form.Label>
        <Col sm="7">
          <div
            style={{
              border: errors[fieldName] && touched[fieldName] ? "1px solid red" : "0px",
              borderRadius: "3px"
            }}
            onBlur={handleBlur}
          >
            <ReactQuill
              value={value}
              readOnly={isReadOnly}
              // modules={modules}
              // formats={formats}
              onChange={(val) => handleChange({ target: { name: fieldName, value: val } })}
              placeholder={`Enter ${description}`}
              className="description-editor"
              style={{
                borderBottom: errors[fieldName] && touched[fieldName] ? "1px solid red" : "0px",
              }}
            />
          </div>
          {touched[fieldName] && errors[fieldName] && (
            <div style={{ color: "red", marginTop: "0.25rem" }}>
              <ErrorMessage name={fieldName} />
            </div>
          )}
        </Col>
      </Form.Group>
      <br />
       <br />
    </React.Fragment>
    
  );
};

export default TextArea;
