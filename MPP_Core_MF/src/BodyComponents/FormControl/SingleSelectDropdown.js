// Author: Laya
// Date: 04-07-25
// Description:
// - For Activity Types edit functionality issues were resolved
// Ticket: MPPL- 216

import React, { useEffect, useState,useMemo } from "react";
import Select from "react-select";
import { Row, Col, Form } from "react-bootstrap";
import { ErrorMessage } from "formik";
 import { useFormikContext, Field } from "formik";

const fetchData = async (url, method, token, body = null) => {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : null,
    });
 
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText}`);
    }
 
    return await response.json();
  } catch (error) {
    // console.error("Error fetching data:", error);
    return [];
  }
};
 
const SingleSelectDropdown = React.memo(({
  fieldName,
  description,
  IsChildControl,
  IsParentControl,
  DataOptions,VersionDataOptions,
  options = [],
  collectionName,InternalCollectionList,
  filterOption,isFilterData,isPopulateFileds,
  callbackfun,
  Rebinddata,
  token,
  RoleId,CompanyInformationId,
  value,
  handleChange,
  handleBlur,
  touched,
  errors,
  requiredsymbol,
  isReadOnly,
  setFieldValue,
  rowData,
  TemHandleChange, callbackdropdownfun,onChildListUpdate,ClassRow,
  DefaultInvisible
}) => {
  const [dropdownOptions, setDropdownOptions] = useState(options);
  const [allData, setAllData] = useState(options);
  const [DropselectValue, setDropSelectValue] = useState([]);
  const [selectedAreaName, setSelectedAreaName] = useState([]);
  const [EquipmentDataOption, setEquipmentDataOption] = useState([]);
  const [hasDefaultSet, setHasDefaultSet] = useState(false);
 // Get default option index (e.g., 1 for first, 2 for second, etc.)
  const defaultOptionIndex = InternalCollectionList?.DefaultOption;



  useEffect(() => {
    const fetchDataAsync = async () => {
      // if(description != "Equipment Name"){
      const data = await fetchData(
        // `http://localhost:5202/api/MPPCore/GetFilteredData?RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`,
        process.env.REACT_APP_WEB_API_URL+`MPPCore/GetFilteredData?RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`,
        "POST",
        token,
        {
          CollectionName: collectionName,
          Columns: [InternalCollectionList?.Value, "_id"],
        }
      );
      const secondData = await fetchData(
        // `http://localhost:5202/api/MPPCore/GetDocument?CollectionName=${collectionName}&RoleId=2&CompanyInformationId=1`,
        process.env.REACT_APP_WEB_API_URL+`MPPCore/GetDocument?CollectionName=${collectionName}&RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`,
        "GET",
        token
      );
      
     if(isFilterData == false|| isFilterData == true || isFilterData == undefined ){
        
 
          //console.log("filterOption",filterOption)
          const formattedOptions = data.map((item) => ({
            value: item["_id"],
            label: item[InternalCollectionList?.Value],
          }));

          // console.log("formattedOptions",formattedOptions);
           setDropdownOptions(formattedOptions);

           const secondFormattedOptions = secondData.map((item) => ({
            item
          }));
           setAllData(secondFormattedOptions);
     
     }
    
     else if(filterOption?.length > 0 && isFilterData){
//if(FilterObjectData.length>0){
 
if(rowData!=null)
     {
       
        const Filters=filterOption[0].Filters;
       
  
        const sanitizedFilter = Filters; //? Filters.replace(/\s+/g, "_") : "";
  
  // Filter the objects that match the condition
  //const matchingItems = rowData?.map((item) => item.key === sanitizedFilter);
  const SelectedVal = findAttributeByvalue(rowData,sanitizedFilter);

      
    
  //targetKey
        const secondFormattedOptions =secondData.filter((item) => FindObjectByField(item,Filters,SelectedVal));  
  
        
           
            const formattedOptions = secondFormattedOptions.map((item) => ({
              value: item["_id"],
              label: item[description],
            }));
            const FilteredData = secondFormattedOptions.map((item) => ({item}));
  
           
           setDropdownOptions(formattedOptions);
           setAllData(FilteredData);
         
          }
       
      }
     
    };
 
    if (collectionName && description) fetchDataAsync();
  }, [collectionName, description, token]);




useEffect(() => {
  
    const BindDropdownOptionsBasedonSelection = async (label) => {
    if(Rebinddata!=null)
      {
     

// console.log("ddl value",value);

    if(Rebinddata!=null && Rebinddata!={}){
   
      const secondData = await fetchData(
        // `http://localhost:5202/api/MPPCore/GetDocument?CollectionName=${collectionName}&RoleId=2&CompanyInformationId=1`,
        process.env.REACT_APP_WEB_API_URL+`MPPCore/GetDocument?CollectionName=${collectionName}&RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`,
        "GET",
        token
      );
     
      if(filterOption?.length > 0 && isFilterData){
      // console.log(filterOption,"ddl filterOption data");

      const Filters=filterOption[0].Filters;
      // console.log("ddl Filters", Filters);

     // const sanitizedFilter = Filters ? Filters.replace(/\s+/g, "_") : "";

// Filter the objects that match the condition
const matchingItems ="";// FilterObjectData?.filter((item) => item.key === sanitizedFilter);

     
//targetKey
      const secondFormattedOptions =secondData.filter((item) => FindObjectByField(item,Filters,Rebinddata.value));  

    
         
          const formattedOptions = secondFormattedOptions.map((item) => ({
            value: item["_id"],
            label: item[description],
          }));
          const FilteredData = secondFormattedOptions.map((item) => ({item}));

         setDropdownOptions(formattedOptions);
         setAllData(FilteredData);
       
      }
    }
  
}
    };
  
 
    if (Rebinddata) BindDropdownOptionsBasedonSelection();
  }, [Rebinddata]);


  const FindObjectByField = (obj, targetKey,Value) => {
  
   
    let result; // To store the first matching result
    let found = false; // Flag to stop recursion when a result is found
   
    const recursiveSearch = (currentObj) => {
      if (found) return; // Exit early if a result is already found
   
      // Loop through each key in the object
      for (const key in currentObj) {
       // if (found) break; // Stop loop if the result is already found
   
        // If the key matches the target, store the value and stop recursion
        if (key === targetKey) {
          if(currentObj[key]==Value)
            {
          //console.log("ddl obj key",key," targetKey="+targetKey," currentObj[key]="+currentObj[key]," Value",Value);
          result = obj
          found = true; // Mark as found
          break;
          }
        }
   
        // If the value is an object, recurse deeper
        if (typeof currentObj[key] === "object" && currentObj[key] !== null) {

          recursiveSearch(currentObj[key]);
        }
      }
    };
   
    // Start the search from the root object
    recursiveSearch(obj);

    return result; // Return the first result found
  };
 
 
  useEffect(() => {
    const findValueInNestedObject = (obj, searchKey) => {
      if (!obj || typeof obj !== "object") return null;
   
      for (const key in obj) {
        if (key === searchKey) {
          return obj[key]; // Match found
        }
        if (typeof obj[key] === "object") {
          const result = findValueInNestedObject(obj[key], searchKey);
          if (result) return result; // Return if found in deeper nested levels
        }
      }
   
      return null;
    };
    if (rowData && rowData._id) {
      // Dynamically get the nested value
      const preSelectedValue = findValueInNestedObject(rowData, fieldName.replace(/_/g, " "));
 
 
      if (preSelectedValue) {
        setFieldValue(fieldName, preSelectedValue);
 
        // Find the corresponding details in allData
        const selectedDetails = allData.find(
          (data) => data.item[description] === preSelectedValue
        );
 
        if (selectedDetails) {
          // Sanitize the keys dynamically
          const sanitizedItem = Object.keys(selectedDetails.item).reduce(
            (acc, key) => {
              const newKey = key.replace(/\s+/g, "_");
              acc[newKey] = selectedDetails.item[key];
              return acc;
            },
            {}
          );
 
 
          // Update the collection field dynamically
          setFieldValue(collectionName.replace(/\s+/g, "_"), sanitizedItem);
        } else {
          //console.warn("No matching details found in allData");
        }
      } else {
       // console.warn("Pre-selected value not found for:", fieldName);
      }
    }
  }, [rowData, allData, description, fieldName, collectionName, setFieldValue]);
 
 


const FinalOption = IsChildControl ? VersionDataOptions :  dropdownOptions.map((opt) => ({
        value: opt.value,
        label: opt.label //|| opt.value,
        }));
 

const handleSelectChange = (selected) => {
    if (selected) {
      const selectedValue = selected.value;
      setFieldValue(fieldName, selectedValue);
      setDropSelectValue(selected);
   console.log("MineselectedOption 2",selected)
      const normalizedKey = collectionName?.replace(/\s+/g, "_");
 
      const selectedDetails = IsChildControl ? selectedValue :
        allData.find(
          (data) => data.item["_id"] === selectedValue
        );
       
 
      if (selectedDetails) {
       
        // Sanitize keys
        if (typeof selectedDetails === 'object') {
         
          const sanitizedItem = Object.entries(selectedDetails.item).reduce(
            (acc, [key, value]) => {
              acc[key.replace(/\s+/g, "_")] = value;
              return acc;
            },
            {}
          );
          setFieldValue(normalizedKey, sanitizedItem);
 
 // 🔍 Dynamically identify Product Module list (array of objects)
      const moduleKey = Object.keys(selectedDetails.item).find((key) => {
        return (
          Array.isArray(selectedDetails.item[key]) &&
          selectedDetails.item[key].every((mod) => typeof mod === "object")
        );
      });
          // ✅ Only if "Product Modules" exist
           const modulesArray = selectedDetails.item[moduleKey];
          if (Array.isArray(modulesArray) && modulesArray.length > 0) {
            
               // Use first module object to get dynamic keys
                      const sampleModule = modulesArray[0];
                      const idKey = Object.keys(sampleModule).find((k) =>
                        /id$/i.test(k)
                      ); // e.g., 'ModuleId'
                      const labelKey = Object.keys(sampleModule).find((k) =>
                        /name$/i.test(k)
                      ); // e.g., 'Module Name'
                      const childDropdownKey = Object.keys(sampleModule).find((k) =>
                        /version$/i.test(k)
                      ); // e.g., 'Version'
              const modules = modulesArray.map((mod) => ({
                        value: mod[idKey],
                        label: mod[labelKey],
                        version: childDropdownKey ? mod[childDropdownKey] : null,
                      }));
 
              const childDropList = modules
                        .map((mod) => mod.version)
                        .filter((v) => v !== null);
 
                            // ✅ Send data to callback
                            callbackdropdownfun?.({
                        key: description,
                        label: selected.label,
                        modules,
                        childDropList,
                      });
           
            // else {
            //   alert("1")
            //   // ❌ No Product Modules — clear
            //   callbackdropdownfun({
            //     key: description,
            //     label: selected.label,
            //     modules: [],
            //     childDropList: [],
            //   });
 
            // }
          }
          else if (callbackdropdownfun !== undefined) {
            setFieldValue("Version", "");
            // setFieldValue(normalizedKey, null);
            callbackdropdownfun({
              key: description,
              label: selected.label,
              // modules:[],
              // childDropList: [],
            });
            onChildListUpdate();
 
          }
        }
        // else if (IsChildControl) {
        //   setFieldValue(normalizedKey, selectedValue);
        // }
        // Optional populate fields
        if (isPopulateFileds === true) {
          callbackfun?.({
          key: description,
          label: selected.label,
        });
        }
 
       
 
      } else {
        // ❌ Selection cleared
        setFieldValue(fieldName, "");
        setFieldValue(collectionName.replace(/\s+/g, "_"), null);
         callbackdropdownfun?.({
                key: description,
                label: "",
                modules: [],
                childDropList: [],
              });
 
      }
    }
  };


const findAttributeByKey = (obj, targetKey) => {
  let result; // To store the first matching result
  let found = false; // Flag to stop recursion when a result is found
 
  const recursiveSearch = (currentObj) => {
    if (found) return; // Exit early if a result is already found
 
    // Loop through each key in the object
    for (const key in currentObj) {
      if (found) break; // Stop loop if the result is already found
 
      // If the key matches the target, store the value and stop recursion
      if (key === targetKey) {
        // result = currentObj[" id"];
        result = currentObj[" id"] || currentObj["id"];
        found = true; // Mark as found
        break;
      }
 
      // If the value is an object, recurse deeper
      if (typeof currentObj[key] === "object" && currentObj[key] !== null) {
        recursiveSearch(currentObj[key]);
      }
    }
  };
 
  // Start the search from the root object
  recursiveSearch(obj);
 
  return result; // Return the first result found
};
 

const findAttributeByvalue = (obj, targetKey) => {
  let result; // To store the first matching result
  let found = false; // Flag to stop recursion when a result is found
 
  const recursiveSearch = (currentObj) => {
    if (found) return; // Exit early if a result is already found
 
    // Loop through each key in the object
    for (const key in currentObj) {
      if (found) break; // Stop loop if the result is already found
 
      // If the key matches the target, store the value and stop recursion
      if (key === targetKey) {
        result = currentObj[key];
        found = true; // Mark as found
        break;
      }
 
      // If the value is an object, recurse deeper
      if (typeof currentObj[key] === "object" && currentObj[key] !== null) {
        recursiveSearch(currentObj[key]);
      }
    }
  };
 
  // Start the search from the root object
  recursiveSearch(obj);
 
  return result; // Return the first result found
};

 
// const selectValue =DropselectValue.value?DropselectValue.value:
//   rowData && rowData._id
//     ? ((
//   (rowData?.[fieldName.replace(/_/g, " ")]!=undefined) ?
//     (
//   (rowData?.[fieldName.replace(/_/g, " ")])
//   ):
//   findAttributeByKey(rowData, fieldName.replace(/_/g, " ")))
//   )
//     : DropselectValue.value;
    //DropselectValue.value?DropselectValue.value:

const key = fieldName.replace(/_/g, " ");
const rawValue = rowData?.[key];
const processedValue = (typeof rawValue === 'object' && rawValue !== null)
  ? rawValue[' id']
  : rawValue;

const selectValue = DropselectValue?.value
  ? DropselectValue?.value
  : rowData && rowData._id
    ? (rawValue !== undefined
        ? processedValue
        : findAttributeByKey(rowData, key))
    : DropselectValue?.value;

 

// const selectedOption = rowData && rowData._id ?FinalOption?.find((opt) => opt.value === selectValue) : FinalOption?.find((opt) => opt.value === value);

//  const selectedOption = 
// //  IsChildControl ? VersionDataOptions.find((opt)=>opt.value === selectValue):
//    rowData && rowData._id
//     ? FinalOption?.find((opt) => opt.value === selectValue)
//     : FinalOption?.find((opt) => opt.value === value);

// const selectedOption =
//   rowData && rowData._id
//     ? value
//       ? FinalOption?.find((opt) => opt.value === selectValue)
//       : null
//     : value
//     ? FinalOption?.find((opt) => opt.value === value)
//     : null;
 const isDisabled = isReadOnly || InternalCollectionList?.DefaultOption;

let selectedOption = null;
    if (rowData && rowData._id) {
      // Editing mode
      selectedOption = value
        ? FinalOption.find((opt) => opt.value === selectValue)
        : null;
    } else {
      // Add mode - check for default option
        const isDisabled = isReadOnly || InternalCollectionList?.DefaultOption;
      if (value && !defaultOptionIndex) {
        selectedOption = FinalOption.find((opt) => opt.value === value);
      } else if (defaultOptionIndex && FinalOption.length >= defaultOptionIndex && isDisabled) {
        selectedOption = FinalOption[defaultOptionIndex - 1];
      //     const selectedValue = selectedOption?.value;
      // setFieldValue(fieldName, selectedValue);
      } else {
        selectedOption = null;
      }
    }




useEffect(() => {
  if (
    !rowData?._id && // Only in Add Mode
    defaultOptionIndex &&
    FinalOption.length >= defaultOptionIndex &&
    !hasDefaultSet
  ) {
    const defaultOpt = FinalOption[defaultOptionIndex - 1];
     const selectedValue = defaultOpt.value;
    if (defaultOpt?.value) {
      setFieldValue(fieldName, defaultOpt.value);
      setDropSelectValue(defaultOpt);
      setHasDefaultSet(true); // So it runs only once
      const normalizedKey = collectionName?.replace(/\s+/g, "_");
 
      const selectedDetails = IsChildControl ? selectedValue :
        allData.find(
          (data) => data.item["_id"] === selectedValue
        );
       
 
      if (selectedDetails) {
       
        // Sanitize keys
        if (typeof selectedDetails === 'object') {
         
          const sanitizedItem = Object.entries(selectedDetails.item).reduce(
            (acc, [key, value]) => {
              acc[key.replace(/\s+/g, "_")] = value;
              return acc;
            },
            {}
          );
          setFieldValue(normalizedKey, sanitizedItem);  
         
        }
       
        if (isPopulateFileds === true) {
          callbackfun?.({
          key: description,
          label: selected.label,
        });
        }
 
       
 
      } else {
        // ❌ Selection cleared
        setFieldValue(fieldName, "");
        setFieldValue(collectionName.replace(/\s+/g, "_"), null);
         callbackdropdownfun?.({
                key: description,
                label: "",
                modules: [],
                childDropList: [],
              });
 
      }
    }
  }
}, [
  rowData,
  defaultOptionIndex,
  FinalOption,
  fieldName,
  setFieldValue,
  setDropSelectValue,
  hasDefaultSet
]);



const symbol = (
    !IsChildControl ||
    (IsChildControl && Array.isArray(VersionDataOptions) && VersionDataOptions.length > 0)
  )  ? requiredsymbol : false;
 
  return (
    <React.Fragment>
      <div style={{ display: DefaultInvisible ? "none" : "block" }}>
    <Form.Group as={ClassRow !== true ? Row : undefined} controlId={fieldName}>
      <Form.Label column sm={ClassRow !== true ? "4" :"5"} className={FinalOption.length > 0 ? symbol : ""}>
        {description}
      </Form.Label>
      <Col sm= {ClassRow !== true ? "7" :"12"}>
        <Select
          name={fieldName}
          options={FinalOption}
          value={selectedOption}
          // isDisabled={isReadOnly ||InternalCollectionList?.DefaultOption}
          // onChange={handleSelectChange}
            isDisabled={isDisabled}
  onChange={(selected) => {
          handleSelectChange(selected);
        }
  }
          onBlur={handleBlur}
          placeholder={`Select ${description}`}
          styles={{
            control: (base, state) => ({
              ...base,
              borderColor:
                touched[fieldName] && errors[fieldName]
                  ? "red"
                  : "#ced4da",
              "&:hover": { borderColor: "#80bdff" },
            }),
          }}
        />
     
        {touched[fieldName] && errors[fieldName] &&  (
          <div style={{ color: "red", marginTop: "0.25rem" }}>
         <ErrorMessage name={fieldName} />
          </div>
        )}
      </Col>
    </Form.Group>
     {ClassRow !== true && <br />}
     </div>
     </React.Fragment>
  );

});
export default SingleSelectDropdown ;