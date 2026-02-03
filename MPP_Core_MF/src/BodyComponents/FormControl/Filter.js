// components/Filter.js
/*Author: Mubarak R.
Date: 05/08/2025
Description:
- TMS Related Filter functionality 
Ticket: MPPL- 264
*/
import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import Select from "react-select";
import { Form, Col, Row, Button, ButtonToolbar, Modal } from "react-bootstrap";
import { Formik, Form as FormikForm } from "formik";
import { Typography, IconButton, Popover, Tooltip } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import SingleSelectDropdown from "./SingleSelectDropdown";
import DateFilter  from "./DateFilter";
import FormButton from "./FormButton";


const Filter = ({ anchorEl, onOpen, onClose, filtersaAllObject, onApplyFilters,Credentials,collectionName }) => {
  const open = Boolean(anchorEl);
  const [productModules, setProductModules] = useState([]);
  const [moduleVersions, setModuleVersions] = useState([]);
  const [Rebinddata, setRebindData] = useState({});
   const [clickedButton, setClickedButton] = useState("");

const initialValues = filtersaAllObject?.FormControls?.reduce((acc, control) => {
  const fieldName = control?.Properties?.Description?.replace(/\s+/g, "_") || "";
  acc[fieldName] = "";
  return acc;
}, {});


  const handleProductModulesUpdate = (modules) => {
    setProductModules(modules);
  };

  function CallBackForRebindData(SelectedVal) {
    // //console.log (SelectedVal,"ddl values callback");

    if (SelectedVal != null) {
      ////console.log (SelectedVal,"ddl values inside");
      const data = {
        key: SelectedVal.key,
        value: SelectedVal.label,
      };
      setRebindData(data);
    }
  }

  const handleVersionListUpdate = (versionList) => {
    const uniqueVersions = [...new Set(versionList)];
    const formatted = uniqueVersions.map((ver) => ({
      value: ver,
      label: ver,
    }));
    setModuleVersions(formatted); // assuming setModuleVersions sets your dropdown options
  };

  const handleChildddlOptionListRemove = () => {
    setModuleVersions([]); // assuming setModuleVersions sets your dropdown options
  };

/**
 * Accepts a Date object or a string (YYYY-MM-DD or any parsable ISO).
 * Returns a string like "2025-08-12T00:00:00.000Z" — midnight UTC for that calendar date.
 */
const formatLocalDateToUTC = (input) => {
  if (!input) return null;

  let year, month, day;

  if (input instanceof Date && !isNaN(input)) {
    // Use the calendar date parts from the Date
    year = input.getFullYear();
    month = input.getMonth();       // 0-based
    day = input.getDate();
  } else if (typeof input === "string") {
    // Try to parse YYYY-MM-DD explicitly first (safer than new Date(...))
    const ymd = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymd) {
      year = parseInt(ymd[1], 10);
      month = parseInt(ymd[2], 10) - 1; // convert to 0-based
      day = parseInt(ymd[3], 10);
    } else {
      // fallback to Date parsing for full ISO strings
      const parsed = new Date(input);
      if (isNaN(parsed)) return null;
      year = parsed.getFullYear();
      month = parsed.getMonth();
      day = parsed.getDate();
    }
  } else {
    return null;
  }

  // Create a Date representing that year/month/day at 00:00:00 *UTC*
  const utcDate = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
  return utcDate.toISOString(); // "YYYY-MM-DDT00:00:00.000Z"
};


const handleSubmit = async (values) => {
 
  // Step 1: Clean unwanted fields
  const cleanValues = Object.entries(values).reduce((acc, [key, val]) => {
    if (
      val !== "" &&
      val !== null &&
      key !== "Apply" &&
      key !== "Cancel" &&
      typeof val !== "function"
    ) {
      acc[key] = val;
    }
    return acc;
  }, {});

 

  // Step 2: Get filter API config
  const applyButton = filtersaAllObject?.FormControls?.find(
    (control) =>
      control.FormControlName === "Button" &&
      control.Properties?.Description === "Apply"
  );

  const postAction = applyButton?.Properties?.Action?.Object?.["API Action"]?.find(
    (action) => action["Request Method"] === "Post"
  );

  const requestUrl = postAction?.["Request URL"];
  const requestHeaders = postAction?.["Request Header"] || {
    "Content-Type": "application/json",
  };

  if (!requestUrl) {
    console.warn("No request URL configured.");
    return;
  }




  // Step 3: Build exact expected FilterField object
  const transformedFilterField = {
    FromDate: cleanValues.From_Date ? formatLocalDateToUTC(cleanValues.From_Date) : null,
    ToDate: cleanValues.To_Date ? formatLocalDateToUTC(cleanValues.To_Date) : null,
    ProductId: cleanValues.Products?cleanValues.Products?.ProductId:null,
    ModuleId: cleanValues.Product_Modules?cleanValues.Product_Modules?.ModuleId:null,
    VersionId: cleanValues.Versions?cleanValues.Versions?.Version:null,
    Assignee: cleanValues.Assignee?cleanValues.Assignee?.AssigneeId:null,
    StatusId: cleanValues.Status?cleanValues.Status?.StatusId:null,
    ClientId: cleanValues.Client?cleanValues.Client?.ClientId:null,
  };

  // Step 4: Final Payload
  const payload = {
    CollectionName:collectionName,
    CompanyInformationId: Credentials?.CompanyInformationId,
    FilterField: transformedFilterField,
  };

  console.log("Final Payload to POST", JSON.stringify(payload));

  // Step 5: Call API
  try {
    const response = await fetch(requestUrl, {
      method: "POST",
      headers: {
        ...requestHeaders,
        Authorization: `Bearer ${Credentials?.token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error("API request failed");

    const result = await response.json();
    console.log("Filtered API Result", result);

    onApplyFilters(result);
    onClose();
  } catch (error) {
    console.error("Error during filter API call:", error);
  }
};



  return (
    <>
      <Tooltip title="Filter">
        <IconButton
          onClick={onOpen}
          sx={{
            bgcolor: "#e0f3f3",
            "&:hover": {
              bgcolor: "rgb(150, 200, 200)",
              transform: "scale(1.05)",
              transition: "all 0.3s ease",
            },
          }}
        >
          <FilterListIcon sx={{ color: "#564f4f" }} />
        </IconButton>
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={onClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          style: {
            borderRadius: "12px",
            boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
            width: "320px",
            overflow: "hidden",
          },
        }}
      >
        <div>
          <div
            style={{
              backgroundColor: "#e0f3f3",
              padding: "14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              margin: "8px",
              borderRadius: "8px",
            }}
          >
            <Typography variant="h6" sx={{ fontSize: 16, fontWeight: "bold", color: "#666" }}>
              Filter
            </Typography>
            <HighlightOffIcon
              onClick={onClose}
              sx={{ fontSize: 20, cursor: "pointer", color: "#666" }}
            />
          </div>

          <div style={{ padding: "16px", maxHeight: "400px",overflowY: "auto",paddingTop: "0px" }}>
          
              <Formik
                        enableReinitialize={true}
                        initialValues={initialValues}
                        // validationSchema={validationSchema} // Add the validationSchema here
                        validateOnMount={true} // ✅ Add this line
                        validateOnChange={true} // Re-validate on change
                        validateOnBlur={true} // Re-validate on blur
                        onSubmit={handleSubmit}
                        // context={initialValues}
                      >
                        {({
                          values,
                          handleChange,
                          handleBlur,
                          touched,
                          errors,
                          setFieldValue,
                          setErrors,
                          setFieldTouched, // Ensure this is available,
                          setFieldError,
                          handleReset,
                          resetForm,
                        }) => {
                          useEffect(() => {
                            console.log("TMS Formik values changed", values);
                          }, [values]);
                          return (
                            <FormikForm>
                              {filtersaAllObject.FormControls?.map((control, index) => {
                                const { FormControlName, Properties, ObjectId } = control;
                                const fieldName = Properties.Description.replace(
                                  /\s+/g,
                                  "_"
                                );

                                if (FormControlName === "Dropdown") {
                                  const {
                                    Description,
                                    Data,
                                    IsParentControl,
                                    IsChildControl,
                                  } = Properties;
                                  const fieldName = Description.replace(/\s+/g, "_");
                                  let DataOptions =
                                    Data && Data[0]?.items
                                      ? Data[0].items?.map((option) => ({
                                          value: option.Key,
                                          label: option.Value,
                                        }))
                                      : [];
            
                                  return (
                                    <SingleSelectDropdown
                                      fieldName={fieldName}
                                      description={Properties.Description}
                                      DataOptions={DataOptions}
                                      VersionDataOptions={moduleVersions}
                                      setFieldTouched={setFieldTouched}
                                      collectionName={
                                        control.Properties["Internal Collection List"]
                                          ?.CollectionName
                                      }
                                      InternalCollectionList={
                                        control.Properties["Internal Collection List"]
                                      }
                                      filterOption={
                                        control?.Properties["Filter Collection List"]
                                      }
                                      isFilterData={
                                        control?.Properties["Filter Collection"]
                                      }
                                      isPopulateFileds={
                                        control?.Properties["IsPopulateFileds"]
                                      }
                                      callbackfun={(val) => CallBackForRebindData(val)}
                                      callbackdropdownfun={
                                        IsParentControl
                                          ? ({ modules }) =>
                                              handleProductModulesUpdate(modules)
                                          : undefined
                                      }
                                      IsChildControl={IsChildControl}
                                      IsParentControl={IsParentControl}
                                      Rebinddata={Rebinddata}
                                      token={Credentials?.token}
                                      RoleId={Credentials?.RoleId}
                                      CompanyInformationId={
                                        Credentials?.CompanyInformationId
                                      }
                                      value={values[fieldName]}
                                      handleChange={handleChange}
                                      handleBlur={handleBlur}
                                      touched={touched}
                                      errors={errors}
                                      requiredsymbol={
                                        (Properties?.Validations &&
                                          Properties?.Validations["Required"]) == true
                                          ? "required"
                                          : ""
                                      }
                                      isReadOnly={Properties.IsReadOnly}
                                      setFieldValue={setFieldValue}
                                      //setErrors={setErrors} // Pass setErrors here
                                      TemHandleChange={true} //ObjectId=="67527cf60fd7732bbf34cf49" ? true : false}
                                      onChildListUpdate={handleChildddlOptionListRemove}
                                    ClassRow ={true}
                                    />
                                  );
                                }
            
                             if (FormControlName === "DateFilter") {
                              const { Description } = Properties;
                              const fieldName = Description.replace(/\s+/g, "_");

                              return (
                                <DateFilter
                                  key={fieldName}
                                  fieldName={fieldName}
                                  description={Description}
                                  value={values[fieldName]}
                                  setFieldValue={setFieldValue}
                                  handleBlur={handleBlur}
                                  touched={touched}
                                  errors={errors}
                                  isReadOnly={Properties?.IsReadOnly}
                                  requiredsymbol={
                                    Properties?.Validations?.Required ? "required" : ""
                                  }
                                   minDate={values.From_Date} // 👈 disable all before From Date
                                />
                              );
                            }

                                if (FormControlName === "Button") {
                              
                                  // Only render FormButton for the first button occurrence
                                  if (
                                    filtersaAllObject.FormControls?.findIndex(
                                      (c) => c.FormControlName === "Button"
                                    ) === index
                                   
                                  ) {
                                    return (
                                      <FormButton
                                      flexEnd={filtersaAllObject?.Display} //tms
                                        buttons={filtersaAllObject.FormControls?.filter(
                                          (control) => control.FormControlName === "Button"
                                        )}
                                        resetForm={onClose}
                                        handleSubmitClick={(btnName) =>
                                          setClickedButton(btnName)
                                        } // ✅ Set clicked button name
                                        closeModal={() => {}}
                                        handleSubmit={() => {}}
                                      />
                                    );
                                  }
                                }
                                return null;
                              })}
                            </FormikForm>
                          );
                        }}
                      </Formik>
          </div>
        </div>
      </Popover>
    </>
  );
};

export default Filter;
