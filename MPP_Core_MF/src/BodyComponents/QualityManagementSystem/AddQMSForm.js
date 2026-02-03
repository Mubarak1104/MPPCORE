import React, { useState, useEffect } from "react";
import { Modal, Button, Row, Col, Form, ButtonToolbar } from "react-bootstrap";
import { Formik, Field, Form as FormikForm, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import ESignatureModal from "../../General/ESignatureModal";
import CloseIcon from "@mui/icons-material/Close";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import Select from "react-select";
import { faCommentsDollar } from "@fortawesome/free-solid-svg-icons";
const AddQMSForm = ({ isIdleTimeOut, onHide, AddBtnObjValue, CollectionName,rowData,Token}) => {
  const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(false);
  const [dropdownOptions, setDropdownOptions] = useState({});
  const [eSigModalShow, setESigModalShow] = useState(false);
  const [username, setUserName] = useState("");
  const [activity, setActivity] = useState("");
  const [formValues,SetFormValues] = useState({})
  const [dropdownData, setDropdownData] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [isEndDisabled, setIsEndDisabled] = useState(true);
  const navigate = useNavigate();
  // Disable the "End" button after starting for 5 seconds
  
  const handleDatetimeAction = (description, values) => {
    const currentTime = new Date().toISOString();
  
    if (description === "Start Datetime") {
      // Set the start time and update values
      setStartTime(currentTime);
      values["StartDatetime"] = currentTime; // Dynamically set the value
  
      // Disable the "End" button initially and enable it after 5 seconds
      setIsEndDisabled(true);
      setTimeout(() => {
        setIsEndDisabled(false);
      }, 5000);
    } else if (description === "End Datetime") {
      // Set the end time and update values
      setEndTime(currentTime);
      values["EndDatetime"] = currentTime; // Dynamically set the value
    }
  };
  

  useEffect(() => {
    if (isIdleTimeOut) {
      navigate("/"); // React Router's navigate to ensure controlled navigation
    }
  }, [isIdleTimeOut, navigate]);
  
  
  const handleSubmit = (values) => {
    //setSubmitting(true);
    // console.log("First 3", values);
     const errors = validationSchema;
     SetFormValues(values)
   // if (Object.keys(errors).length === 0) {
      setLoadingSpinnerShow(true);
      setESigModalShow(true);
      setUserName("Mubarak"); // Replace with dynamic username if needed
      if (rowData) {
        setActivity("Update Page");
      } else {
        setActivity("Add Page");
      }
    // } else {
    //   setLoadingSpinnerShow(false);
    //   console.log("Validation errors:", errors);
    // }
  };
  
 
  const handleCallback = async (values) => {
    // Dynamically construct the payload using AddBtnObjValue.FormControls
    const payload = AddBtnObjValue.FormControls.reduce((acc, control) => {
      const fieldName = control.Properties.Description.replace(/\s+/g, ""); // Field name as used in initialValues
      const originalKey = control.Properties.Description; // Original key as described in FormControls
      acc[originalKey] = formValues[fieldName];
      return acc;
    }, {});
  
    // Additional fields
    payload.CreatedBy = {
      UserId: 3,
      UserName: "Mubarak",
      Role: "Admin",
    };
    payload.CreateDatetime = new Date().toISOString();
    payload.IsActive = true;
  
 
  
    try {
      let response;
      if (rowData && rowData._id) {
        // Update operation
        const updateUrl =  process.env.REACT_APP_LOGIN_API_URL+`MPPCore/updateCollectionById/${rowData._id}?CollectionName=${CollectionName}`;
        response = await fetch(updateUrl, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${Token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      } else {
        // Insert operation
        const insertUrl =  process.env.REACT_APP_LOGIN_API_URL+`MPPCore/InsertCollection?CollectionName=${CollectionName}`;
        response = await fetch(insertUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${Token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      }
  
      //const result = await response.json();
    
      NotificationManager.success(
        rowData ? `Record updated successfully in ${CollectionName}` : `Record added successfully in ${CollectionName}`
      );
      //refreshcallback();
      //alert(rowData ? "Record updated successfully." : "Record added successfully.");
      onHide(); // Close modal
      // if (response.ok && result.StatusCode === 1) {
      //   alert(rowData ? "Record updated successfully." : "Record added successfully.");
      //   onHide(); // Close modal
      // } else {
      //   alert("Failed to process the request.");
      // }
    } catch (error) {
      console.error("Error submitting form:", error);
    
    }
  };
  const fetchDropdownData = async (collectionName, description) => {
    try {
      const response = await fetch(
         process.env.REACT_APP_LOGIN_API_URL+`MPPCore/GetFilteredData`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${Token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            CollectionName: collectionName,
            Columns: [description, "_id"],
          }),
        }
      );
  
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.statusText}`);
      }
  
      const data = await response.json();
      return data; // Return the fetched data
    } catch (error) {
      console.error("Error fetching dropdown data:", error);
      return null;
    }
  };
  
  useEffect(() => {
    const fetchAllDropdowns = async () => {
      const dropdownControls = AddBtnObjValue.FormControls.filter(
        (control) => control.FormControlName === "Dropdown"
      );
  
      const dataPromises = dropdownControls.map(async (control) => {
        const collectionName = control.Properties["Internal Collection List"]?.CollectionName;
        const description = control.Properties.Description;
  
        if (collectionName && description) {
          const fetchedData = await fetchDropdownData(collectionName, description);
          return { [description]: fetchedData };
        }
  
        return null;
      });
  
      const resolvedData = await Promise.all(dataPromises);
      const formattedData = resolvedData.reduce((acc, data) => ({ ...acc, ...data }), {});
      setDropdownData(formattedData);
    };
  
    fetchAllDropdowns();
  }, []);

  // Dynamically build Yup validation schema
  const validationSchema = Yup.object(
    AddBtnObjValue.FormControls?.reduce((acc, control) => {
      if (control.FormControlName === "TextBox") {
        const { Description, Validations } = control.Properties;
        const fieldName = Description.replace(/\s+/g, ""); // Remove spaces from the description to create a field name

        let fieldValidation = Yup.string();

        // Apply validations for the TextBox
        if (Validations) {
          if (Validations.Required)
            fieldValidation = fieldValidation.required(`${Description} is required.`);
          if (Validations.Minlength)
            fieldValidation = fieldValidation.min(
              Validations.Minlength,
              `${Description} must be at least ${Validations.Minlength} characters.`
            );
          if (Validations.Maxlength)
            fieldValidation = fieldValidation.max(
              Validations.Maxlength,
              `${Description} cannot exceed ${Validations.Maxlength} characters.`
            );
        }

        acc[fieldName] = fieldValidation;
      }

      // Handle Dropdown validation
      if (control.FormControlName === "Dropdown") {
        const { Description, Validations, Data } = control.Properties;
        const fieldName = Description.replace(/\s+/g, ""); // Remove spaces from the description to create a field name

        let fieldValidation = Yup.string();

        // Check if dropdown has required validation
        if (Validations && Validations.Required) {
          fieldValidation = fieldValidation.required(`${Description} is required.`);
        }

        // Ensure the dropdown data is populated before applying validation
        const options = Data?.[0]?.itmes || [];
        if (options.length === 0) {
          fieldValidation = fieldValidation.required(`${Description} must have at least one option.`);
        }

        acc[fieldName] = fieldValidation;
      }
        // Handle Datetime validation
        if (control.FormControlName === "Date/time") {
          const { Description, Validations, Data } = control.Properties;
          const fieldName = Description.replace(/\s+/g, ""); // Remove spaces from the description to create a field name
          let fieldValidation = Yup.date();

          if (Description === "End Datetime") {
            fieldValidation = fieldValidation.test(
              "is-later",
              "End Datetime must be later than Start Datetime.",
              function (value) {
                const { StartDatetime } = this.parent; // Access sibling field values
                if (!StartDatetime || !value) return true; // Skip validation if either value is missing
                return new Date(value) > new Date(StartDatetime);
              }
            );
          } 
          acc[fieldName] = fieldValidation;
        }
              return acc;
            }, {})
          );

let eSigModalClose = () => setESigModalShow(false);

const initialValues = 
  AddBtnObjValue.FormControls?.reduce((acc, control) => {
    const fieldName = control.Properties.Description.replace(/\s+/g, "");

    if (control.FormControlName === "TextBox") {
      acc[fieldName] = rowData && rowData[control.Properties.Description]
        ? rowData[control.Properties.Description]
        : ""; // Populate from rowData or default to empty
    }

    if (control.FormControlName === "Dropdown") {
      acc[fieldName] = rowData && rowData[control.Properties.Description]
        ? rowData[control.Properties.Description]
        : ""; // Populate dropdown value from rowData or default
    }
    if (control.FormControlName === "Date/time") {
      acc[fieldName] = rowData && rowData[control.Properties.Description]
        ? rowData[control.Properties.Description]
        : ""; // Populate date/time value from rowData or default
    }

    return acc;
  }, {}) || {};
  
  return (
    <div className="container">
      <Modal.Header  style={{
      marginTop:"10px",
      border: "1px solid #ccc", // Outline border
      borderRadius: "8px",      // Rounded corners
      padding: "10px",          // Space inside the border
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
      backgroundColor: "rgb(188 229 229)", // Background color as a string
      color: "#666666",fontWeight: "normal", 
    }}>
            <Modal.Title id="contained-modal-title-vcenter" style={{ color: "#666666",fontWeight: "normal", fontSize:"20px", fontStyle:"normal"}}>
            {rowData ? `Update ${CollectionName}` : `Add ${CollectionName}`}
            </Modal.Title>
            
          </Modal.Header>
      <div className="scrollable-container">
      <div
    style={{
      border: "1px solid #ccc", // Outline border
      borderRadius: "8px",      // Rounded corners
      padding: "16px",          // Space inside the border
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
      backgroundColor: "#fff",   // Background color
      marginTop:"10px"
    }}
  >
        <Col sm={10}>
          {/* <Form> */}
          <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit} // Pass the function directly
       
        
      >
        {({ errors, touched, handleChange, handleBlur, values }) => (
          <FormikForm>
           
              {AddBtnObjValue.FormControls?.map((control) => {
                const { FormControlName, ObjectId, Properties } = control;

                if (FormControlName === "TextBox") {
                  const { Description } = Properties;
                  const fieldName = Description.replace(/\s+/g, "");
                  
                  return (
                    <React.Fragment key={ObjectId}>
                      <Form.Group as={Row} controlId={fieldName}>
                        <Form.Label column sm="4" className={(Properties?.Validations && Properties?.Validations["Required"])==true ?"required":""}>{Description}</Form.Label>
                        <Col sm="7">
                          <Form.Control
                            type="text"
                            name={fieldName}
                            placeholder={Description}
                            value={values[fieldName]}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            isInvalid={touched[fieldName] && errors[fieldName]}
                            
                          />
                          <Form.Control.Feedback type="invalid">
                            <ErrorMessage name={fieldName} />
                          </Form.Control.Feedback>
                        </Col>
                      </Form.Group>
                      <br></br>
                    </React.Fragment>
                  );
                }
                
                if (FormControlName === "Dropdown") {
                  const { Description, Data } = Properties;
                  const fieldName = Description.replace(/\s+/g, ""); 
                  if (Data && Data[0]?.items) {
                    var Dataoptions = Data[0].items.map((option) => ({
                    value: option.Key,  // Use Key as the value
                    label: option.Value,  // Use Value as the label
                  }));
                  }
                  const options = dropdownData[Description] || []; // Use fetched data or fallback to empty array
                
                  // Transform options for react-select
                  const selectOptions = Dataoptions || options.map((option) => ({
                    value: option.value || option[Description],
                    label: option[Description],
                  }));
                
                  const selectedOption = selectOptions.find(
                    (option) => option.value === values[fieldName]
                  );
                
                  return (
                    <React.Fragment key={ObjectId}>
                      <Form.Group as={Row} controlId={fieldName}>
                        <Form.Label column sm="4">{Description}</Form.Label>
                        <Col sm="7">
                          <Select
                            name={fieldName}
                            options={selectOptions}
                            value={selectedOption}
                            onChange={(selected) =>
                              handleChange({
                                target: { name: fieldName, value: selected?.value || "" },
                              })
                            }
                            onBlur={handleBlur}
                            placeholder={`Select ${Description}`} // Dynamic placeholder
                            styles={{
                              control: (base, state) => ({
                                ...base,
                                borderColor: touched[fieldName] && errors[fieldName] ? "red" : "#ced4da",
                                boxShadow: state.isFocused
                                  ? "0 0 0 0.2rem rgba(0, 123, 255, 0.25)"
                                  : "none",
                                "&:hover": {
                                  borderColor: state.isFocused ? "#80bdff" : "#ced4da",
                                },
                              }),
                            }}
                          />
                          {touched[fieldName] && errors[fieldName] && (
                            <div style={{ color: "red", marginTop: "0.25rem" }}>
                              <ErrorMessage name={fieldName} />
                            </div>
                          )}
                        </Col>
                      </Form.Group>
                      <br />
                    </React.Fragment>
                  );
                }
                
                
                 // Inside the FormControl rendering logic
if (FormControlName === "Date/time") {
  const { Description } = Properties;
  const fieldName = Description.replace(/\s+/g, "");

  return (
    <React.Fragment key={ObjectId}>
      <Form.Group as={Row} controlId={fieldName}>
        <Row className="col-md-3 offset-md-4">
          <ButtonToolbar style={{ display: 'flex', justifyContent: 'flex-start', gap: '16px', flexWrap: 'nowrap' }}>
            <Button
              variant="primary"
              onClick={() => handleDatetimeAction(Description, values)}  
              disabled={Description === "End Datetime" && isEndDisabled}
            >
              {Description}
              <br />
              {values[fieldName] ? (
                <span>{new Date(values[fieldName]).toLocaleString()}</span>
              ) : (
                <span>No Date Selected</span>
              )}
            </Button>
          </ButtonToolbar>
        </Row>
      </Form.Group>
      <br />
    </React.Fragment>
  );
}





                // // Static Pause Button
                // if (FormControlName === "Button" && Properties.Description === "Pause") {
                //   return (
                //     <Col sm="3" key="pause" className="text-center">
                //       <Button variant="primary" disabled>
                //         Pause
                //         <br />
                //         {startTime
                //           ? new Date(startTime).toLocaleString()
                //           : "No Time Selected"}
                //       </Button>
                //     </Col>
                //   );
                // }
                
                return null;
              })}
              <br></br>
            <Row className="col-md-3 offset-md-4">
            <ButtonToolbar style={{ display: 'flex', justifyContent: 'flex-start', gap: '16px', flexWrap: 'nowrap' }}>
              <Button variant="btn btn-success" type="submit" disabled={loadingSpinnerShow}>
                {loadingSpinnerShow ? "Submitting..." : "Submit"}
              </Button>
            
              <Button variant="danger" onClick={onHide}>
                Close
              </Button>
            </ButtonToolbar>
            <ESignatureModal
                      show={eSigModalShow}
                      parentcallback={handleCallback}
                      onHide={eSigModalClose}
                      activity={activity}
                      username={username}
                      token={Token}
                    />
            </Row>
          </FormikForm>
        )}
      </Formik>
{/* </Form> */}
</Col>
</div>
      </div>
<NotificationContainer />
    </div>
  );
};

export default AddQMSForm;
