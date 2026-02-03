// components/Filter.js
/*Author: Mubarak R.
Date: 05/08/2025
Description:
- TMS Related New Date Filter functionality 
Ticket: MPPL- 264
*/
import React, { forwardRef } from "react";
import { Form, Row, Col } from "react-bootstrap";
import DatePicker from "react-datepicker";
import { ErrorMessage } from "formik";
import "react-datepicker/dist/react-datepicker.css";
import { FaCalendarAlt } from "react-icons/fa";

// Custom input with icon
const CustomDateInput = forwardRef(({ value, onClick, placeholder }, ref) => (
  <div className="input-group">
    <input
      type="text"
      className="form-control"
      onClick={onClick}
      value={value}
      placeholder={placeholder}
      readOnly
      ref={ref}
    />
    <span className="input-group-text" onClick={onClick} style={{ cursor: "pointer" }}>
      <FaCalendarAlt />
    </span>
  </div>
));

const DateFilter = ({
  fieldName,
  description,
  value,
  setFieldValue,
  handleBlur,
  touched,
  errors,
  isReadOnly,
  requiredsymbol,
  minDate,
}) => {
  return (
    <>
      <Form.Group as={Row} controlId={fieldName} style={{ marginBottom: "12px" }}>
        <Form.Label column sm="4" className={requiredsymbol}>
          {description}
        </Form.Label>
        <Col sm="12">
          {/* <DatePicker
            selected={value}
            onChange={(date) => setFieldValue(fieldName, date)}
            onBlur={handleBlur}
            disabled={isReadOnly}
            dateFormat="MMMM dd, yyyy"
            placeholderText={description}
            minDate={
              fieldName.toLowerCase().includes("from") ? null : minDate || null
            }
            name={fieldName}
            id={fieldName}
            customInput={
              <CustomDateInput placeholder={description} />
            }
          /> */}
<DatePicker
  selected={value}
  onChange={(date) => {
    if (date) {
      const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()); // remove time zone shift
      setFieldValue(fieldName, localDate);
      console.log("localDate",localDate)
    } else {
      setFieldValue(fieldName, null);
    }
  }}
  onBlur={handleBlur}
  disabled={isReadOnly}
  dateFormat="MMMM dd, yyyy"
  placeholderText={description}
  minDate={fieldName.toLowerCase().includes("from") ? null : minDate || null}
  highlightDates={[new Date()]} // highlight today
  todayButton="Today"
  name={fieldName}
  id={fieldName}
  customInput={<CustomDateInput placeholder={description} />}
/>

          {touched[fieldName] && errors[fieldName] && (
            <div style={{ color: "red", marginTop: "4px", fontSize: "12px" }}>
              <ErrorMessage name={fieldName} />
            </div>
          )}
        </Col>
      </Form.Group>
    </>
  );
};

export default DateFilter;
