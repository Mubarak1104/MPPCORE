import React, { useState, useEffect } from "react";
import { Modal, Button, Row, Col, ButtonToolbar } from "react-bootstrap";
import { Formik, Form as FormikForm } from "formik";
import TextBox from "./TextBox";
import Dropdown from "./Dropdown";
import DateTime from "./DateTime";
import ESignatureModal from "../../General/ESignatureModal";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import * as Yup from "yup"; // Import Yup
import createValidationSchema from "./validationSchema"; // Import validationSchema from the file

const AllQMSForm = ({
  isIdleTimeOut,
  onHide,
  AddBtnObjValue,
  CollectionName,
  rowData,
  Token,
  ReviewPage,
}) => {
  const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(false);
  const [dropdownData, setDropdownData] = useState({});
  const [formValues, setFormValues] = useState({});
  const [isEndDisabled, setIsEndDisabled] = useState(true);
  const [username, setUserName] = useState("");
  const [activity, setActivity] = useState("");
  const [eSigModalShow, setESigModalShow] = useState(false);
  const validationSchema = createValidationSchema(AddBtnObjValue);
  // Initialize form values
  const initialValues = AddBtnObjValue.FormControls.reduce((acc, control) => {
    const fieldName = control.Properties.Description.replace(/\s+/g, "");
    acc[fieldName] = rowData?.[control.Properties.Description] || "";
    return acc;
  }, {});

  //   const handleDatetimeAction = (description, values) => {
  //     const currentTime = new Date().toISOString();
  //     const fieldName = description.replace(/\s+/g, "");
  //     values[fieldName] = currentTime;
  //     setIsEndDisabled(description === "Start Datetime");
  //   };

  let eSigModalClose = () => setESigModalShow(false);

  //   const handleSubmit = (values) => {
  //     console.log("Submitted values:", values);
  //     setLoadingSpinnerShow(true);
  //     setFormValues(values);
  //   };
  const handleSubmit = (values) => {
    //setSubmitting(true);
    console.log("First 3", values);
    const errors = validationSchema;
    setFormValues(values);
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
    const payload = AddBtnObjValue.FormControls.reduce((acc, control) => {
      const fieldName = control.Properties.Description.replace(/\s+/g, "");
      const originalKey = control.Properties.Description;
      acc[originalKey] = formValues[fieldName];
      return acc;
    }, {});

    payload.CreatedBy = {
      UserId: 3,
      UserName: "Mubarak",
      Role: "Admin",
    };
    payload.CreateDatetime = new Date().toISOString();
    payload.IsActive = true;

    console.log("First 6", payload);

    try {
      let response;
      if (rowData && rowData._id) {
        // Update operation
        const updateUrl =
          process.env.REACT_APP_LOGIN_API_URL +
          `MPPCore/updateCollectionById/${rowData._id}?CollectionName=${CollectionName}`;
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
        const insertUrl =
          process.env.REACT_APP_LOGIN_API_URL +
          `MPPCore/InsertCollection?CollectionName=${CollectionName}`;
        response = await fetch(insertUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${Token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      }

      NotificationManager.success(
        rowData
          ? `Record updated successfully in ${CollectionName}`
          : `Record added successfully in ${CollectionName}`
      );
      onHide(); // Close modal
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  // Fetch dropdown data
  const fetchDropdownData = async (collectionName, description) => {
    try {
      const response = await fetch(
        process.env.REACT_APP_LOGIN_API_URL + `MPPCore/GetFilteredData`,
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
      return data;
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
        const collectionName =
          control.Properties["Internal Collection List"]?.CollectionName;
        const description = control.Properties.Description;

        if (collectionName && description) {
          const fetchedData = await fetchDropdownData(
            collectionName,
            description
          );
          return { [description]: fetchedData };
        }

        return null;
      });

      const resolvedData = await Promise.all(dataPromises);
      const formattedData = resolvedData.reduce(
        (acc, data) => ({ ...acc, ...data }),
        {}
      );
      setDropdownData(formattedData);
    };

    fetchAllDropdowns();
  }, []);

  return (
    <div className="container">
      <Modal.Header
        style={{
          marginTop: "10px",
          border: "1px solid #ccc", // Outline border
          borderRadius: "8px", // Rounded corners
          padding: "10px", // Space inside the border
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
          backgroundColor: "rgb(188 229 229)", // Background color as a string
          color: "#666666",
          fontWeight: "normal",
        }}
      >
        <Modal.Title
          id="contained-modal-title-vcenter"
          style={{
            color: "#666666",
            fontWeight: "normal",
            fontSize: "20px",
            fontStyle: "normal",
          }}
        >
          {rowData
            ? ReviewPage == true
              ? `Review ${CollectionName}`
              : `Update ${CollectionName}`
            : `Add ${CollectionName}`}
        </Modal.Title>
      </Modal.Header>

      <div
        style={{
          border: "1px solid #ccc", // Outline border
          borderRadius: "8px", // Rounded corners
          padding: "16px", // Space inside the border
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
          backgroundColor: "#fff", // Background color
          marginTop: "10px",
        }}
      >
        <Col sm={10}>
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema} // Add the validationSchema here
            onSubmit={handleSubmit}
          >
            {({ values, handleChange, handleBlur, touched, errors }) => (
              <FormikForm>
                {AddBtnObjValue.FormControls.map((control) => {
                  const { FormControlName, Properties } = control;
                  const fieldName = Properties.Description.replace(/\s+/g, "");

                  if (FormControlName === "TextBox") {
                    return (
                      <TextBox
                        key={fieldName}
                        fieldName={fieldName}
                        description={Properties.Description}
                        value={values[fieldName]}
                        handleChange={handleChange}
                        handleBlur={handleBlur}
                        touched={touched}
                        errors={errors}
                        ReviewPage={ReviewPage}
                      />
                    );
                  }

                  if (FormControlName === "Dropdown") {
                    const { Description, Data } = Properties;
                    const fieldName = Description.replace(/\s+/g, "");
                    let Dataoptions =
                      Data && Data[0]?.items
                        ? Data[0].items.map((option) => ({
                            value: option.Key,
                            label: option.Value,
                          }))
                        : [];

                    const options = dropdownData[Description] || [];

                    const selectOptions = Dataoptions.length
                      ? Dataoptions
                      : options.map((option) => ({
                          value: option.value || option[Description],
                          label: option[Description],
                        }));

                    return (
                      <Dropdown
                        key={fieldName}
                        fieldName={fieldName}
                        description={Properties.Description}
                        options={selectOptions}
                        value={values[fieldName]}
                        handleChange={handleChange}
                        handleBlur={handleBlur}
                        touched={touched}
                        errors={errors}
                      />
                    );
                  }

                  if (FormControlName === "Date/time") {
                    return (
                      <DateTime
                        key={fieldName}
                        fieldName={fieldName}
                        description={Properties.Description}
                        properties={Properties}
                        value={values[fieldName]}
                        handleChange={handleChange}
                        handleBlur={handleBlur}
                        touched={touched}
                        errors={errors}
                        // handleDatetimeAction={handleDatetimeAction}
                      />
                    );
                  }

                  return null;
                })}

                {/* <Row style={{ marginTop: "30px" }}>
                  <ButtonToolbar>
                    <Button
                      style={{
                        fontSize: "14px",
                        marginTop: "10px",
                        width: "100px",
                        borderRadius: "4px",
                        height: "35px",
                        fontWeight: "bold",
                        backgroundColor: "rgb(51, 182, 206)",
                      }}
                      onClick={() => handleSubmit(values)}
                    >
                      {loadingSpinnerShow ? "Submitting..." : "Submit"}
                    </Button>
                  </ButtonToolbar>
                </Row> */}
                <Row className="col-md-3 offset-md-4">
                  <ButtonToolbar
                    style={{
                      display: "flex",
                      justifyContent: "flex-start",
                      gap: "16px",
                      flexWrap: "nowrap",
                    }}
                  >
                    <Button
                      variant="btn btn-success"
                      type="submit"
                      disabled={loadingSpinnerShow}
                    >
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
        </Col>
      </div>
    </div>
  );
};

export default AllQMSForm;
