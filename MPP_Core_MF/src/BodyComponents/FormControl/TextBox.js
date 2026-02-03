import React from "react";
import { Form, Row, Col } from "react-bootstrap";
import { ErrorMessage } from "formik";

const TextBox = ({
  fieldName,
  description,
  value,
  handleChange,
  handleBlur,
  touched,
  errors,
  requiredsymbol,
  isReadOnly,
  maxlength,
  AutoComplete,
  rowData
}) => {
  // If AutoComplete is set, override with CreatedBy.UserName
  if (AutoComplete) {
    value = rowData?.CreatedBy?.UserName || "";
  }

// Handle cases where value is an object
// if (typeof value === "object" && value !== null) {
//   const parentKey = fieldName;

//   // Case-insensitive match (important because of naming differences)
//   const matchKey = Object.keys(value).find(
//     (key) => key.toLowerCase() === parentKey.toLowerCase()
//   );

//   if (matchKey && (typeof value[matchKey] === "string" || typeof value[matchKey] === "number" || typeof value[matchKey] === "boolean")) {
//     // ✅ Use the matching primitive
//     value = value[matchKey];
//   } else {
//     // fallback → pick the last primitive only
//     const primitiveKeys = Object.keys(value).filter(
//       (key) =>
//         typeof value[key] === "string" ||
//         typeof value[key] === "number" ||
//         typeof value[key] === "boolean"
//     );

//     value = primitiveKeys.length > 0 ? value[primitiveKeys[primitiveKeys.length - 1]] : "";
//   }
// }

 // 🔹 Normalize object values
  if (typeof value === "object" && value !== null) {
    // Case 1: object contains "value" → use that
    if (value.hasOwnProperty("value")) {
      value = value.value;
    }
    // Case 2: object contains key that matches fieldName (case-insensitive)
    else {
      const matchKey = Object.keys(value).find(
        (key) => key.toLowerCase() === fieldName.toLowerCase()
      );

      if (matchKey && typeof value[matchKey] === "string") {
        value = value[matchKey];
      } else {
        // Fallback → pick first primitive string/number/boolean
        const primitiveKeys = Object.keys(value).filter(
          (key) =>
            typeof value[key] === "string" ||
            typeof value[key] === "number" ||
            typeof value[key] === "boolean"
        );

        value = primitiveKeys.length > 0 ? value[primitiveKeys[0]] : "";
      }
    }
  }


  return (
    <React.Fragment>
      <Form.Group as={Row} controlId={fieldName}>
        <Form.Label column sm="4" className={requiredsymbol}>
          {description}
        </Form.Label>
        <Col sm="7">
          <Form.Control
            type="text"
            name={fieldName}
            placeholder={description}
            value={value || ""}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={touched[fieldName] && errors[fieldName]}
            disabled={isReadOnly}
            autoComplete="off"
            maxLength={maxlength}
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

export default TextBox;

