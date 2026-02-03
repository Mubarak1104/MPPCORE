// Author: Laya
// Date: 04-07-25
// Description:
// - For Activity Types edit functionality issues were resolved
// Ticket: MPPL- 216

// Author: Mubarak
// Date: 23-07-25
// Description:
// - All The cpp Related File Upload functionality
// Ticket: MPPL- 216
// this is 2nd tab UI redenring part
import React, { useState, useEffect , useMemo, useRef } from "react";
import { Modal, Button, Row, Col,Card, ButtonToolbar } from "react-bootstrap";
import { Formik, Form as FormikForm } from "formik";
import { set as lodashSet } from "lodash";
import { FieldArray, Field, ErrorMessage, useFormikContext } from "formik";
import SingleSelectDropdown from "../FormControl/SingleSelectDropdown";
import DateTime from "../FormControl/DateTime";
import TextBox from "../FormControl/TextBox";
import DynamicRowDesignTable from "../FormControl/DynamicRowDesignTable";
import EmailNotification from "../FormControl/EmailNotification";
import MultiSelectDropdown from "../FormControl/MultiSelectDropdown";
import ESignatureModal from "../../General/ESignatureModal";
import DateRangePicker from "../FormControl/DateRangePicker";
import FormButton from "../FormControl/FormButton";
// import SubFormFields from "../FormControl/SubFormFields";
import ImageSection from "../FormControl/ImageSection";
import FileUpload from "../FormControl/FileUpload";
import TextArea from "../FormControl/TextArea";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import * as Yup from "yup"; // Import Yup
import createValidationSchema from "./validationSchema"; // Import validationSchema from the file
import { FormatColorReset, Attachment,Subject, Description } from "@mui/icons-material";
import { Empty } from "antd";
import LabelText from "../FormControl/LabelText";
import TimePickerComponent from "../FormControl/TimePickerComponent";
import DynamicRows from "../FormControl/DynamicRows";
import TextWithImageUpload from "../FormControl/TextWithImageUpload";
import LoadingSpinnerFunc from "../../LoadingSpinner/LoadingSpinnerFunc";
import { all } from "axios";
import SubFormFields from "../FormControl/SubFormFields";
import Attachments from "../FormControl/Attachments";
const AllOperationForm = ({
  isIdleTimeOut,
  onHide,
  AddBtnObjValue,
  AddBtnArrayValue,
  setAddBtnObj,
  setSelectedRowData,
  CollectionName,
  CollectionModuleId,
  rowData,
  Token,
  Credentials,
  EActivityObject,
  refreshcallback,
  tempXproductDetail,
  ValidateLicenseModal,
  scrollContainerRef,
  template,
  addAttachment,
  viewAttachment,
  formControlData,
  selectedTicketId,
  filteredData
}) => {
  // const scrollContainerRef = useRef(null);
  const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(false);
  const [dropdownData, setDropdownData] = useState({});
  const [formValues, setFormValues] = useState({});
  const [clickedButton, setClickedButton] = useState("");
  const [statusValues, setStatusValues] = useState("");
  const [ReviewStatusValues, setReviewStatusValues] = useState("");
  const [isEndDisabled, setIsEndDisabled] = useState(true);
  const [username, setUserName] = useState("");
  const [activity, setActivity] = useState("");
  const [Headeractivity, setHeaderactivity] = useState(
    EActivityObject?.Activity
  );
  const [title, setTitle] = useState("");
  const [eSigModalShow, setESigModalShow] = useState(false);
  const [notificationData, setNotificationData] = useState(null);
  const [DynamictablevalidationSchema, setDynamictablevalidationSchema] =
    useState(null);

  const validationSchema = createValidationSchema(AddBtnObjValue);
  const [Rebinddata, setRebindData] = useState({});

  const [productModules, setProductModules] = useState([]);
  const [moduleVersions, setModuleVersions] = useState([]);
  const [btnSource, setBtnSource] = useState("");
   const [generateTicketID, setGenerateTicketID] = useState("");

  const productCode = sessionStorage.getItem("MPPProductCode"); //TMS checking
  const handleProductModulesUpdate = (modules) => {
    setProductModules(modules);
  };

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
  // Helper function to dynamically search nested objects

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

  useEffect(() => {
    if (AddBtnObjValue?.FormControls && clickedButton) {
      const matchedButton = AddBtnObjValue.FormControls.find(
        (control) =>
          control.FormControlName === "Button" &&
          control?.Properties?.Description === clickedButton
      );
      const foundStatus = matchedButton?.Properties?.Action?.Object?.OnSubmitSuccess?.Status;
      const foundSource = matchedButton?.Properties?.Action?.Object?.OnSubmitSuccess?.Source;

      if (foundStatus) {
        setStatusValues(foundStatus); // Set status based on clicked button
      }
      if (foundSource) {
        setBtnSource(foundSource); // Set status based on clicked button
      }
    }
  }, [AddBtnObjValue, clickedButton]);

    const genInitialValues = (arr, CollectionName) => {
    // TMS
    if (CollectionName === "IssueTickets") {
      return {
        ...((arr?.FormControls || []).reduce((acc, control) => {
          const fieldName = control.Properties.Description.replace(/\s+/g, "_");
          const searchKey = control.Properties.Description;
          acc[fieldName] = findValueInNestedObject(rowData, searchKey) || "";
          return acc;
        }, {})),
        // Status dropdown on the right side, above the card in TMS
        ...((arr?.FormControls0 || []).reduce((acc, control) => {
          const fieldName = control.Properties.Description.replace(/\s+/g, "_");
          const searchKey = control.Properties.Description;
          acc[fieldName] = findValueInNestedObject(rowData, searchKey) || "";
          return acc;
        }, {})),
        // User Information section in a right-side card in the TMS 
        ...((arr?.FormControls1 || []).reduce((acc, control) => {
          const fieldName = control.Properties.Description.replace(/\s+/g, "_");
          const searchKey = control.Properties.Description;
          acc[fieldName] = findValueInNestedObject(rowData, searchKey) || "";
          return acc;
        }, {}))
      };
    }

    return (arr?.FormControls || []).reduce((acc, control) => {
      const fieldName = control.Properties.Description.replace(/\s+/g, "_");
      const searchKey = control.Properties.Description;
      acc[fieldName] = findValueInNestedObject(rowData, searchKey) || "";
      return acc;
    }, {});
  };


  // Reduce function to create dynamic initialValues
  const initialValues = genInitialValues(AddBtnObjValue, CollectionName)
 

  // Reduce function to create dynamic initialValues
  // const initialValues = AddBtnObjValue?.FormControls?.reduce((acc, control) => {
  //   const fieldName = control.Properties.Description.replace(/\s+/g, "_");
  //   const searchKey = control.Properties.Description;

  //   // Find value dynamically in nested objects
  //   const value = findValueInNestedObject(rowData, searchKey) || "";
  //   acc[fieldName] = value;
  //   return acc;
  // }, {});

//   const generateInitialValues1 = (rowData, formControls) => {
//   const initialValues = {};
 
//   // Add FormControls-based fields (already in your logic)
//   formControls?.forEach(control => {
//     const description = control?.Properties?.Description;
//     const fieldName = description?.replace(/\s+/g, "_");
 
//     const value = findValueInNestedObject(rowData, description);
//     initialValues[fieldName] =
//       typeof value === "object" && value !== null ? value : value ?? "";
//   });
 
//   // Merge other top-level keys from rowData
//   Object.entries(rowData).forEach(([key, value]) => {
//     if (!initialValues.hasOwnProperty(key)) {
//       initialValues[key] = value;
//     }
//   });
 
//   return initialValues;
// };
// const initialValues = generateInitialValues1(rowData, AddBtnObjValue?.FormControls);
// console.log("Mine initialValues =>", initialValues);




  const renameFnUnder = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(renameFnUnder);
    } else if (typeof obj === "object" && obj !== null) {
      return Object.keys(obj).reduce((acc, key) => {
        const newKey = key
          .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
          .replace(/^_/, "")
          .replace(/_/g, " ")
          .replace(/#/g, ".");
        acc[newKey] = renameFnUnder(obj[key]); // Recursively process nested objects
        return acc;
      }, {});
    }
    return obj;
  };

  useEffect(() => {
    if (rowData?._id) {
      const hasFileUpload = AddBtnArrayValue?.some((layout) =>
        layout?.FormControls?.some(
          (control) => control.FormControlName === "FileUpload"
        )
      );

      if (hasFileUpload) {
        const replaceJSON = renameFnUnder(rowData); // Parsed response from API

        const matchedBindCPPObj = AddBtnArrayValue?.find(
          (layout) => layout.NavigationURL === "BindCPPdata"
        );

        if (matchedBindCPPObj) {
          setAddBtnObj(matchedBindCPPObj);
          setSelectedRowData(replaceJSON);
          setReviewStatusValues("Review Pending");
        }
      }
    }
  }, [AddBtnArrayValue, rowData]);



  function startPolling({
    jobId,
    apiCall,
    isSuccess,
    onSuccess,
    onTimeout,
    interval = 10000,
    timeout = 120000,
  }) {
    const startTime = Date.now();

    const poll = () => {
      apiCall(jobId)
        .then((response) => {
          // console.log(`📡 [Polling @ ${new Date().toLocaleTimeString()}] Response:`, response);

          if (isSuccess(response)) {
            // console.log("✅ Success! Stopping polling.");
            onSuccess?.(response);
            //console.log("polling", response);
            return;
          }

          const elapsed = Date.now() - startTime;
          if (elapsed < timeout) {
            setTimeout(poll, interval);
          } else {
            // console.log("⏱️ Timeout reached. Stopping polling.");
            onTimeout?.();
          }
        })
        .catch((err) => {
          // console.error("❌ Polling error:", err);
          const elapsed = Date.now() - startTime;
          if (elapsed < timeout) {
            setTimeout(poll, interval);
          } else {
            // console.log("⏱️ Timeout reached after error. Stopping polling.");
            onTimeout?.();
          }
        });
    };

    poll();
  }

  const handleFileCallbackCPP = async (values) => {
    setLoadingSpinnerShow(true);

    const submitButton = AddBtnObjValue?.FormControls.find(
      (control) =>
        control.FormControlName === "Button" &&
        control.Properties.Description === "Submit"
    );

    if (!submitButton) {
      NotificationManager.error("Submit button not found!");
      return;
    }

    const CppjsonAction =
      submitButton?.Properties?.Action?.Object?.["API Action"]?.[0];

    if (!CppjsonAction) {
      NotificationManager.error("First API Action not found");
      return;
    }

    try {
      const Url = CppjsonAction["Request URL"];
      const Method = CppjsonAction["Request Method"];
      const replacements = {
        "${process.env.REACT_APP_WEB_API_URL}":
          process.env.REACT_APP_WEB_API_URL,
        "${Credentials?.RoleId}": Credentials?.RoleId,
        "${Credentials?.CompanyInformationId}":
          Credentials?.CompanyInformationId,
      };

      let APIGetURL = Url;
      Object.entries(replacements).forEach(([key, value]) => {
        APIGetURL = APIGetURL.replace(key, value);
      });

      const Token = Credentials?.token;

      const requestHeaders = {
        Authorization: `Bearer ${Token}`,
        "Content-Type": "application/json",
      };

      setLoadingSpinnerShow(true);
      const responseFirst = await fetch(APIGetURL, {
        method: "GET",
        headers: requestHeaders,
      });
      const data = await responseFirst.json();

      // console.log("First API Data:", data);

      const apiAction =
        submitButton.Properties.Action.Object["API Action"]?.[1];
      const cppApiAction =
        submitButton.Properties.Action.Object["API Action"]?.[2];

      if (!apiAction) {
        setLoadingSpinnerShow(false);
        NotificationManager.error("API Action not found for Submit button");
        return;
      }
      setLoadingSpinnerShow(true);
      const requestMethod = apiAction["Request Method"];
      const rawURL = apiAction["Request URL"];
      const requestBody = apiAction["Request Body"];
      const updatedPostURL = rawURL
        .replace(
          "${process.env.REACT_APP_WEB_API_URL}",
          process.env.REACT_APP_WEB_API_URL
        )
        .replace(/`/g, "");

      if (!requestBody) {
        NotificationManager.error("Request Body not found. API call skipped.");
        return;
      }

      const postHeaders = {
        Authorization: `Bearer ${Token}`,
      };

      setLoadingSpinnerShow(true);

      const fileToBase64 = (File) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(File);
          reader.onload = () => {
            const base64 = reader.result.split(",", 2)[1];
            resolve(base64);
          };
          reader.onerror = reject;
        });

      // Make sure that if requestBody has a “file_content” key, we require Upload_PDF_Document
      if (requestBody["file_content"] && !values.Upload_PDF_Document) {
        NotificationManager.error("Please upload a file before submitting.");
        return;
      }

      // Build the payload object
      let payload = {};
      if (values.Upload_PDF_Document) {
        const pdfBase64 = await fileToBase64(values.Upload_PDF_Document);
        payload.file_content = pdfBase64;
        // “instruction_json” is whatever “data” was returned from the first GET
        payload.instruction_json = data;
      }

      // console.log("JSON payload:", JSON.stringify(payload, null, 2));
      let response;
      if (requestMethod.toUpperCase() === "POST") {
        response = await fetch(updatedPostURL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${Token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      } else {
        setLoadingSpinnerShow(false);
        NotificationManager.error("Unsupported request method");
        return;
      }

      // const responseData = await response.json();
      const responseData = await response.json();

      if (!cppApiAction) {
        setLoadingSpinnerShow(false);
        NotificationManager.error("API Action not found for Submit button");
        return;
      }

      const rawURLForCPP = cppApiAction["Request URL"];
      const requestMethodForCPP = cppApiAction["Request Method"];

      const jobId = responseData?.id || responseData?.job_id;
      if (!jobId) {
        setLoadingSpinnerShow(false);
        NotificationManager.error("Job ID not found in response");
        return;
      }

      const APIGetURLForCPP = rawURLForCPP
        .replace(
          "${process.env.REACT_APP_WEB_API_URL}",
          process.env.REACT_APP_WEB_API_URL
        )
        .replace("${job_id}", jobId);

      const postHeadersForCPP = {
        Authorization: `Bearer ${Token}`,
      };

      startPolling({
        jobId,
        apiCall: (job_id) =>
          fetch(APIGetURLForCPP, {
            method: "GET",
            headers: postHeadersForCPP,
          }).then((res) => res.json()),
        isSuccess: (response) => response.status === "done",
        onSuccess: (response) => {
          setLoadingSpinnerShow(false);
         // ✅ Step 1: Get the original data
        const rawOutput = response?.output?.[0] || {};

        // ✅ Step 2: Remove `_id` key
        const { _id, ...filteredOutput } = rawOutput;

        // ✅ Step 3: Rename keys as needed
        const replaceJSON = renameFnUnder(filteredOutput);

          // ✅ Get the layout where NavigationURL === "BindCPPdata"
          const matchedBindCPPObj = AddBtnArrayValue?.find(
            (layout) => layout.NavigationURL === "BindCPPdata"
          );

          //console.log("matchedBindCPPObj",matchedBindCPPObj)
          if (matchedBindCPPObj) {
            setAddBtnObj(matchedBindCPPObj);
            setSelectedRowData(replaceJSON);
            setReviewStatusValues("Review Pending"); // ✅ This sets AddBtnObjValue = "BindCPPdata" layout
          }
        },
        onTimeout: () => {
          setLoadingSpinnerShow(false);
          NotificationManager.warning("Polling timed out after 2 minutes");
        },
        interval: 10000,
        timeout: 120000,
      });
    } catch (error) {
      setLoadingSpinnerShow(false);
      console.error("Error in API process:", error);
      NotificationManager.error("An error occurred.");
    }
  };

  let eSigModalClose = () => setESigModalShow(false);

  const handleSubmitClick = (btnName) => {
    setClickedButton(btnName); // Set clicked button
  };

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
    console.error("Error fetching data:", error);
    return [];
  }
};

  // TMS History – POST
  const postHistory = async (action,value) => {

    const viewEntry = {
      UserInfo: {
        Username: Credentials.UserName,
        RoleId: Credentials.RoleId,
        Datetime: new Date().toISOString(),
      },
      action,
      TicketId: value.TicketId,
      TicketName: value["Ticket Name"],
      Description: value["Description"],
      CompanyInformationId: Credentials.CompanyInformationId,
      IsActive: true,
    };

    await fetchData(
      `${process.env.REACT_APP_WEB_API_URL}MPPCore/InsertCollection?CollectionName=History`,
      "POST",
      Token,
      viewEntry
    );
  };

  // TMS automatic Status (Assigned)
  const automaticStatus = (values) => {
    const Length = AddBtnObjValue.AutomaticFieldsKey.length-1;
    for(const i of AddBtnObjValue.AutomaticFieldsKey){
      if(values?.[i]){
        console.log("TMSAssigned", values?.[i])
        return AddBtnObjValue.AutomaticFieldsValue[Length];
      }
    }
  }


  // TMS History
  const recordHistory = async (initialValues, values) => {

    const isAttachmentDifferent = (a1 = [], a2 = []) => {
      if (a1.length !== a2.length) return true;

      for (let i = 0; i < a1.length; i++) {
        if (
          a1[i].name !== a2[i].name ||
          a1[i].type !== a2[i].type ||
          a1[i].dataUrl !== a2[i].dataUrl
        ) {
          return true;
        }
      }
      return false;
    };

    for (const control of AddBtnObjValue.FormControlHistory) {

      const controls = control.includes("_") ? control.replace(/_([a-zA-Z])/g, (_, c) => c.toUpperCase()) : control

      if (typeof values?.[control] === 'object') {
        const past = control == "Request_For" ?  initialValues?.[control]?.["Request For"] :  initialValues?.[control]?.[control];
        const now = values?.[control]?.[control];

        if (initialValues?.[control]?.[control] !== values?.[control]?.[control]) {
          await postHistory(`${Credentials.UserName} has Changed the ${control} ${past == undefined ? "Unassigned" : past} => ${now}`,rowData);

        } else if (control === "Attachments" && isAttachmentDifferent(initialValues?.Attachments, values?.Attachments)) {
          await postHistory(`${Credentials.UserName} has updated the attachments.`,rowData);

        }

      } else {
        const past = initialValues?.[control];
        const now = values?.[control];

        if (initialValues?.[control] !== values?.[control]) {
          await postHistory(`${Credentials.UserName} has Changed the ${control} ${past} to ${now}`,rowData);
          
        }
      }
    }
  };

  const handleSubmit = async (values) => {
    console.log("handleSubmit Value", values);

    //TMS
    if(CollectionName === "IssueTickets" ){
      // values["Created By"] = Credentials.UserName

      if( rowData && (rowData._id || rowData.id)){
        recordHistory(initialValues, values);
      }
    }

    setFormValues(values);

    let isPdfUpload = false;

    if (values.Upload_PDF_Document) {
      setLoadingSpinnerShow(true);
      const fileName = values.Upload_PDF_Document.name;
      const fileExtension = fileName.split(".").pop().toLowerCase();

      if (fileExtension === "pdf") {
        isPdfUpload = true; // ✅ Mark PDF upload present
        handleFileCallbackCPP(values);
        return; // ✅ EXIT HERE to avoid executing below logic
      } else {
        NotificationManager.error(
          "Invalid file type. Please upload a .pdf file.",
          "Failed to upload"
        );
        setLoadingSpinnerShow(false);
        return;
      }
    }

    setUserName(Credentials?.UserName);

    if (rowData) {
      if (Headeractivity !== undefined && !isPdfUpload) {
        if (CollectionName === "IssueTickets") {
          handleCallback("", values);
          setESigModalShow(false);
        } else {
          setESigModalShow(true); // ✅ Show E-Sign only if PDF is NOT uploaded
          setActivity(EActivityObject?.Activity);
        }
      } else {
        if (values !== "" && CollectionName !== undefined) {
          handleCallback("", values);
        } else {
          handleAPICallback(rowData);
        }
      }
    } else {
      if (Headeractivity !== undefined && !isPdfUpload) {
        setESigModalShow(true); // ✅ Same condition for when no rowData
        setActivity(EActivityObject?.Activity);
      } else {
        if (values !== "" && CollectionName !== undefined) {
          handleCallback("", values);
        } else {
          handleAPICallback(rowData);
        }
      }
    }
  };

  const replaceUnderscores = (obj) => {
    return Object.keys(obj).reduce((acc, key) => {
      // Replace underscores in the top-level key name
      const newKey = key.replace(/_/g, " ").replace(/#/g, ".");
      if (typeof obj[key] === "object" && obj[key] !== null) {
        // If the value is an object, recurse on that object
        acc[newKey] = replaceUnderscores(obj[key]);
      } else {
        // Otherwise, simply assign the value
        acc[newKey] = obj[key];
      }
      return acc;
    }, {});
  };

  const findAndRenameNestedObjectKey = (obj, renameFn) => {
    return Object.keys(obj).reduce((acc, key) => {
      // Check if the value is an object (nested) and not an array
      if (
        typeof obj[key] === "object" &&
        obj[key] !== null &&
        !Array.isArray(obj[key])
      ) {
        // Rename the key using the dynamic rename function
        const newKey = renameFn(key);
        acc[newKey] = findAndRenameNestedObjectKey(obj[key], renameFn); // Recursively process nested objects
      } else {
        // Keep other keys as they are
        acc[key] = obj[key];
      }
      return acc;
    }, {});
  };

  // Function to find duplicate keys across the entire object (including nested objects)
  const findDuplicateKeys = (
    obj,
    parentKey = "",
    seenKeys = new Set(),
    nestedKeys = new Set()
  ) => {
    const duplicates = [];

    Object.keys(obj).forEach((key) => {
      const newKey = parentKey ? `${parentKey}.${key}` : key; // Full key path

      // Skip checking "_id" keys
      if (key === " id") {
        return;
      }

      // If the key is already seen at the top level and not nested, mark it as duplicate
      if (seenKeys.has(key) && !nestedKeys.has(key)) {
        duplicates.push(key); // Key is a duplicate at the top level
      } else {
        seenKeys.add(key);
      }

      // If the value is an object, recurse into it and mark this key as a nested key
      if (
        typeof obj[key] === "object" &&
        obj[key] !== null &&
        !Array.isArray(obj[key])
      ) {
        nestedKeys.add(key); // Mark this key as a nested key
        duplicates.push(
          ...findDuplicateKeys(obj[key], newKey, seenKeys, nestedKeys)
        );
      }
    });

    return duplicates;
  };

  // Function to remove duplicate keys from the top level of an object
  const removeTopLevelDuplicates = (obj, duplicatesOne) => {
    const seenKeys = new Set();
    const result = {};

    Object.keys(obj).forEach((key) => {
      // Skip checking "_id" keys and preserve them
      if (key === " id") {
        result[key] = obj[key];
        return;
      }

      // If the key is a duplicate at the top level and is in the duplicates list, remove it
      if (duplicatesOne.includes(key) && !seenKeys.has(key)) {
        seenKeys.add(key); // Add this key to the seen set to avoid future removals
        return; // Skip adding this key to the result
      }

      result[key] = obj[key]; // Add the key to the result if it's not a duplicate

      // // Recurse for nested objects, but don't remove duplicates from them
      // if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      //   result[key] = removeTopLevelDuplicates(obj[key], duplicatesOne);  // Recursively process nested objects
      // }
    });

    return result;
  };


  const handleCallback = async (Reason,Values) => {
   console.log ("tmsrowData", JSON.stringify(rowData));

    const renameFn = (key) => {
      // Example: Replace underscores and convert to camelCase
      return (
        key
          // .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())  //commented due to no need to convert in to camel case. 27-05-2025 Author:Arun
          .replace(/_/g, " ") //Added space between words. 27-05-2025 Author:Arun
          .replace(/#/g, ".")
      ); // Replace # with full stop
    };

    //console.log ("values formValues",formValues);

    const filteredFormValues = Object.keys(
      Reason != "" && Values == "" ? formValues : Values
    ).reduce((acc, key) => {
      if (key !== "Submit" && key !== "Cancel" && key !== "Record_Datetime") {
        // acc[key] = formValues[key];
        acc[key] = Reason != "" && Values == "" ? formValues[key] : Values[key];
      }
      return acc;
    }, {});
    //console.log ("formValues 1",filteredFormValues);
    // Apply the function to rename nested keys dynamically
    const payloadOne = findAndRenameNestedObjectKey(
      filteredFormValues,
      renameFn
    );
    //console.log ("formValues 2",payloadOne)
    const payload = replaceUnderscores(payloadOne);

    //console.log ("formValues 3",payload)
    // Find duplicates in the payload
    const duplicates = findDuplicateKeys(payload, "", new Set(), new Set());

    const transformValuesToArray = (data) => {
      if (Array.isArray(data)) {
        return data.map(transformValuesToArray);
      }

      if (typeof data === "object" && data !== null) {
        const transformed = {};

        for (const key in data) {
          const value = data[key];

          // if key is 'value' and it's an object with numeric keys → convert to array
          if (
            key === "value" &&
            typeof value === "object" &&
            value !== null &&
            !Array.isArray(value) &&
            Object.keys(value).every((k) => !isNaN(Number(k)))
          ) {
            transformed[key] = Object.keys(value)
              .sort((a, b) => Number(a) - Number(b))
              .map((k) => transformValuesToArray(value[k]));
          } else {
            transformed[key] = transformValuesToArray(value);
          }
        }

        return transformed;
      }

      return data;
    };

    //console.log ("values duplicates",duplicates);
    //const updatedPayload = (Reason=="" && Values!="") ? payload.replace(/_/g, " ") : removeTopLevelDuplicates(payload, duplicates);
    // const originalPayload =  removeTopLevelDuplicates(payload, duplicates);
    // const updatedPayload = transformValuesToArray(originalPayload);
    // const updatedPayload = removeTopLevelDuplicates(payload, duplicates);
        let updatedPayload;
    if(CollectionName == "Area Equipment Utilization Log"){
    const updatedPayloadDiff = removeTopLevelDuplicates(payload, duplicates);
    const removeTopLevelSpacesOnlyInObjects = (payload) => {
  const cleaned = {};
 
  Object.entries(payload).forEach(([key, value]) => {
    // If value is a non-null object and not an array
    const isObject = value && typeof value === 'object' && !Array.isArray(value);
 
    const newKey = isObject ? key.replace(/\s+/g, '') : key;
 
    cleaned[newKey] = value;
  });
 
  return cleaned;
};
  updatedPayload = removeTopLevelSpacesOnlyInObjects(updatedPayloadDiff);
    }else{
     updatedPayload = removeTopLevelDuplicates(payload, duplicates);
    }

    if (CollectionName === "IssueTickets") {
  if (rowData && (rowData.Id || rowData._id)) {
     const generateTicket = rowData.TicketId || updatedPayload["TicketId"];
     setGenerateTicketID(generateTicket)
    // UPDATE case → keep old TicketId
    updatedPayload["TicketId"] = rowData.TicketId || updatedPayload["TicketId"];
    
  } else {
    // INSERT case → generate next sequential TicketId
    const allTickets = filteredData || [];
 
    const ticketNumbers = allTickets
      .map(t => {
        // Only match Harm-X where X is 1–99999 (small integers)
        const match = t.TicketId?.match(/^Harm-(\d{1,5})$/);
        return match ? parseInt(match[1], 10) : null;
      })
      .filter(n => n !== null && !isNaN(n));
 
    const maxNumber = ticketNumbers.length > 0 ? Math.max(...ticketNumbers) : 0;
    const generateTicket = `Harm-${maxNumber + 1}`
    updatedPayload["TicketId"] = `Harm-${maxNumber + 1}`;
    setGenerateTicketID(generateTicket)
  }
}
    //console.log ("formValues 5",updatedPayload)

    // Ensure 'Assigned To' is correctly structured as an array
    if (updatedPayload["Assigned To"]) {
      // Check if 'Assigned To' is an array; if not, convert it to an array
      updatedPayload["Assigned To"] = Array.isArray(
        updatedPayload["Assigned To"]
      )
        ? updatedPayload["Assigned To"]
        : Object.values(updatedPayload["Assigned To"]);
      //console.log ("updatedPayload 1", JSON.stringify(updatedPayload));
    }
    // Adding metadata to the payload
    const userMetadata = {
      UserId: Credentials?.UserId,
      UserName: Credentials?.UserName,
      Role: Credentials?.RoleName,
      RoleId: Credentials?.RoleId,
    };

    if (CollectionName == "LicenseGeneratedDetails") {
      Object.assign(updatedPayload, {
        IssuedBy: userMetadata,
        // IssuedDatetime: new Date().toISOString()
        IsActive: true,
        //CompanyInformationId:Credentials?.CompanyInformationId,
        //Initiator: Credentials?.UserName,
        //ReviewedBy: userMetadata,
        //ReviewedDatetime: new Date().toISOString(),
        //Status: updatedPayload["End Datetime"] ? statusValues :"Incomplete",
        //Subject:activityType ? `${activityType} Initiated` : "" // Fallback if Activity Type is undefined
      });
    } else {
      if (rowData && (rowData.Id || rowData._id)) {

        if (
          statusValues == "No Activity Pending" ||
          statusValues == "Review Rejected"
        ) {
          const activityType = rowData.ActivityTypes
            ? rowData.ActivityTypes?.["Activity Type"]
            : "";
          Object.assign(updatedPayload, {
            CreatedBy: rowData.CreatedBy,
            CreateDatetime: rowData.CreateDatetime,
            IsActive: true,
            XProductName: tempXproductDetail.MPPProductCode,
            xProductId: tempXproductDetail.MPPProductId,
            ModuleId: CollectionModuleId,
            ModuleName: CollectionName,
            CompanyInformationId: Credentials?.CompanyInformationId,
            Initiator: rowData?.Initiator,
            ReviewedBy: userMetadata,
            ReviewDatetime: new Date().toISOString(),
            // Status: updatedPayload["End Datetime"]
            //   ? statusValues
            //   : statusValues === "No Activity Pending" ||
            //     statusValues === "Review Rejected"
            //   ? statusValues
            //   : "Incomplete",
            ...(CollectionName !== "IssueTickets" && {
            Status: updatedPayload["End Datetime"]
             ? statusValues
              : statusValues === "No Activity Pending" ||
                statusValues === "Review Rejected"
              ? statusValues
              : "Incomplete"
             }),
           ...(CollectionName === "IssueTickets" && {
            TicketId: updatedPayload["TicketId"],
             ClientId:Credentials?.ClientName,
          }),
            Source:btnSource?btnSource:"",
            ModifiedBy: rowData?.ModifiedBy,
            ModifiedDatetime: rowData?.ModifiedDatetime,
            Subject: rowData["End Datetime"]
              ? activityType + " " + "Reviewed"
              : activityType + " " + "Initiated",
          });
        } else {
          const activityType = rowData.ActivityTypes
            ? rowData.ActivityTypes?.["Activity Type"]
            : "";
          Object.assign(updatedPayload, {
            CreatedBy: rowData.CreatedBy,
            CreateDatetime: rowData.CreateDatetime,
            IsActive: true,
            XProductName: tempXproductDetail?.MPPProductCode,
            xProductId: tempXproductDetail?.MPPProductId,
            ModuleId: CollectionModuleId,
            ModuleName: CollectionName,
            CompanyInformationId: Credentials?.CompanyInformationId,
            Initiator: rowData?.Initiator,
            ReviewedBy: rowData?.ReviewdBy,
            ReviewDatetime: rowData?.ReviewDatetime,
            // Status: updatedPayload["End Datetime"]
            //   ? statusValues
            //   : ReviewStatusValues && ReviewStatusValues.trim() !== ""
            //   ? ReviewStatusValues
            //   : "Incomplete",
            ...(CollectionName !== "IssueTickets" && {
            Status: updatedPayload["End Datetime"]
              ? statusValues
              : ReviewStatusValues && ReviewStatusValues.trim() !== ""
              ? ReviewStatusValues
              : "Incomplete"
          }),
           ...(CollectionName === "IssueTickets" && {
            TicketId: updatedPayload["TicketId"],
            ClientId:Credentials?.ClientName,
          }),
            Source:btnSource?btnSource:"",
            ModifiedBy: userMetadata,
            ModifiedDatetime: new Date().toISOString(),
            Subject: rowData["End Datetime"]
              ? activityType + " " + "Reviewed"
              : activityType + " " + "Initiated",
          });
        }
      } else {
        const activityType = updatedPayload.ActivityTypes?.["Activity Type"];
        Object.assign(updatedPayload, {
          CreatedBy: userMetadata,
          CreateDatetime: new Date().toISOString(),
          IsActive: true,
          XProductName: tempXproductDetail?.MPPProductCode,
          xProductId: tempXproductDetail?.MPPProductId,
          ModuleId: CollectionModuleId,
          ModuleName: CollectionName,
          CompanyInformationId: Credentials?.CompanyInformationId,
          Initiator: Credentials?.UserName,
          ReviewedBy: userMetadata,
          ReviewedDatetime: new Date().toISOString(),
          ...(CollectionName !== "IssueTickets" && {
            Status: updatedPayload["End Datetime"]
              ? statusValues
              : ReviewStatusValues && ReviewStatusValues.trim() !== ""
              ? ReviewStatusValues
              : "Incomplete",
          }),
           ...(CollectionName === "IssueTickets" && {
            TicketId: updatedPayload["TicketId"],
            ClientId:Credentials?.ClientName,
          }),
           Source:btnSource?btnSource:"",
          // Status: updatedPayload["End Datetime"]
          //   ? statusValues
          //   : ReviewStatusValues && ReviewStatusValues.trim() !== ""
          //   ? ReviewStatusValues
          //   : "Incomplete",
          Subject: activityType ? `${activityType} Initiated` : "", // Fallback if Activity Type is undefined
        });
      }
    }

    //console.log ("values Payload to be submitted", JSON.stringify(updatedPayload));

    // try {
    let response;
    let resultMessage = "";
    var statusCode = 0;

    const SuccessResponse = async (result,resultMessage) => {
      if (result.statusCode == 1) {
        NotificationManager.success(resultMessage, `${CollectionName}`);

        // Set Notification Data
        setNotificationData({
          statusEmailObject: AddBtnObjValue?.FormControls?.filter(
            (control) => control?.Properties?.Action?.Object?.OnSubmitSuccess
          )?.map(
            (control) => control?.Properties?.Action?.Object?.OnSubmitSuccess
          ),
          updatedPayload,
          collectionName: CollectionName,
          itslicense: false,
          ObjectId: "",
          resultMessage,
        });

        // ✅ Extract dynamic API config
        const buttonControl = AddBtnObjValue?.FormControls?.find(
          (control) =>
            control.FormControlName === "Button" &&
            control?.Properties?.Action?.["API Action"]
        );

        const apiConfig =
          buttonControl?.Properties?.Action?.["API Action"]?.[0];

        // ✅ Define reusable dynamic API call function
        const callDynamicAPI = async (actionConfig, payload, token) => {
          if (!actionConfig) return;

          const {
            ["Request Method"]: method,
            ["Request URL"]: url,
            ["Request Header"]: headersRaw,
            ["Request Body"]: bodyRaw,
          } = actionConfig;

          const headers = {};
          for (const key in headersRaw) {
            headers[key] = headersRaw[key].replace(
              "`Bearer ${token}`",
              `Bearer ${token}`
            );
          }

          
          // ✅ Properly construct the required request body
          let body = null;

          if (bodyRaw?.InsertionJSONObject === "PayLoad") {
            body = {
              CollectionName: bodyRaw?.CollectionName || CollectionName,
              JSONInput: JSON.stringify({
                ...payload,
                CollectionName: bodyRaw?.CollectionName || CollectionName,
              }),
            };
          } else {
            body = bodyRaw;
          }

          await fetch(url, {
            method,
            headers,
            body: method === "GET" ? undefined : JSON.stringify(body),
          });
        };

        try {
          // ✅ Only call dynamic API for Import File data entry
          if (CollectionName === "CPP data entry with suggestion") {
            await callDynamicAPI(apiConfig, updatedPayload, Credentials.token);
          }

          // ✅ Always call Audit Log API
          const Auditpayload = {
            AppUserId: Credentials.UserId,
            RoleId: Credentials.RoleId,
            OldValue:
              rowData && (rowData.Id || rowData._id) ? updatedPayload : "",
            NewValue: updatedPayload,
            Reason,
            Datetime: new Date().toISOString(),
            ActivityName: Headeractivity,
            AppUserName: Credentials.UserName,
            RoleName: Credentials.RoleName,
            Comments: Reason,
            XProductName: tempXproductDetail?.MPPProductCode,
            xProductId: tempXproductDetail?.MPPProductId,
            ModuleId: CollectionModuleId,
            ModuleName: CollectionName,
            CompanyInformationId: Credentials.CompanyInformationId,
          };

          const AuditEndPoint = `${process.env.REACT_APP_WEB_API_URL}AuditLog/InsertAuditLogDts`;

          const auditResponse = await fetch(AuditEndPoint, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${Credentials.token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(Auditpayload),
          });

          const auditResult = await auditResponse.json();

          if (auditResult.statusCode == 1) {
            refreshcallback(CollectionName);
            onHide(); // Close modal
          } else {
            NotificationManager.error(
              "Failed to process request",
              "Audit Log Details"
            );
          }
        } catch (error) {
         
          NotificationManager.error(
            "Failed to process request",
            "System Error"
          );
        }
      } else if (result.statusCode == 0) {
        NotificationManager.error(resultMessage, `${CollectionName}`);
      } else if (result.statusCode == -1) {
        NotificationManager.warning(resultMessage, `${CollectionName}`);
      } else {
        NotificationManager.error(resultMessage, `${CollectionName}`);
      }
    }

    if (CollectionName != "LicenseGeneratedDetails") {
   

      if (rowData && (rowData.Id || rowData._id )) {
        // Update operation
        const updateUrl =
          process.env.REACT_APP_WEB_API_URL +
          `MPPCore/updateCollectionById/${rowData.Id || rowData._id
          }?CollectionName=${CollectionName}`;
        response = await fetch(updateUrl, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${Credentials?.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedPayload),
        });

        const result = await response.json();
        resultMessage = result.message;
        if(result.statusCode == 1){
          SuccessResponse(result, resultMessage)
        }
      

      } else {
        // Insert operation
        const insertUrl =
          process.env.REACT_APP_WEB_API_URL +
          `MPPCore/InsertCollection?CollectionName=${CollectionName}`;
        response = await fetch(insertUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${Credentials?.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedPayload),
        });

        const result = await response.json();
        resultMessage = result.message;
        if (result.statusCode == 1) {
          await postHistory(`${Credentials.UserName} created the ticket`, updatedPayload) //TMS History tab storing create ticket details
          SuccessResponse(result, resultMessage)
        }
      }

      // } catch (error) {
      //   console.error("Error submitting form:", error);
      //   NotificationManager.error(
      //     "An error occurred while processing the request."
      //   );
      // }
    } else {
      if (updatedPayload) {
        if (rowData) {
          console.log ("values updatedPayload",updatedPayload, rowData);
          const insertUrl =
            process.env.REACT_APP_WEB_API_URL +
            `MPPCore/InsertCollection?CollectionName=${CollectionName}`;
          response = await fetch(insertUrl, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${Credentials?.token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(updatedPayload),
          });
        }

        const result = await response.json();
        resultMessage = result.message;
        if (result.statusCode == 1) {
          NotificationManager.success(
            "License file generation process is started and it will be sent to the respective users.",
            "Generate License"
          );

        

          var ObjectId = result.objectId;
          refreshcallback(CollectionName);
          // onHide(); // Close modal

          setNotificationData({
            statusEmailObject: AddBtnObjValue?.FormControls?.filter(
              (control) => control?.Properties?.Action?.Object?.OnSubmitSuccess
            ) // Exclude null or undefined values
              ?.map(
                (control) =>
                  control?.Properties?.Action?.Object?.OnSubmitSuccess
              ),
            updatedPayload: updatedPayload,
            collectionName: CollectionName,
            itslicense: true,
            ObjectId: ObjectId,
            //OnHide:onHide(),
            resultMessage,
          });
        }
      }
    }
  };

  const renameKeywithSpace = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(renameKeywithSpace);
    } else if (typeof obj === "object" && obj !== null) {
      return Object.keys(obj).reduce((acc, key) => {
        const newKey = key.replace(/\s+/g, "_"); // Replace spaces with underscores
        acc[newKey] = renameKeywithSpace(obj[key]); // Recursively process nested objects
        return acc;
      }, {});
    }
    return obj;
  };

  const handleAPICallback = async (values) => {
    var RemoveSpaceAddUnderScore = renameKeywithSpace(values);
    //console.log("RemoveSpaceAddUnderScore",RemoveSpaceAddUnderScore);
    // Extract Submit button config
    const submitButton = AddBtnObjValue?.FormControls?.find(
      (control) =>
        control.FormControlName === "Button" &&
        control.Properties.Description === "Submit"
    ); // Adjust this if Products is an array
    if (
      !submitButton ||
      !submitButton.Properties ||
      !submitButton.Properties.Action
    ) {
      //console.error("Submit button not found in formControlData");
      return;
    }

    // Extract API Action
    const apiAction = submitButton.Properties?.Action["API Action"]?.[0];
    if (!apiAction) {
      //console.error("API Action not found for Submit button");
      return;
    }

    const requestMethod = apiAction["Request Method"];
    const URL = apiAction["Request URL"];
    // console.log("request url............",URL);
    var updatedURL = "";
    if (URL != "") {
      const replacements = {
        REACT_APP_WEB_API_URL: process.env.REACT_APP_WEB_API_URL,
      };
      updatedURL = URL.replace(
        "${process.env.REACT_APP_WEB_API_URL}",
        replacements.REACT_APP_WEB_API_URL
      );
    }
    const requestURL = updatedURL.replace(/`/g, "");

    // Construct headers
    const requestHeaders = {
      Authorization: `Bearer ${Credentials?.token}`,
      "Content-Type": "application/json",
    };

    // Prepare the request body
    const requestBody = {
      jsonData: JSON.stringify(RemoveSpaceAddUnderScore),
      companyName: RemoveSpaceAddUnderScore.Company_Name,
      licenseKey: RemoveSpaceAddUnderScore.License_Key,
      licenseNumber: RemoveSpaceAddUnderScore.License_Number,
    };

    // Perform API request

    try {
      if (requestMethod.toUpperCase() === "POST") {
        const APIresponse = await fetch(requestURL, {
          method: "POST",
          headers: requestHeaders,
          body: JSON.stringify(requestBody),
        });

        // Check if response is OK (status 200-299)
        if (!APIresponse.ok) {
          throw new Error(`HTTP error! Status: ${APIresponse.status}`);
        }
        // Parse response
        const responseData = await APIresponse.json();
        const APIresultMessage = responseData.message;
        //console.log("Result",responseData);
        // Handle response status
        if (responseData.statusCode == 1) {
          // console.log("Success Response:", responseData);
          NotificationManager.success(APIresultMessage, "LicenseValidator");

          //console.log("UserInsertion 1",submitButton.Properties.Action);
          const UserInsertion =
            submitButton.Properties.Action.OnSubmitSuccess?.["API Action"]?.[0];

          // console.log("UserInsertion",UserInsertion);
          const UserrequestMethod = UserInsertion["Request Method"];
          const UserrequestURL = UserInsertion["Request URL"];
          const UserrequestBody = UserInsertion["Request Body"];

          // Only proceed if "Request Body" exists
          if (!UserrequestBody) {
            NotificationManager.error(
              "Request Body not found. API call skipped."
            );
            return;
          }

          const UserrequestHeaders = {
            Authorization: `Bearer ${Credentials?.token}`,
            "Content-Type": "application/json", // 'Content-Type' here
          };

          // Prepare FormData with conditional binding
          // const UserformData = new FormData();
          let UserformData = {};
          if (UserrequestBody["AppUserId"]) {
            UserformData["AppUserId"] = Credentials?.UserId || "";
          }
          if (UserrequestBody["RoleId"]) {
            UserformData["RoleId"] = Credentials?.RoleId || "";
          }
          if (UserrequestBody["OldValue"]) {
            UserformData["OldValue"] = "";
          }
          if (UserrequestBody["NewValue"]) {
            const NewUserList = Array.isArray(
              RemoveSpaceAddUnderScore.Named_Users
            )
              ? RemoveSpaceAddUnderScore.Named_Users
              : [RemoveSpaceAddUnderScore.Named_Users];

            const NewValue = NewUserList.map((user) =>
              Object.entries(user)
                .map(([key, value]) => `${key}: ${value}`)
                .join(", ")
            ).join(" | ");

            UserformData["NewValue"] = NewValue;
          }
          if (UserrequestBody["Reason"]) {
            UserformData["Reason"] = "License Applied";
          }
          if (UserrequestBody["ReasonText"]) {
            UserformData["ReasonText"] = "User";
          }
          if (UserrequestBody["AppUserName"]) {
            UserformData["AppUserName"] = Credentials?.UserName || "";
          }
          if (UserrequestBody["RoleName"]) {
            UserformData["RoleName"] = Credentials?.RoleName || "";
          }
          if (UserrequestBody["XProductName"]) {
            UserformData["XProductName"] = "E-Log";
          }
          if (UserrequestBody["AppUserRoleId"]) {
            UserformData["AppUserRoleId"] = Credentials?.UserId || "";
          }
          if (UserrequestBody["CompanyInformationId"]) {
            UserformData["CompanyInformationId"] = "1";
          }
          if (UserrequestBody["xProductId"]) {
            UserformData["xProductId"] = "1";
          }
          if (UserrequestBody["ModuleId"]) {
            UserformData["ModuleId"] = "32";
          }
          if (UserrequestBody["ModuleName"]) {
            UserformData["ModuleName"] = "Users";
          }

          if (UserrequestBody["AppUserList"]) {
            const UserList = Array.isArray(RemoveSpaceAddUnderScore.Named_Users)
              ? RemoveSpaceAddUnderScore.Named_Users
              : [RemoveSpaceAddUnderScore.Named_Users];

            const AppUserDataList = UserList.map((response) => ({
              UserName: response.UserName,
              EmailAddress: response.Email,
              MobileNumber: response.Contact_Number,
              CompanyInformationId: 1,
              CreatedBy: Credentials.UserId,
            }));
            // console.log("AppUserDataList",AppUserDataList);
            UserformData["AppUserList"] = AppUserDataList;
          }

          // Perform API request
          //console.log("UserformData",JSON.stringify(UserformData));

          if (UserrequestMethod.toUpperCase() === "POST") {
            const UserAPIResponse = await fetch(UserrequestURL, {
              method: "POST",
              headers: UserrequestHeaders,
              body: JSON.stringify(UserformData),
            });

            const UserresponseData = await UserAPIResponse.json();
          } else {
            NotificationManager.error("Unsupported request method");
            return;
          }
          //if(UserresponseData.)

          onHide();
          //resetForm();
        } else if (responseData.statusCode === 0) {
          NotificationManager.error(APIresultMessage, "LicenseValidator");
          onHide();
        } else if (responseData.statusCode === -1) {
          NotificationManager.warning(APIresultMessage, "LicenseValidator");
        } else {
          // console.error("API Error:", responseData);
          NotificationManager.error(APIresultMessage, "LicenseValidator");
        }
      } else {
        //console.error("Unsupported request method:", requestMethod);
        return;
      }
    } catch (error) {
      // console.error("API Request Failed:", error);
      NotificationManager.error("An error occurred", "LicenseValidator");
    }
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

  // Generate initial values dynamically
  const generateInitialValues = (dynamicRowList) => {
    // console.log("dynamicSubFormList",dynamicRowList)
    return {
      rows: [
        dynamicRowList.reduce((acc, row) => {
          acc[row.FiledName] = "";
          return acc;
        }, {}),
      ],
    };
  };

  useEffect(() => {
  const newTitle = `${Headeractivity ? Headeractivity : AddBtnObjValue?.Title}${selectedTicketId ? ` - ${selectedTicketId}` : ""}`;
  setTitle(newTitle);
}, [Headeractivity, AddBtnObjValue?.Title, selectedTicketId]);  


function normalizeValues(initialValues) {
  const normalized = { ...initialValues };

  Object.keys(normalized).forEach((fieldName) => {
    let value = normalized[fieldName];

    if (Array.isArray(value)) {
      // ✅ If it's an array, keep it as-is
      normalized[fieldName] = value;
    } else if (typeof value === "object" && value !== null) {
      const parentKey = fieldName;

      // 🔍 Case-insensitive match for the correct property
      const matchKey = Object.keys(value).find(
        (key) => key.toLowerCase() === parentKey.toLowerCase()
      );

      if (
        matchKey &&
        (typeof value[matchKey] === "string" ||
          typeof value[matchKey] === "number" ||
          typeof value[matchKey] === "boolean")
      ) {
        value = value[matchKey];
      } else {
        const primitiveKeys = Object.keys(value).filter(
          (key) =>
            typeof value[key] === "string" ||
            typeof value[key] === "number" ||
            typeof value[key] === "boolean"
        );

        value =
          primitiveKeys.length > 0
            ? value[primitiveKeys[primitiveKeys.length - 1]]
            : "";
      }

      normalized[fieldName] = value;
    }
  });

  return normalized;
}







  return (
    <div className="container">
      <LoadingSpinnerFunc show={loadingSpinnerShow} />
      <Modal.Header
        style={{
          marginTop: "10px",
          border: "1px solid #ccc", // Outline border
          borderRadius: "8px", // Rounded corners
          padding: "10px", // Space inside the border
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
          backgroundColor: "rgb(188 229 229)", // Background color as a string
          color: "#666666",
          margin: "30px 16px 0 16px",
        }}
      >
        <Modal.Title
          id="contained-modal-title-vcenter"
          style={{
            color: "#666666",
            fontWeight: "normal",
            fontSize: "15px",
            fontStyle: "normal",
          }}
        >
          {title}
            {/* {`${Headeractivity ? Headeractivity : AddBtnObjValue?.Title}${(selectedTicketId ? ` - ${selectedTicketId}` : "")}`} */}
        </Modal.Title>
      </Modal.Header>

      <div 
        style={{  
          // overflowY: "auto", 
          ...(AddBtnObjValue?.Display ? { display: "flex" } : {}), // Conditional flex
          border: "1px solid #ccc", // Outline border
          borderRadius: "8px", // Rounded corners
          padding: "16px", // Space inside the border
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
          backgroundColor: "#rgb(188 229 229)", // Background color
          margin: "30px 16px 0 16px",
        }}
      >
        {/* AddBtnObjValue?.Display */}
        
        <Formik
          enableReinitialize={true}

         initialValues={productCode == "TMS" ? initialValues : normalizeValues(initialValues)}

          // validationSchema={validationSchema} // Add the validationSchema here
          validateOnMount={true}
          validationSchema={
            CollectionName === "CPP data entry with suggestion"
              ? AddBtnObjValue?.FormControls?.some((control) => control.FormControlName === "FileUpload")
                ? (values) => createValidationSchema(AddBtnObjValue, values)
                : Yup.object()
              : (values) => createValidationSchema(AddBtnObjValue, values)
          }
          validateOnChange={true} // Re-validate on change
          validateOnBlur={true} // Re-validate on blur
          //validationSchema={DynamictablevalidationSchema?validationSchema.concat(DynamictablevalidationSchema) : validationSchema} // Add the validationSchema here
          validate={(values) => {
            const isCPPWithFileUpload = CollectionName === "CPP data entry with suggestion" &&
              AddBtnObjValue?.FormControls?.some((control) => control.FormControlName === "FileUpload");

            // Run validation if:
            // 1. Not CPP type
            // OR
            // 2. CPP type and has FileUpload
            if (CollectionName !== "CPP data entry with suggestion" || isCPPWithFileUpload ) {
              const schema = createValidationSchema(AddBtnObjValue, values);
              try {
                schema.validateSync(values, { abortEarly: false });
                return {};
              } catch (err) {
                const errors = {};
                if (err.inner) {
                  err.inner.forEach((error) => {
                    if (!error.path) return;
                    lodashSet(errors, error.path, error.message);
                  });
                }
                return errors;
              }
            }

            // ✅ Skip validation (e.g. for pure review-only forms)
            return {};
          }}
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
              if (values?.[AddBtnObjValue.AutomaticFieldsKey]) {
                const s = automaticStatus(values)
                setFieldValue("Status", s);
              }
            }, [values?.[AddBtnObjValue.AutomaticFieldsKey], setFieldValue]);

            return (
              <FormikForm style={{ width: "100%", display: "flex" }}>
                <Col sm={AddBtnObjValue?.Display ? 7 : 12} >
                  {AddBtnObjValue?.FormControls?.map((control, index) => {
                   
                    const { FormControlName, Properties, ObjectId } = control;
                    const fieldName = Properties.Description.replace(
                      /\s+/g,
                      "_"
                    );

                    if (FormControlName === "Label") {
                      const { Description } = Properties;
                      const fieldName = Description?.replace(/\s+/g, "_");
                      return (
                        <LabelText
                          fieldName={fieldName}
                          description={Properties.Description}
                          requiredsymbol={""}
                          CSSStyles={Properties}
                          cssStyles={Properties?.CSSStyles}
                        />
                      );
                    }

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
                          // placeholder={Properties.placeholder}
                          requiredsymbol={
                            (Properties?.Validations &&
                              Properties?.Validations["Required"]) == true
                              ? "required"
                              : ""
                          }
                          isReadOnly={Properties.IsReadOnly}
                          maxlength={Properties?.Validations?.Maxlength}
                        />
                      );
                    }

                    if (FormControlName === "Attachment") {
                      // const {Description} = Properties;
                      const fieldName = Properties.Description;
                      return (
                        <Attachments
                          fieldName={fieldName}
                          description={Properties.Description}
                          value={values[fieldName]}
                          setFieldValue={setFieldValue}
                          setFieldError={setFieldError}
                          handleBlur={handleBlur}
                          handleChange={handleChange}
                          addAttachment={addAttachment}
                          viewAttachment={viewAttachment}
                          token={Credentials?.token}
                          touched={touched}
                          errors={errors}
                          requiredsymbol={
                            (Properties?.Validations &&
                              Properties?.Validations["Required"]) == true
                              ? "required"
                              : ""
                          }
                          isReadOnly={Properties?.IsReadOnly}
                          validations={Properties?.Validations}   // 👈 pass validations
                        />
                      )
                    }

                    if (FormControlName === "TextArea") {
                      console.log("textArea 1")
                      return (<TextArea
                        fieldName={fieldName}
                        description={Properties.Description}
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
                        maxlength={Properties?.Validations?.Maxlength}
                      />)

                    }

                    if (FormControlName === "TMSSubFormFields") {
                      const { Description, SubFields, Tabs } = Properties;

                      // if(SubFields[0].FormControlName === "Comments"){
                      return (
                        <SubFormFields
                          key={fieldName}
                          SubFields={SubFields}
                          Tabs={Tabs}
                          fieldName={fieldName}
                          description={Description}
                          isReadOnly={Properties?.IsReadOnly}
                          token={Credentials?.token}
                          RoleId={Credentials?.RoleId}
                          TicketId={rowData?.TicketId}
                          CreatedBy={Credentials}
                          username={username}
                          CompanyInformationId={Credentials?.CompanyInformationId}
                        />
                      )
                      // }
                    }


                    if (FormControlName === "SubFormFields") {
                      const { Description, CSSStyles } = Properties;
                      //console.log("SubFormFields Properties",Properties)
                      const fieldName = Description?.replace(/\s+/g, "_");
                      const requiredsymbol =
                        (Properties?.Validations &&
                          Properties?.Validations["Required"]) == true
                          ? "required"
                          : "";
                      const Label = Properties?.Description;
                      // const subFields = Properties?.SubFields
                      //console.log("SubFormFieldsErrors",JSON.stringify(errors))
                      return (
                        <TextWithImageUpload
                          TextImageGroup={Properties.SubFields}
                          SubFormGroup={Properties.SubFields}
                          values={values}
                          setFieldTouched={setFieldTouched}
                          setErrors={setErrors}
                          Label={Label}
                          maxlength={Properties?.Validations?.Maxlength}
                          subFieldsProperties={Properties.SubFields.Properties}
                          key={fieldName}
                          fieldName={fieldName}
                          description={Properties.Description}
                          value={values[fieldName]}
                          setFieldValue={setFieldValue}
                          // setFieldError={setFieldError}
                          handleChange={handleChange}
                          handleBlur={handleBlur}
                          touched={touched}
                          errors={errors}
                          requiredsymbol={requiredsymbol}
                          // requiredsymbol={
                          //   (Properties?.Validations &&
                          //     Properties?.Validations["Required"]) == true
                          //     ? "required"
                          //     : ""
                          // }
                          isReadOnly={Properties.IsReadOnly}
                          properties={Properties}
                          columnList={Properties?.ColumnList}
                          dynamicRowList={Properties?.RowList}
                          rowCount={Properties?.Validations}
                          rowData={rowData}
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
                          token={Credentials?.token}
                          RoleId={Credentials?.RoleId}
                          CompanyInformationId={
                            Credentials?.CompanyInformationId
                          }
                          scrollContainerRef={scrollContainerRef}
                        // validationSchema={(generateValidationSchema(Properties?.RowList))}
                        // initialValues={(generateInitialValues(Properties?.SubFields))}
                        // setDynamictablevalidationSchema={setDynamictablevalidationSchema}
                        />
                      );
                    }

                    if (FormControlName === "FileUpload") {
                      const fieldName = Properties?.Description?.replace(
                        /\s+/g,
                        "_"
                      );
                      return (
                        <FileUpload
                          key={fieldName}
                          fieldName={fieldName}
                          description={Properties.Description}
                          value={values[fieldName]}
                          setFieldValue={setFieldValue}
                          setFieldError={setFieldError}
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
                        />
                      );
                    }
                    if (FormControlName === "Form section") {
                      const { Description, CSSStyles } = Properties;
                      const replaceFullstop = Description?.replace(/\./g, "#");
                      const fieldName = replaceFullstop?.replace(/\s+/g, "_");
                      return (
                        <>
                          <h5>{Description}</h5>
                          <DynamicRows
                            fieldName={fieldName} // a unique key for this section
                            SubFormGroup={Properties.SubFormGroup}
                            setFieldValue={setFieldValue} // ← from Formik render props
                            sectionValues={values.Part_1 || {}}
                            rowData={rowData}
                            values={values}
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
                            token={Credentials?.token}
                            RoleId={Credentials?.RoleId}
                            CompanyInformationId={
                              Credentials?.CompanyInformationId
                            }
                            scrollContainerRef={scrollContainerRef}
                            errors={errors}
                            setErrors={setErrors}
                            handleBlur={handleBlur}
                            hasImageSection={
                              control?.Properties?.SubFormGroup[0]?.Properties
                                .HasImageSection
                            }
                            imageSection={
                              control?.Properties?.SubFormGroup[0]?.Properties
                                .ImageSection
                            }
                          // validatioForFormsection={(generateValidationSchemaForFormSection(control?.Properties?.SubFormGroup))}
                          />
                        </>
                      );
                    }

                    if (FormControlName === "Dropdown") {
                      const {
                        Description,
                        Data,
                        IsParentControl,
                        IsChildControl,
                        DefaultInvisible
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
                          DefaultInvisible={DefaultInvisible&&DefaultInvisible}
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
                          rowData={rowData}
                          TemHandleChange={true} //ObjectId=="67527cf60fd7732bbf34cf49" ? true : false}
                          onChildListUpdate={handleChildddlOptionListRemove}
                        />
                      );
                    }

                    if (FormControlName === "Multi Select Dropdown") {
                      const {
                        Description,
                        Data,
                        "API Action": apiAction,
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
                        <MultiSelectDropdown
                          fieldName={fieldName}
                          description={Properties.Description}
                          DataOptions={DataOptions}
                          SingleDataOptions={productModules}
                          token={Token}
                          IsChildControl={IsChildControl}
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
                          setErrors={setErrors}
                          setFieldTouched={setFieldTouched} // Pass setFieldTouched
                          rowData={rowData}
                          TemHandleChange={true} //ObjectId=="67527cf60fd7732bbf34cf49" ? true : false}
                          apiAction={apiAction} // Pass the API action here
                          //    onVersionListUpdate={(versions) => {
                          //   const uniqueVersions = [...new Set(versions)]; // Remove duplicates
                          //   const versionOptions = uniqueVersions.map((ver) => ({
                          //     value: ver,
                          //     label: ver
                          //   }));
                          //   setModuleVersions(versionOptions);
                          // }}
                          // onVersionListUpdate= {({ versionList }) => handleVersionListUpdate(versionList)}
                          onVersionListUpdate={handleVersionListUpdate}
                          ChildddlOptionListRemove={
                            handleChildddlOptionListRemove
                          }
                        />
                      );
                    }

                   
                     if (FormControlName === "Date/time") {
                       const parsedValue =
    values[fieldName] === "" || values[fieldName] === "-" ? null : values[fieldName];
                      return (
                        <DateTime
                          fieldName={fieldName}
                          description={Properties.Description}
                          properties={Properties}
                          // values={values}
                          values={{ ...values, [fieldName]: parsedValue }} // ✅ pass formatted value
                          setFieldValue={setFieldValue}
                          rowData={rowData}
                          handleChange={handleChange}
                          handleBlur={handleBlur}
                          touched={touched}
                          errors={errors}
                          isReadOnly={Properties.IsReadOnly}
 
                          // handleDatetimeAction={handleDatetimeAction}
                        />
                      );
                    }
                    if (FormControlName === "TimePicker") {
                      return (
                        <TimePickerComponent
                          fieldName={fieldName}
                          description={Properties.Description}
                          properties={Properties}
                          values={values}
                          setFieldValue={setFieldValue}
                          rowData={rowData}
                          handleChange={handleChange}
                          handleBlur={handleBlur}
                          touched={touched}
                          errors={errors}
                          isReadOnly={Properties.IsReadOnly}
                        />
                      );
                    }
                    if (FormControlName === "Dynamic Table") {
                      // console.log("Properties?.RowList....",initialValues,"rowData",rowData)
                      return (
                        <DynamicRowDesignTable
                          key={fieldName}
                          fieldName={fieldName}
                          properties={Properties}
                          description={Properties?.Description}
                          columnList={Properties?.ColumnList}
                          dynamicRowList={Properties?.RowList}
                          rowCount={Properties?.Validations}
                          handleBlur={handleBlur}
                          touched={touched}
                          errors={errors}
                          setFieldValue={setFieldValue}
                          setErrors={setErrors}
                          setFieldTouched={setFieldTouched} // Pass setFieldTouched
                          rowData={rowData}
                          // validationSchema={(generateValidationSchema(Properties?.RowList))}
                          initialValues={generateInitialValues(
                            Properties?.RowList
                          )}
                          setDynamictablevalidationSchema={
                            setDynamictablevalidationSchema
                          }
                          isReadOnly={Properties?.IsReadOnly}
                          token={Token}
                          RoleId={Credentials?.RoleId}
                          CompanyInformationId={
                            Credentials?.CompanyInformationId
                          }
                        // values={Properties?.RowList.reduce((acc, row) => {
                        //   acc[row.FiledName] = "";
                        //   return acc;
                        // }, {})}
                        />
                      );
                    }
                    if (FormControlName === "Date") {
                      const { Description } = Properties;
                      const fieldName = Description?.replace(/\s+/g, "");

                      return (
                        <DateRangePicker
                          fieldName={fieldName}
                          description={Properties?.Description}
                          properties={Properties}
                          values={values}
                          setFieldValue={setFieldValue}
                          rowData={rowData}
                          handleChange={handleChange}
                          handleBlur={handleBlur}
                          touched={touched}
                          errors={errors}
                          isReadOnly={Properties?.IsReadOnly}
                          requiredsymbol={
                            (Properties?.Validations &&
                              Properties?.Validations["Required"]) == true
                              ? "required"
                              : ""
                          }
                        />
                      );
                    }
                    if (FormControlName === "Button") {
                      // Only render FormButton for the first button occurrence
                      if (
                        AddBtnObjValue?.FormControls?.findIndex(
                          (c) => c.FormControlName === "Button"
                        ) === index
                      ) {
                        return (
                          <FormButton
                            flexEnd={AddBtnObjValue?.Display} //tms
                            buttons={AddBtnObjValue?.FormControls?.filter(
                              (control) => control.FormControlName === "Button"
                            )}
                            resetForm={onHide}
                            handleSubmitClick={(btnName) =>
                              setClickedButton(btnName)
                            } // ✅ Set clicked button name
                            closeModal={() => { }}
                            handleSubmit={() => { }}
                          />
                        );
                      }
                    }
                    return null;
                  })}
                </Col>

                {/* Right Side UI rendering in TMS  */}
                <Col sm={AddBtnObjValue?.Display ? 5 : 0}
                  style={{
                    display: AddBtnObjValue?.Display ? "block" : "none",
                  }}>

                  {/* Status dropdown on the right side, above the card in TMS  */}
                  {AddBtnObjValue?.FormControls0?.map((control, index) => {
                    const { FormControlName, Properties, ObjectId } = control;
                    const fieldName = Properties?.Description.replace(/\s+/g, "_");

                    if (FormControlName === "Dropdown") {
                      const { Description, Data, IsParentControl, IsChildControl } = Properties;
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
                          template={template}
                          VersionDataOptions={moduleVersions}
                          setFieldTouched={setFieldTouched}
                          collectionName={
                            control.Properties["Internal Collection List"]
                              ?.CollectionName
                          }
                          InternalCollectionList={control.Properties["Internal Collection List"]}
                          filterOption={
                            control?.Properties["Filter Collection List"]
                          }
                          isFilterData={control?.Properties["Filter Collection"]}
                          isPopulateFileds={control?.Properties["IsPopulateFileds"]}
                          callbackfun={(val) => CallBackForRebindData(val)}
                          callbackdropdownfun={
                            IsParentControl
                              ? ({ modules }) => handleProductModulesUpdate(modules)
                              : undefined
                          }
                          IsChildControl={IsChildControl}
                          IsParentControl={IsParentControl}
                          Rebinddata={Rebinddata}
                          token={Credentials?.token}
                          RoleId={Credentials?.RoleId}
                          CompanyInformationId={Credentials?.CompanyInformationId}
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
                          rowData={rowData}
                          TemHandleChange={true} //ObjectId=="67527cf60fd7732bbf34cf49" ? true : false}
                          onChildListUpdate={handleChildddlOptionListRemove}
                        />
                      );
                    }

                    return null;
                  })}

                  {/* User Information section in a right-side card in the TMS  */}
                  <Card style={{ border: '1px solid #d1f3f3', borderRadius: '8px' }}>
                    <Card.Header style={{ fontWeight: 'bold', backgroundColor: '#d1f3f3' }}>
                      {AddBtnObjValue?.FormControls1 ? AddBtnObjValue?.FormControls1[0].Description : "User Info"}
                    </Card.Header>
                    <Card.Body>
                      {AddBtnObjValue?.FormControls1?.map((control, index) => {
                        const { FormControlName, Properties, ObjectId } = control;
                        const fieldName = Properties?.Description.replace(/\s+/g, "_");

                        if (FormControlName === "TextBox") {
                          const {AutoComplete} = Properties
                          return (
                            <TextBox
                              key={fieldName}
                              fieldName={fieldName}
                              rowData={AutoComplete && rowData} // TMS CreatedBy.UserName field autoupdate
                              AutoComplete = {AutoComplete} // TMS autoupdate field
                              description={Properties.Description}
                              value={values[fieldName]}
                              handleChange={handleChange}
                              handleBlur={handleBlur}
                              touched={touched}
                              errors={errors}
                              // placeholder={Properties.placeholder}
                              requiredsymbol={
                                (Properties?.Validations &&
                                  Properties?.Validations["Required"]) == true
                                  ? "required"
                                  : ""
                              }
                              isReadOnly={Properties.IsReadOnly}
                              maxlength={Properties?.Validations?.Maxlength}
                            />
                          );
                        }

                        if (FormControlName === "Dropdown") {
                          const { Description, Data, IsParentControl, IsChildControl } = Properties;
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
                              template={template}
                              VersionDataOptions={moduleVersions}
                              setFieldTouched={setFieldTouched}
                              collectionName={
                                control.Properties["Internal Collection List"]
                                  ?.CollectionName
                              }
                              InternalCollectionList={control.Properties["Internal Collection List"]}
                              filterOption={
                                control?.Properties["Filter Collection List"]
                              }
                              isFilterData={control?.Properties["Filter Collection"]}
                              isPopulateFileds={control?.Properties["IsPopulateFileds"]}
                              callbackfun={(val) => CallBackForRebindData(val)}
                              callbackdropdownfun={
                                IsParentControl
                                  ? ({ modules }) => handleProductModulesUpdate(modules)
                                  : undefined
                              }
                              IsChildControl={IsChildControl}
                              IsParentControl={IsParentControl}
                              Rebinddata={Rebinddata}
                              token={Credentials?.token}
                              RoleId={Credentials?.RoleId}
                              CompanyInformationId={Credentials?.CompanyInformationId}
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
                              rowData={rowData}
                              TemHandleChange={true} //ObjectId=="67527cf60fd7732bbf34cf49" ? true : false}
                              onChildListUpdate={handleChildddlOptionListRemove}
                            />
                          );
                        }

                        if (FormControlName === "Multi Select Dropdown") {
                          const {
                            Description,
                            Data,
                            "API Action": apiAction,
                            IsChildControl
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
                            <MultiSelectDropdown
                              fieldName={fieldName}
                              description={Properties.Description}
                              DataOptions={DataOptions}
                              SingleDataOptions={productModules}
                              token={Token}
                              IsChildControl={IsChildControl}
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
                              setErrors={setErrors}
                              setFieldTouched={setFieldTouched}// Pass setFieldTouched
                              rowData={rowData}
                              TemHandleChange={true} //ObjectId=="67527cf60fd7732bbf34cf49" ? true : false}
                              apiAction={apiAction} // Pass the API action here
                              //    onVersionListUpdate={(versions) => {
                              //   const uniqueVersions = [...new Set(versions)]; // Remove duplicates
                              //   const versionOptions = uniqueVersions.map((ver) => ({
                              //     value: ver,
                              //     label: ver
                              //   }));
                              //   setModuleVersions(versionOptions);
                              // }}
                              // onVersionListUpdate= {({ versionList }) => handleVersionListUpdate(versionList)} 
                              onVersionListUpdate={handleVersionListUpdate}
                              ChildddlOptionListRemove={handleChildddlOptionListRemove}

                            />
                          );
                        }

                        if (FormControlName === "Button") {
                          // Only render FormButton for the first button occurrence
                          if (
                            AddBtnObjValue?.FormControls1?.findIndex(
                              (c) => c.FormControlName === "Button"
                            ) === index
                          ) {
                            return (
                              <FormButton
                                buttons={AddBtnObjValue?.FormControls1?.filter(
                                  (control) => control.FormControlName === "Button"
                                )}
                                resetForm={onHide}
                                handleSubmitClick={(btnName) =>
                                  setClickedButton(btnName)
                                } // ✅ Set clicked button name
                                closeModal={() => { }}
                                handleSubmit={() => { }}
                              />
                            );
                          }
                        }
                        return null;
                      })}

                    </Card.Body>
                  </Card>
                </Col>



                {/* ESignatureModal */}
                {/* {eSigModalShow && ( */}
                <ESignatureModal
                  show={eSigModalShow}
                  parentcallback={handleCallback}
                  onHide={eSigModalClose}
                  activity={activity}
                  username={username}
                  token={Token}
                />
                {/* )} */}
                {notificationData && (
                  <EmailNotification
                    statusEmailObject={notificationData.statusEmailObject}
                    updatedPayload={notificationData.updatedPayload}
                    credentials={Credentials}
                    collectionName={notificationData.collectionName}
                    itslicense={notificationData.itslicense}
                    ObjectId={notificationData.ObjectId}
                    resultMessage={notificationData.resultMessage}
                    onHide={onHide()}
                    TicketId={generateTicketID}
                  />
                )}
                <NotificationContainer />
                {/* </Row> */}

              </FormikForm>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default AllOperationForm;
