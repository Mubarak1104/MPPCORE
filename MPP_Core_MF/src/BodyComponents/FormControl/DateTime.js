import React, { useState,useEffect } from "react";
import { Row, Button, ButtonToolbar } from "react-bootstrap";
import { Col, Form } from "react-bootstrap";


const formatDateTime = (dateTime) => {
  if (!dateTime) return "-";
  const date = new Date(dateTime);
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).replace(",", ""); // Replace the comma with an empty string
};
const DateTime = ({ description, values, setFieldValue,isReadOnly,rowData,requiredsymbol}) => {
  const fieldName = description.replace(/\s+/g, "");
  const dateValue = values?.[fieldName] || null;
   // State to track the enabled status of buttons

   const [isStartEnabled, setIsStartEnabled] = useState(false);
   const [isEndEnabled, setIsEndEnabled] = useState(rowData?.["Start Datetime"]? true : false);
   const [startDateTime, setstartDateTime] = useState(rowData?rowData["Start Datetime"]:"-");
   const [endDateTime, setendDateTime] = useState(rowData?rowData["End Datetime"]:"-");

//  console.log("rowDataDate",JSON.stringify(rowData))
  useEffect(() => {
    // Enable "Start" button if not in read-only mode
    if (!isReadOnly) {
      setIsStartEnabled(true);
    }

    // Enable "End" button if "Start" has a value in rowData or formValues
    if (description === "End") {
      setIsEndEnabled(!!rowData?.Start || !!values?.Start);
    }
  }, [description, isReadOnly, rowData, values]);

//  const handleDatetimeAction = (fieldName) => {
//     const currentTime = new Date().toISOString();
//     setFieldValue(fieldName, currentTime); // Dynamically set the datetime value
//   };
const handleStartDatetimeAction = (fieldName) => {
  const currentTime = formatDateTime(new Date());
  setFieldValue("Start_Datetime", currentTime); // Dynamically set the datetime value
setstartDateTime(currentTime)
  if (fieldName === "Start") {
    setIsEndEnabled(true); // Enable "End" button when "Start" is set
  }
};
const handleEndDatetimeAction = (fieldName) => {
  const currentTime =formatDateTime(new Date());
  setFieldValue("End_Datetime", currentTime); // Dynamically set the datetime value
  setendDateTime(currentTime)
  if (fieldName === "End") {
    setIsEndEnabled(true); // Enable "End" button when "Start" is set
  }
};
useEffect(() => {
if (rowData && rowData._id) {
  // Dynamically get the nested value
  const preStartValue = rowData?.["Start Datetime"];
  if (preStartValue) {
    setFieldValue("Start_Datetime", preStartValue); 
  }
  const preEndValue = rowData?.["End Datetime"];
  if (preEndValue) {
    setFieldValue("End_Datetime", preEndValue); 
  }
}
}, [rowData, setFieldValue]);

  return (
    <React.Fragment>
    <Form.Group as={Row} controlId={fieldName}>
      <Form.Label column sm="2" className={requiredsymbol}>
        {description}
      </Form.Label>
      <Col sm="6">        {/* {description =="Record Datetime" && */}
      <Row className="col-md-3 offset-md-4">
        
        <ButtonToolbar style={{ gap: "16px", display: "flex", alignItems: "center",flexWrap: "nowrap", }}>
          {/* Button */}
        
          <Button
            variant="primary"
            onClick={() => handleStartDatetimeAction("Start")}
            disabled={
              isReadOnly || (description === "Start" && !isStartEnabled) || 
              (description === "End" && !isEndEnabled) || (startDateTime)
            }
            style={{
              minWidth: "80px", // Set minimum width
            }}
          >
            {/* {description} */}Start
          </Button>
          {/* Label Box */}
          <div
           style={{
            display: "inline-block",
            minWidth: "190px",
            textAlign: "center",
            padding: "8px 16px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            backgroundColor: "#f8f9fa",
            fontSize: "16px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          >
            {/* {dateValue ? ( */}
           
              <span>{startDateTime? startDateTime :"-"}</span>
            {/* ) : (
              <span>-</span>
            )} */}
          </div>
         
        </ButtonToolbar>
      </Row>
      <br />

      <Row className="col-md-3 offset-md-4">
        
      <ButtonToolbar style={{ gap: "16px", display: "flex", alignItems: "center",flexWrap: "nowrap", }}>
        {/* Button */}
        <Button
          variant="primary"
          onClick={() => handleEndDatetimeAction("End")}
          disabled={
            isReadOnly || (startDateTime ? false:true) || (endDateTime)
          }
          style={{
            minWidth: "80px", // Set minimum width
          }}
        >
          {/* {description} */}End
        </Button>

        {/* Label Box */}
        <div
         
          style={{
            display: "inline-block",
            minWidth: "190px",
            textAlign: "center",
            padding: "8px 16px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            backgroundColor: "#f8f9fa",
            fontSize: "16px",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
     
        >
          {/* {dateValue ? ( */}
          
            <span>{endDateTime? endDateTime :"-"}</span>
          {/* ) : (
            <span>-</span>
          )} */}
        </div>
      </ButtonToolbar>
    </Row>
{/* } */}
</Col>
    </Form.Group>
     <br />
     </React.Fragment>
  );
  
};

export default DateTime;
