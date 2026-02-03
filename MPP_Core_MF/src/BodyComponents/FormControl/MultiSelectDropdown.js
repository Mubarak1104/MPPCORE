// Author: Laya
// Date: 04-07-25
// Description:
// - For Activity Types edit functionality issues were resolved
// Ticket: MPPL- 216

import React, { useState, useEffect } from "react";
import Multiselect from "multiselect-react-dropdown";
import { Row, Col, Form } from "react-bootstrap";
import { ErrorMessage } from "formik";


const MultiSelectDropdown = ({
    fieldName,
    description,
    DataOptions,SingleDataOptions,
    token,
    value,
    handleChange,
    handleBlur,
    touched,
    errors,
    requiredsymbol,
    isReadOnly,
    setFieldValue,setErrors,setFieldTouched, // Accept setErrors here
    rowData,
    IsChildControl,
    TemHandleChange,
    apiAction, // New prop to pass API details
    onVersionListUpdate,ChildddlOptionListRemove,ClassRow
  }) => {
    const [options, setOptions] = useState([]);
    const [selectedValues, setSelectedValues] = useState(value || []);
    // console.log("DataOptions",JSON.stringify(DataOptions))
  //console.log("rowData",rowData)
    // Fetch the data from API if DataOptions are not provided

    useEffect(() => {
        if (apiAction && apiAction.length > 0) {
          // Use the API Action configuration if provided
          const { "Request Method": method, "Request URL": url, "Request Header": headers } = apiAction[0];
     
          // Add token authorization to headers
          headers.Authorization = `Bearer ${token}`;
     
          // Call the API to fetch data dynamically using fetch
          fetch(url, {
            method: method,
            headers: headers,
          })
            .then((response) => response.json())
            .then((data) => {
              if (data.ObjectResult != null) {
                const serverResponse = data.ObjectResult;
     
                const dropDownValue = serverResponse.map((response) => ({
                  value: response.RoleId,
                  label: response.RoleName,
                  // version: null, 
                }));
     
                // Set options after data transformation
                setOptions(dropDownValue);
              }
            })
            .catch((error) => {
              console.error("Error fetching options: ", error);
            });
        }
      }, [apiAction, token]);

      useEffect(() => {
  if (Array.isArray(SingleDataOptions) && SingleDataOptions.length > 0) {
    setOptions(SingleDataOptions);
    // setSelectedValues([]);
    setFieldValue(fieldName, []); // Reset Formik field
  } 
  else if (Array.isArray(SingleDataOptions) && SingleDataOptions.length === 0) {
    // ✅ When no Product Modules are present (i.e., empty array)

    ChildddlOptionListRemove();
    // setSelectedValues([]);
    // if(IsChildControl){
    // setOptions([]);
    // setSelectedValues([]);
    // setFieldValue(fieldName, []); // Reset Formik field
    // }
  }
  else if(IsChildControl){
    setSelectedValues([]);
    setOptions([]);
    requiredsymbol = false
  }else{
    setSelectedValues(value);
  }
}, [SingleDataOptions]);

       // Removed DataOptions from dependency array if it's not required
 
       useEffect(() => {
        if (selectedValues.length === 0 && touched[fieldName]) {
          setFieldValue(fieldName, []); // Reset field value in Formik
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: `${description} is required.`,
          }));
        }
      }, [selectedValues, touched, fieldName, description, setFieldValue, setErrors]);
       
 
 
  const handleSelectionChange = (selectedList) => {
  // console.log("selectedList", JSON.stringify(selectedList));
  setSelectedValues(selectedList);
  setFieldValue(fieldName, selectedList);
 
  if (selectedList.length === 0) {
  setFieldTouched(fieldName, true, false); // Mark the field as touched
  setErrors({
    ...errors,
    [fieldName]: `${description} is required.`,
  });
} else {
  // Remove the field-specific error
  setFieldTouched(fieldName, false, false); // Reset touched status if necessary
  const updatedErrors = { ...errors };
  delete updatedErrors[fieldName];
  setErrors(updatedErrors);
}
if (onVersionListUpdate) {
      const versionList = selectedList
        .map((item) => item.version)
        .filter((v) => v !== null);
      onVersionListUpdate(versionList);
      // console.log(
      //   "versionList",versionList
      // )
    }

 
};
 
  return (
    <React.Fragment>
      <Form.Group as={ClassRow !== true ? Row : undefined}  controlId={fieldName}>
      <Form.Label column sm="4" className={options?.length > 0 ?requiredsymbol:false}>
        {description}
      </Form.Label>
      <Col sm= {ClassRow !== true ? "7" :"12"}>
      <Multiselect
        options={options} // Options for the dropdown
        selectedValues={selectedValues} // Current selected values
        onSelect={handleSelectionChange} // Handle the selection
        onRemove={handleSelectionChange} // Handle removal of selection
        displayValue="label" // The property name for the display value
        valueField="value" // The property name for the value
        disable={isReadOnly} // Disable the dropdown if the field is read-only
        showCheckbox={true} // Show checkboxes for each item
        avoidHighlightFirstOption={true}
        placeholder={`Select ${description}`}
        
      />
      {/* {touched[fieldName] && errors[fieldName] && (
        <div className="error">{errors[fieldName]}</div>
      )} */}
       {touched[fieldName] && errors[fieldName] &&  (
          <div style={{ color: "red", marginTop: "0.25rem" }}>
         <ErrorMessage name={fieldName} />
          </div>
        )}
    </Col>
    </Form.Group>
      {ClassRow !== true && <br />}
     </React.Fragment>
  );
};
 
export default MultiSelectDropdown;