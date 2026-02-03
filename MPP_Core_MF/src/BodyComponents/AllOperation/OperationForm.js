/*Author: Veena
Date: 3-04-25,4-04-25
Description:
- For License view screen - if remote app true is there that time only license view should bind
Ticket: MPPL- 147
Author: Arun
Date: 10-04-2025
Description:
- Color coding for status column
Ticket: MPPL- 177
*/

/*Author: Mubarak R.
Date: 30/07/2025
Description:
- TMS Related functionality 
Ticket: MPPL- 248
*/
import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import Select from "react-select";
import { Form, Col, Row, Button, ButtonToolbar, Modal } from "react-bootstrap";
import { Formik, Form as FormikForm } from "formik";
import { Menu, MenuItem } from "@mui/material";
import { connect } from "react-redux";
import DataTable from "react-data-table-component";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import get from 'lodash.get';
import LoadingSpinner from "../../LoadingSpinner/LoadingSpinner";
import { blue, red, grey } from "@mui/material/colors";
import { faEllipsisV } from "@fortawesome/free-solid-svg-icons/faEllipsisV";
import IconButton from "@mui/material/IconButton";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { styled } from "@mui/material/styles";
import Tooltip, { tooltipClasses } from "@mui/material/Tooltip";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import HideSourceIcon from "@mui/icons-material/HideSource";
import "jquery/dist/jquery.min.js";
import "datatables.net-dt/js/dataTables.dataTables";
import { Preview } from "@mui/icons-material";
import { object } from "yup";
import { AddCredentials } from "../../redux/TemplateSlice";
import { DeleteConfirmationBox } from "../../ConfirmationBox/DeleteConfirmationBox";
import { GeneralConfirmationBox } from "../../ConfirmationBox/GeneralConfirmationBox";
import AllOperationForm from "./AllOperationForm";
import ReviewsIcon from "@mui/icons-material/Reviews";
import MobileFriendlyIcon from "@mui/icons-material/MobileFriendly";
import SingleSelectDropdown from "../FormControl/SingleSelectDropdown";
import DateTime from "../FormControl/DateTime";
import TextBox from "../FormControl/TextBox";
import DateRangePicker from "../FormControl/DateRangePicker";
import ReportLoader from "../FormControl/ReportLoader";
import FileUpload from "../FormControl/FileUpload";
import DataTableComponent from "../FormControl/DataTableComponent";
import ESignatureModal from "../../General/ESignatureModal";
import DynamicRowDesignTable from "../FormControl/DynamicRowDesignTable";
import FormButton from "../FormControl/FormButton";
import { message } from "antd";
import EmailNotification from "../FormControl/EmailNotification";
import TextWithImageUpload from "../FormControl/TextWithImageUpload";
import DownloadPDF from "../FormControl/DownloadPDF";
import Filter from "../FormControl/Filter";
import * as Yup from "yup"; // Import Yup
import createValidationSchema from "./validationSchema"; // Import validationSchema from the file
import LoadingSpinnerFunc from "../../LoadingSpinner/LoadingSpinnerFunc";
import LabelText from "../FormControl/LabelText";
import TimePickerComponent from "../FormControl/TimePickerComponent";
import { fi } from "react-date-range/dist/locale";
import DynamicRows from "../FormControl/DynamicRows";
import {
  faPlus,
  faDownload,
  faSyncAlt,
  faSlidersH,
} from "@fortawesome/free-solid-svg-icons";

const ticonMap = {
  plus: faPlus,
  download: faDownload,
  "sync-alt": faSyncAlt,
  "sliders-h": faSlidersH,
};
import "./OperationForm.css"

import {
  FaTicketAlt, FaPlusSquare, FaPauseCircle, FaCheckSquare,FaHourglassHalf,
  FaBan, FaRedoAlt, FaDownload, FaSyncAlt, FaFilter,FaUser
} from "react-icons/fa";


const BootstrapTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
}));

const OperationForm = (props) => { 
  const callbackRef = useRef(null); // Shared reference for the callback function
  const pdfRef = useRef();
  const [deps, setDeps] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("");
  const [collectionModuleId, setCollectionModuleId] = useState(0);
  const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(false);
  const [addQMSFormShow, setAddQMSForm] = useState(false);
  const [reviewPage, setReviewPage] = useState(false);
  const [eSigModalShow, setESigModalShow] = useState(false);
  const [showModalPdf, setShowModalPdf] = useState(false);
  //const [username] = useState(props.username); // Assuming props contain user info like username
  const [formName, setFormName] = useState("");
  const [statusValues, setStatusValues] = useState("");
  const { formType } = useParams(); // Dynamic route parameter
  const location = useLocation(); // To get query parameters
  const queryParams = new URLSearchParams(location.search);
  const templateMasterControls = location.state?.templateMasterControls;
  // console.log("templateMasterControls",templateMasterControls)
  const tempXproductDetail = location.state?.tempXproductDetail;

  const [tableObj, setTableObj] = useState([]);
  const [addBtnObj, setAddBtnObj] = useState([]);
  const [addBtnArray, setAddBtnArray] = useState([]);
  const [validateLicenceBtnObj, setValidateLicenceBtnObj] = useState([]);
  const [validateSchemaObj, setValidateSchemaObj] = useState([]);
  const [formControlData, setFormControlData] = useState([]);
  const [DefaultAPIAction, setDefaultAPIAction] = useState([]);
  const [defaultAPIResponseData, setdefaultAPIResponseData] = useState(null);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [eActivityObject, setEActivityObject] = useState({});
  const [showReportLoader, setShowReportLoader] = useState(false);
  const [reportLoaderData, setReportLoaderData] = useState(null);
  const [dropdownData, setDropdownData] = useState({});
  const [formValues, setFormValues] = useState({});
  const [fileformValues, setFileFormValues] = useState({});
  const TableObjectId = "673ec6f4587689a925e42667";
  const AddBtnObjectId = "673f0051587689a925e42676";
  const [username, setUserName] = useState("");
  const [activity, setActivity] = useState("");
  const [showGeneralConfirmationModal, setGeneralConfirmationModal] =
    useState(false);
  const [showDeleteConfirmationModal, setshowDeleteConfirmationModal] =
    useState(false);
  // const validationSchema = createValidationSchema(templateMasterControls);
  const [currentPage, setCurrentPage] = useState(1);
  const [DynamictablevalidationSchema, setDynamictablevalidationSchema] =
    useState(null);
  const [GeneralBoxDetails, setGeneralBoxDetails] = useState(null);
  const [notificationData, setNotificationData] = useState(null);
  const [SendNOtification, setSendNOtification] = useState(false);
  const [LicenseValidate, setLicenseValidate] = useState(true);
  const [FileValue, setFileValue] = useState(false);
  const [jsonDataObj, setJsonDataObj] = useState(null);
  const [LicenseCollection, setLicenseCollection] = useState(false);
  const [formTypeValue, setFormTypeValue] = useState(formType);
  const [rowsPerPage, setRowsPerPage] = useState(10); // Default rows per page
  const Token = props.Credentials?.token;
  const token = props.Credentials?.token;
  const [resonseJson,setResponeJson]=useState();
  // tms 
  //  const [visible, setVisible] = useState(templateMasterControls[0]?.TMSC);
  const [visible, setVisible] = useState(true);
  const [addAttachment,setAddAttachment] = useState(null);
  const [viewAttachment, setViewAttachment] = useState([]);
  const [triggerDownload, setTriggerDownload] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const [selectedTicketId, setSelectedTicketId] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState(null); // optional for positioning
  const [filterBtnObj, setFilterBtnObj] = useState([]);
  // const [selectedTicket, setSelectedTicket] = useState(null);
  // const [showForm, setShowForm] = useState(false);

  const openFilter = (e) => setFilterAnchor(e.currentTarget);
  const closeFilter = () => setFilterAnchor(null);

  const applyFilters = () => {
    closeFilter();
    // Add filter logic here and update filteredData
  };
  //TMS ticket view
  const handleViewTicket = (ticket) => {
    setAddAttachment(false);
    setViewAttachment(ticket._id);
    setAddBtnObj(templateMasterControls[2]) //2nd object View Ticket
    console.log("TMSTicket View 2", ticket)
    // setSelectedTicket(ticket);
    // setShowForm(true);
    setAddQMSForm(true)
    setSelectedRowData(ticket);
    setEActivityObject(templateMasterControls[2]?.Title)
  };

  useEffect(() => {
  if (triggerDownload && pdfRef.current) {
    pdfRef.current.download();
    setTriggerDownload(false); // Reset after triggering
  }
}, [triggerDownload,visible]);


  const remoteLicenseView = process.env.REACT_REMOTE_APP;
  ////console.log("props.Credentials?", Token);
const iconMap = {
  FaTicketAlt:FaTicketAlt,
  FaPlusSquare:FaPlusSquare,
  FaUser:FaUser,
  FaHourglassHalf:FaHourglassHalf,
  FaPauseCircle:FaPauseCircle,
  FaCheckSquare:FaCheckSquare,
  FaBan:FaBan,
  FaRedoAlt:FaRedoAlt,
};
  useEffect(() => {
    if (formType) {
      setFormName(formType); // You can use formType to fetch or display relevant content
    }
    if(formTypeValue !== formType){
      setFormTypeValue(formType);
      setAddQMSForm(false);
    }
  }, [formType]);

  const TexthandleChange1 = (e) => {
    const searchValue = e.target.value.toLowerCase();
    setSearch(e.target.value);

    if (searchValue === "") {
      setFilteredData(deps);
    } else {
      const result = deps.filter((template) => {
        // Get all values of the current object in an array
        const values = Object.values(template);

        // Select the second value (index 1) from the array of values
        const secondColumnValue = values[1];

        // Check if the second column value is a string and then apply toLowerCase
        if (typeof secondColumnValue === "string") {
          return secondColumnValue.toLowerCase().includes(searchValue);
        }

        // Return false if it's not a string to avoid applying toLowerCase
        return false;
      });

      setFilteredData(result);
    }
  };
  
 useEffect(() => {
  if (!selectedStatus) {
    setFilteredData(deps); // Reset to all if none selected
    return;
  }

  const ButtonfilteredData = deps.filter((row) => {
    const statusValue = typeof row.Status === "object"
      ? (row.Status?.Status || row.Status?.value || row.Status?.label)
      : row.Status;

    return statusValue === selectedStatus;
  });

  setFilteredData(ButtonfilteredData);
}, [selectedStatus, deps]); // ✅ Run only when selectedStatus or deps changes

useEffect(() => {
  const lowerSearch = search.toLowerCase();

  const filtered = deps.filter((row) => {
    const statusValue = typeof row.Status === "object"
      ? (row.Status?.Status || row.Status?.value || row.Status?.label)
      : row.Status;

    const matchStatus = selectedStatus ? statusValue === selectedStatus : true;

    const matchSearch = Object.values(row).some((value) => {
      if (typeof value === "string") {
        return value.toLowerCase().includes(lowerSearch);
      } else if (typeof value === "object" && value !== null) {
        return Object.values(value).some(
          (nestedVal) =>
            typeof nestedVal === "string" &&
            nestedVal.toLowerCase().includes(lowerSearch)
        );
      }
      return false;
    });

    return matchStatus && matchSearch;
  });

  setFilteredData(filtered);
}, [search, selectedStatus, deps]);


const handleInputChange = (e) => {
  const searchValue = e.target.value.toLowerCase();
  setSearch(e.target.value);

  if (searchValue === "") {
    setFilteredData(deps);
    return;
  }
  const result = deps.filter((template) => {
    return Object.values(template).some((value) => {
      if (typeof value === "string") {
        return value.toLowerCase().includes(searchValue);
      } else if (typeof value === "object" && value !== null) {
        // Search inside nested object values
        return Object.values(value).some((nestedVal) =>
          typeof nestedVal === "string" &&
          nestedVal.toLowerCase().includes(searchValue)
        );
      }
      return false;
    });
  });

  setFilteredData(result);
};

  // Function to handle search button click
  const handleSearchClick = () => {
    // //console.log("Search Value:", search); // Debugging
    // //console.log("Deps Data:", deps); // Debugging

    if (search.trim() === "") {
      setFilteredData(deps);
      ////console.log("No search value provided. Resetting data."); // Debugging
      return;
    }

    const searchValue = search.toLowerCase();
    const result = deps.filter((template) => {
      return Object.values(template).some((value) => {
        if (typeof value === "string") {
          return value.toLowerCase().includes(searchValue);
        }
        return false;
      });
    });

    ////console.log("Filtered Result:", result); // Debugging
    setFilteredData(result);
  };

  useEffect(() => {
    try {
      
      // Step 1: Flatten FormControls safely from templateMasterControls
//console.log("templateMasterControlsJSON",templateMasterControls)
      //const formControlsResult = [templateMasterControls[0]];
      const formControlsResult = templateMasterControls && templateMasterControls.length > 0 ? [templateMasterControls[0]] : [];
      const formControls = formControlsResult?.flatMap((control) => {
        return control.FormControls ?? [];
      });
      setFormControlData(formControls);
      const DefaultApiAction = formControlsResult?.flatMap((control) => {
        return control["API Action"] ?? [];
      });
      setDefaultAPIAction(DefaultApiAction);

const submitButtonControl = formControls.find((control) =>control.FormControlName === "Button" &&control.Properties?.Description === "Submit");
if (submitButtonControl?.Properties?.Action?.Object?.ActivityObject) {
  setEActivityObject(submitButtonControl.Properties.Action.Object.ActivityObject);
}
      const Navigation = formControls[0]?.Properties?.Action?.Navigation?.NavigationToURL || formControls[1]?.Properties?.Action?.Object?.OnSubmitSuccess?.NavigationObject?.NavigationToURL;
      const addTitleObjects = templateMasterControls.map((design) => {
          if (design.NavigationURL === Navigation) {
            return design;
          }
          return null; // Or return {} if you want an empty object for non-matches
        }).filter((item) => item !== null); // Remove nulls from the result
        //console.log("addTitleObjects",formControls)
      // Perform operations on filtered objects
     addTitleObjects.forEach((obj) => {
      setAddBtnArray(templateMasterControls);
        setAddBtnObj(obj);
      //console.log("addTitleObjectsobj",obj)
      setValidateLicenceBtnObj(obj);
     });
 
      // Step 3: Find the specific TableObjectId if needed
      const result = formControls.find((formControl) => {
        return formControl.ObjectId === TableObjectId;
      });
      setTableObj(result);
      // Step 4: Find the specific Add button object by its ID
      const BtnControls = templateMasterControls?.flatMap((control) => {
        return control.FormControls ?? [];
      });

      const Btnresult = BtnControls.find((formControl) => {
        return formControl.ObjectId === AddBtnObjectId;
      });
      ////console.log("Btnresult", Btnresult);
      //setAddBtnObj(Btnresult);
      // Step 5: Set collection and fetch data if needed
      if (formControls.length > 0) {
        setCollection(formControls[0].CollectionName);
        setCollectionModuleId(formControls[0].ModuleId);
        fetchCollection(formControls[0].CollectionName);
        setLicenseCollection(true);
        setLoadingSpinnerShow(true)

      }
    } catch (error) {
      //console.error("Error while filtering table data:", error);
    }
  }, [templateMasterControls, TableObjectId]); // Add dependencies

  const removeDuplicates = (data, key) => {
    // Use a Set to track unique ids
    const seen = new Set();

    return data.map((item) => {
      if (item[key] && seen.has(item[key].id)) {
        // If the nested object with the same id exists, remove it
        delete item[key];
      } else {
        // Otherwise, add the id to the set
        seen.add(item[key]?.id);
      }

      // Recursively handle nested objects, if necessary
      if (item.ActivityTypes) {
        item.ActivityTypes = removeDuplicates(
          item.ActivityTypes,
          "ProductionArea"
        );
      }

      if (item.Equipments) {
        item.Equipments = removeDuplicates(item.Equipments, "ProductionArea");
      }

      return item;
    });
  };

  const fetchCollection = async (CollectionName) => {
    var Dummy = "Area Equipment Utilization Log";
    if (Token) {
      try {
        const response = await fetch(
          process.env.REACT_APP_WEB_API_URL +
            `MPPCore/GetDocument?CollectionName=${CollectionName}&RoleId=${props?.Credentials?.RoleId}&CompanyInformationId=${props?.Credentials?.CompanyInformationId}`,
          {
            method: "GET",
            headers: {
              Authorization: "Bearer " + Token,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.statusText}`);
        }
        // Ensure `result` is not null or undefined before hiding the spinner
        const data = await response.json();
               if (data) { 
                // setTimeout(() => {
                // }, 3000);
                
                setLoadingSpinnerShow(false);
                 }
        // Function to dynamically clean duplicate nested objects
        // const removeDuplicateProperties = (data) => {
        //   const cleanObject = (obj, parentKey = null) => {
        //     if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        //       Object.keys(obj).forEach((key) => {
        //         if (
        //           parentKey &&
        //           typeof obj[key] === "object" &&
        //           obj[key]?.id === obj[parentKey]?.id
        //         ) {
        //           delete obj[key]; // Remove duplicate nested object
        //         } else {
        //           cleanObject(obj[key], key); // Recurse into the nested object
        //         }
        //       });
        //     }
        //     return obj;
        //   };

        //   return data.map((item) => cleanObject(item));
        // };

        // const cleanedData = removeDuplicateProperties(data);
        // const cleanedData = removeDuplicateProductionArea(data);

        // console.log("setFilteredData", JSON.stringify(cleanedData));
        setFilteredData(data);
        setDeps(data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    }
  };

  const getNestedValue = (obj, path) => {
    return path?.split('.')?.reduce((acc, key) => acc?.[key], obj);
  };





const columns = tableObj?.Properties?.ColumnList.map((col) => {
  if (col.Column === "Actions" && col.ControlType === "Kebab") {

    return {
      name: col.Column,
      width: "100px",
      selector: (row) => row[col.Type],
      exportSelector: () => "--", // Actions not needed in export
      cell: (row) => {
        const actionItems = col.Type || [];
        return (
          <PopupState variant="popover" popupId="demo-popup-menu">
            {(popupState) => (
              <>
                <ButtonToolbar>
                  <BootstrapTooltip title="Menu">
                    <IconButton {...bindTrigger(popupState)}>
                      <FontAwesomeIcon
                        style={{ color: blue[900] }}
                        icon={faEllipsisV}
                        variant="contained"
                      />
                    </IconButton>
                  </BootstrapTooltip>
                </ButtonToolbar>
                <Menu {...bindMenu(popupState)}>
                  {actionItems.map((action, index) => (
                    <MenuItem key={index} onClick={popupState.close}>
                      <ButtonToolbar>
                        <BootstrapTooltip title={action.label}>
                          <IconButton
                            onClick={
                              (action.label === "Edit" || action.label === "Review" || action.label === "View")
                                ? () => handleEditClick(row, action)
                                : action.label === "Deactivate"
                                  ? () => handleDeleteClick(row, action)
                                  : action.label === "Generate License & Send"
                                    ? () => handlekebabClick(row, action.Action, tableObj?.CollectionName)
                                    : null
                            }
                          >
                            {action.label === "Edit" && <EditIcon sx={{ color: blue[500] }} />}
                            {action.label === "Deactivate" && <HideSourceIcon sx={{ color: blue[500] }} />}
                            {(action.label === "Review" && (row.Status === "Review Pending" || row.Status === "Review Rejected")) && (
                              <ReviewsIcon sx={{ color: blue[500] }} />
                            )}
                            {(action.label === "View" && row.Status === "No Activity Pending") && (
                              <Preview sx={{ color: blue[500] }} />
                            )}
                            {action.label === "Generate License & Send" && (
                              <MobileFriendlyIcon sx={{ color: blue[500] }} />
                            )}
                          </IconButton>
                        </BootstrapTooltip>
                      </ButtonToolbar>
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}
          </PopupState>
        );
      },
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    };
  }

  const columnWidth = col.Column === "S.No" ? "80px" : "180px";

  return {
    name: col.Column,
    sortable: true,
    width: columnWidth,

    selector: (row, index) => {
      if (col.Type === "AutoNumber") {
        const startIndex = (currentPage - 1) * rowsPerPage + 1;
        return startIndex + index;
      }
      return get(row, col.Type) ?? "--";
    },

    exportSelector: (row, index) => {
      if (col.Type === "AutoNumber" || col.Column === "S.No") {
        const startIndex = (currentPage - 1) * rowsPerPage + 1;
        return startIndex + index;
      }

      // if (col.Column === "Ticket ID") {
      //   const startIndex = (currentPage - 1) * rowsPerPage + 1;
      //   return `Harm-${startIndex + index}`;
      // }

      if (col.Column === "Entered Date Time" || col.Column === "Issue Date and Time") {
        const datetime = row["CreateDatetime"];
        if (!datetime) return "--";
        const dateObj = new Date(datetime);
        return `${dateObj.toLocaleDateString()} ${dateObj.toLocaleTimeString()}`;
      }

      if (col.Column === "Entered by") {
        const user = row["ReviewedBy"] || row["CreatedBy"];
        return user?.UserName ?? "--";
      }

      const raw = get(row, col.Type);

      // handle { value: ... } objects
      if (typeof raw === "object" && raw !== null) {
        if ("value" in raw) return raw.value;
        if ("label" in raw) return raw.label;
        return JSON.stringify(raw); // fallback
      }

      return raw ?? "--";
    },

    cell: (row, index) => {
      let value = get(row, col.Type);
      
      if (typeof value === "object" && value !== null) {
        if(collection === "IssueTickets" && value.Status){
          value = {Status: value.Status, Icon: value.imageIcon,Color: value.StatusColor}
        }else if ("value" in value) {
          value = value.value;
        } else {
          value = "--";
        }
      }

      if (col.Column === "S.No") {
        const startIndex = (currentPage - 1) * rowsPerPage + 1;
        return <span>{startIndex + index}</span>;
      }

      if (col.Column === "Ticket ID") {
        // const startIndex = (currentPage - 1) * rowsPerPage + 1;
        // const ticketId = `Harm-${startIndex + index}`;
        return (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setSelectedTicketId(value);
              handleViewTicket(row);
            }}
            style={{ color: "#007bff", textDecoration: "underline" }}
          >
            {value}
          </a>
        );
      }

      if (col.Column === "Entered Date Time" || col.Column === "Issue Date and Time") {
        const datetime = row["CreateDatetime"];
        if (datetime) {
          const dateObj = new Date(datetime);
          const formattedDate = `${String(dateObj.getDate()).padStart(2, "0")}/${
            String(dateObj.getMonth() + 1).padStart(2, "0")
          }/${dateObj.getFullYear()} ${String(dateObj.getHours()).padStart(2, "0")}:${String(
            dateObj.getMinutes()
          ).padStart(2, "0")}:${String(dateObj.getSeconds()).padStart(2, "0")}`;
          return <span>{formattedDate}</span>;
        }
        return <span>--</span>;
      }

      if (col.Column === "Entered by") {
        const user = row["ReviewedBy"] || row["CreatedBy"];
        return <span>{user?.UserName ?? "--"}</span>;
      }

      if (collection === "IssueTickets" && col.Column === "Status") {
        // const IconComponent = iconMap[value.Icon];
          const ImageComponent =value.Icon;
          console.log("ImageComponent",value)
        // return <span>{value.Status || "-"}</span>;
        return (
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            {ImageComponent ? (
              <>
                <div
                  style={{
                    backgroundColor: value.Color,
                    padding: "3px",
                    borderRadius: "5px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "24px",
                    height: "24px"
                  }}
                >
                  {/* <ImageComponent color="white" size={12} /> */}
                  <img src={ImageComponent} alt="icon" style={{ width: "12px", height: "12px", objectFit: "contain" }}/>
                </div>
                {/* <span>{value.Status}</span> */}
              </>
            ) : (
              value.Status || "-"
            )}
          </span>
        );
      } else if (col.Column === "Status") {
        let statusClass = "";
        if (row.Status === "No Activity Pending") statusClass = "No-Activity-Pending-text";
        else if (row.Status === "Review Rejected") statusClass = "Review-Rejected-text";
        else if (row.Status === "Template Setup Incomplete") statusClass = "Incomplete-text";
        else if (row.Status === "Review Pending") statusClass = "Review-Pending-text";

        return <span className={statusClass}>{row.Status || "--"}</span>;
      }

      return <span>{value !== undefined && value !== null ? value : "--"}</span>;
    },
  };
});

  //console.log("paddedData", columns);

  //IF THE FILTERED DATA IS EMPTY THEN MAKE EMPTY ROW
const makeEmptyRow = (cols, index = 1) =>
  Array.isArray(cols)
    ? cols.reduce((row, col) => {
        row[col.name] = col.name.toLowerCase().includes('s.no') ? index : '';
        return row;
      }, {})
    : {};

const paddedData =
  Array.isArray(filteredData) && filteredData.length === 0
    // ? [makeEmptyRow(columns)]
      ? []
    : filteredData;

const statusCounts = deps.reduce(
  (acc, row) => {
    console.log("statusCounts",row.Status)
    const status = typeof row.Status === "object"
      ? (row.Status?.Status || row.Status?.value || row.Status?.label)
      : row.Status;

    if (status) {
      acc[status] = (acc[status] || 0) + 1;
    }

    acc.total += 1;
    return acc;
  },
  { total: 0 }
);


//console.log("paddedData", paddedData);
  const findAttributeByKeys= (obj, targetKey) => {
    let results = [];

    const recursiveSearch = (currentObj) => {
      // Loop through each key in the object
      for (const key in currentObj) {
        // If the key matches the target, store the value
        if (key === targetKey) {
          results.push(currentObj[key]);
        }

        // If the value is an object, recurse deeper
        if (typeof currentObj[key] === "object" && currentObj[key] !== null) {
          recursiveSearch(currentObj[key]);
        }
      }
    };

    // Start the search from the root object
    recursiveSearch(obj);
    return results; // Returns an array of all values with the target key
  };

  // tms backup
    const findAttributeByKey= (obj, targetKey) => {
      if (!obj || typeof obj !== "object") return null;

      const keys = targetKey.split(".");

      let current = obj;
      for (let key of keys) {
        if (current && typeof current === "object" && key in current) {
          current = current[key];
        } else {
          return null; // path breaks here
        }
      }

      return current;
    };

  //let addModalClose = () => setAddQMSForm(false);
  const addModalClose = () => {
    setAddQMSForm(false);
    // setSelectedRowData([]);
    // setEActivityObject({})
  };
  const handleAddClick = (ActivityObject) => {
    // TMS
    setAddAttachment(true);
    // setViewAttachment(false);
    setAddBtnObj(templateMasterControls[1]) //1st object Add Ticket

    setAddQMSForm(true);
    setSelectedRowData([]);
    setReviewPage(false);
    setEActivityObject(ActivityObject);
  };

  //TMS button click
  const handleAddClickSame = (ActivityObject, yes) =>{
    console.log("Passed", ActivityObject,yes);
    setVisible(false)
    setReviewPage(false);
    setEActivityObject(ActivityObject);
  }

  const handleEditClick = (rowData, action) => {
    //console.log("harman edit", rowData);
    setAddBtnObj(templateMasterControls[1]) // tms edit
    const Navigation = action.Action.NavigationObject.NavigationToURL;
    const TitleObjects = templateMasterControls
      ?.map((design) => {
        if (design.NavigationURL === Navigation) {
          ////console.log("Star Design", design);
          return design;
        }
        return null; // Or return {} if you want an empty object for non-matches
      })
      .filter((item) => item !== null); // Remove nulls from the result

    if (TitleObjects.length != 0) {
      TitleObjects.forEach((obj) => setAddBtnObj(obj)); // Apply your function
      //setAddBtnObj(TitleObjects);
      setSelectedRowData(rowData);
      setAddQMSForm(true); // Show the form
      setReviewPage(false);
      setEActivityObject(action?.Action?.ActivityObject);
    } else {
      NotificationManager.warning(`This ${Navigation} Page Not Found!`);
    }


  };
 
   const handleReviewClick = (rowData, action) => {
    const Navigation = action.Action.NavigationObject.NavigationToURL;
    const TitleObjects = templateMasterControls
      ?.map((design) => {
        if (design.NavigationURL === Navigation) {
          return design;
        }
        return null; // Or return {} if you want an empty object for non-matches
      })
      .filter((item) => item !== null); // Remove nulls from the result
    TitleObjects.forEach((obj) => setAddBtnObj(obj)); // Apply your function

    //setAddBtnObj(TitleObjects);
    setSelectedRowData(rowData);
    setAddQMSForm(true); // Show the form
    setReviewPage(false);
    setEActivityObject(action?.Action?.ActivityObject);
  };

  const handleDeleteClick = (rowData, action) => {
    setshowDeleteConfirmationModal(true);
    setSelectedRowData(rowData);
    setActivity(action?.Action?.ActivityObject?.Activity);
  };
  const handlekebabClick = (rowData, action, CollectionName) => {
    if (action?.ConfirmationDetails?.ConfirmationAction) {
      setGeneralConfirmationModal(true);
      setSelectedRowData(rowData);

      var ObjectId = rowData._id;
      setGeneralBoxDetails({
        title: action?.ConfirmationDetails?.Title,
        message: action?.ConfirmationDetails?.Message,
        action: action,
        rowData: rowData,
      });
      var resultMessage = "1";

      setNotificationData({
        statusEmailObject: action?.ConfirmationDetails?.ConfirmationAction
          ? [action?.ConfirmationDetails?.ConfirmationAction]
          : [],
        updatedPayload: rowData,
        collectionName: CollectionName,
        itslicense: true,
        ObjectId: ObjectId,
        resultMessage,
      });
    } else {
      setGeneralConfirmationModal(false);
      NotificationManager.warning(
        "Please add mail sending details",
        "License Generator"
      );
    }
    //setActivity(action?.Action?.ActivityObject?.Activity);
  };

  const handleDeleteRecord = () => {
    setESigModalShow(true);
    setUserName(props?.Credentials?.UserName);
    // setActivity(`Deactivate ${collection || ""}`.trim())
  };

  const handleOnClickOfGeneralBox = () => {
    setESigModalShow(false);
    setSendNOtification(true);
  };

  const replaceUnderscores = (obj) => {
    return Object.keys(obj).reduce((acc, key) => {
      // Replace underscores in the top-level key name
      const newKey = key.replace("", " ");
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

  function getCircularReplacer() {
    const seen = new WeakSet();
    return (key, value) => {
      if (typeof value === "object" && value !== null) {
        if (seen.has(value)) return "[Circular]";
        seen.add(value);
      }
      return value;
    };
  }
  
  
  const handleCallback = async (Reason,extraParam,event) => {
    event.preventDefault();
    // Define the renaming logic dynamically
    const renameFn = (key) => {
      // Example: Replace underscores and convert to camelCase
      return key
        .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
        .replace("_", "");
    };

    const filteredFormValues = Object.keys(selectedRowData).reduce(
      (acc, key) => {
        if (key !== "Submit" && key !== "Cancel" && key !== "Record_Datetime") {
          acc[key] = selectedRowData[key];
        }
        return acc;
      },
      {}
    );

    // Apply the function to rename nested keys dynamically
    const payloadOne = findAndRenameNestedObjectKey(filteredFormValues,renameFn);
    const payload = replaceUnderscores(payloadOne);
    // Find duplicates in the payload
    const duplicates = findDuplicateKeys(payload, "", new Set(), new Set());
  
    // Step 2: Remove the first duplicate key
    const updatedPayload = removeTopLevelDuplicates(payload, duplicates);
  
    // Ensure 'Assigned To' is correctly structured as an array
    if (updatedPayload["Assigned To"]) {
      // Check if 'Assigned To' is an array; if not, convert it to an array
      updatedPayload["Assigned To"] = Array.isArray(
        updatedPayload["Assigned To"]
      )
        ? updatedPayload["Assigned To"]
        : Object.values(updatedPayload["Assigned To"]);
     
    }
    // Adding metadata to the payload
    const userMetadata = {
      UserId: props.Credentials?.UserId,
      UserName: props.Credentials?.UserName,
      Role: props.Credentials?.RoleName,
      RoleId: props.Credentials?.RoleId,
      XProductName: tempXproductDetail?.MPPProductCode,
      xProductId: tempXproductDetail?.MPPProductId,
      ModuleId: collectionModuleId,
      ModuleName: collection,
      CompanyInformationId: props.Credentials?.CompanyInformationId,
    };

    if (selectedRowData && selectedRowData._id) {
      Object.assign(updatedPayload, {
        DeactivatedBy: userMetadata,
        DeactivatedDatetime: new Date().toISOString(),
        IsActive: false,
      });
    }
  

    // try {
    let response;
    let resultMessage = "";
    var statusCode = 0;

    if (selectedRowData && selectedRowData._id) {
      // Update operation
      const updateUrl = process.env.REACT_APP_WEB_API_URL +`MPPCore/updateCollectionById/${selectedRowData._id}?CollectionName=${collection}`;
      response = await fetch(updateUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${props.Credentials?.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedPayload),
      });
    } 
    // else {
    //   alert("I7")
    //   // Insert operation
    //   const insertUrl =
    //     process.env.REACT_APP_WEB_API_URL +
    //     `MPPCore/InsertCollection?CollectionName=${collection}`;
    //   response = await fetch(insertUrl, {
    //     method: "POST",
    //     headers: {
    //       Authorization: `Bearer ${props.Credentials?.token}`,
    //       "Content-Type": "application/json",
    //     },
    //     body: JSON.stringify(updatedPayload),
    //   });
    // }

    const result = await response.json();
    resultMessage = result.message;
    if (result.statusCode == 1) {
      NotificationManager.success(resultMessage, `${collection}`);
      const Auditpayload = {
        AppUserId: props.Credentials.UserId,
        RoleId: props.Credentials.RoleId,
        OldValue: selectedRowData && selectedRowData._id ? payload : "",
        NewValue: payload,
        Reason: Reason,
        Datetime: new Date().toISOString(),
        ActivityName: activity,
        AppUserName: props.Credentials?.UserName,
        RoleName: props.Credentials.RoleName,
        Comments: Reason,
        XProductName: tempXproductDetail?.MPPProductCode,
        xProductId: tempXproductDetail?.MPPProductId,
        ModuleId: collectionModuleId,
        ModuleName: collection,
        CompanyInformationId: props.Credentials?.CompanyInformationId,
      };

      //console.log("Auditpayload:", JSON.stringify(Auditpayload));
      // Debugging


// Convert payload safely before sending to API
const cleanPayload = JSON.parse(JSON.stringify(Auditpayload, getCircularReplacer()));
      const AuditEndPoint = `${process.env.REACT_APP_WEB_API_URL}AuditLog/InsertAuditLogDts`;
      fetch(AuditEndPoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${props.Credentials?.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(cleanPayload),
      })
        .then(async (response) => {
          const result = await response.json();
          if (result.statusCode == 1) {
            fetchCollection(collection);
            DeleteConfirmationClose();
            eSigModalClose(); // Close modal
          }
        })
        .catch((error) => {

          NotificationManager.error(
            "Failed to process request",
            "Audit Log Details"
          );
        });
    } else if (result.statusCode == 0) {
      NotificationManager.error(resultMessage, `${collection}`);
    } else if (result.statusCode == -1) {
      NotificationManager.warning(resultMessage, `${collection}`);
    } else {
      NotificationManager.error(resultMessage, `${collection}`);
    }
    // } catch (error) {
    //     console.error("Error submitting form:", error);
    //     NotificationManager.error("An error occurred while processing the request.");
    // }
  };
  // const generateValidationSchema = (dynamicRowList) => {
  //   return Yup.object().shape({
  //     rows: Yup.array()
  //       .of(
  //         Yup.object().shape(
  //           dynamicRowList.reduce((acc, row) => {
  //             ////console.log("FiledName=",row.FiledName,"regex=",row.Validation.regex)
  //             acc[row.FiledName] = Yup.string()
  //               .required("This field is required")
  //               .matches(
  //                 new RegExp(row?.Validation?.Regex),
  //                 `Invalid input for ${row.FiledName}`
  //               )
  //               .min(
  //                 row?.Validation?.Minlength,
  //                 `${row.FiledName} must be at least ${row?.Validation?.Minlength} characters`
  //               )
  //               .max(
  //                 row?.Validation?.Maxlength,
  //                 `${row.FiledName} must be at most ${row?.Validation?.Maxlength} characters`
  //               );
  //             return acc;
  //           }, {})
  //         )
  //       )
  //       .required("At least one row is required"),
  //   });
  // };
const ReplaceUnderscoreToSpace = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(ReplaceUnderscoreToSpace);
    } else if (typeof obj === "object" && obj !== null) {
      return Object.keys(obj).reduce((acc, key) => {
        const newKey = key
          .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
          .replace(/^_/, "")
          .replace(/_/g, " ");
        acc[newKey] = ReplaceUnderscoreToSpace(obj[key]); // Recursively process nested objects
        return acc;
      }, {});
    }
    return obj;
  };
  // Generate initial values dynamically
  const generateInitialValues = (dynamicRowList,initialValues,fieldName) => {
    const initialValuesData=initialValues!=null ? ReplaceUnderscoreToSpace(initialValues) :null;
    return {
    //(initialValues[fieldName])
      rows: initialValuesData ?[
        initialValuesData[fieldName.replace(/_/g, " ")]
      ]:
      [],
    };
  };

 

  let DeleteConfirmationClose = () => setshowDeleteConfirmationModal(false);

  let GeneralConfirmationClose = () => {
    setGeneralConfirmationModal(false);
    setSendNOtification(false);
    setNotificationData(null);
  };

  let eSigModalClose = () => setESigModalShow(false);
  // Initialize form values
  const DefaultAPIActionCalls = async (DefaultAPIAction) => {
  
  
    try {
      const URL = DefaultAPIAction[0]["Request URL"];
      var updatedURL="";  
      if(URL!=""){
        const replacements = { REACT_APP_WEB_API_URL: process.env.REACT_APP_WEB_API_URL };
        updatedURL = URL.replace("${process.env.REACT_APP_WEB_API_URL}", replacements.REACT_APP_WEB_API_URL);
      }
      const requestURL = updatedURL.replace(/`/g, "");
      const APIGetMethod = DefaultAPIAction[0]["Request Method"];
      const APIGetHeader = DefaultAPIAction[0]["Request Header"];


      
  //MPPL-147 if child project then featch ProductInfo values 
      const ProductInfo = sessionStorage.getItem('ProductInfo');
    

const ProductInfoDts=JSON.parse(ProductInfo);
 const replacements = { ProductCode: ProductInfoDts.ProductCode, Version: ProductInfoDts.ProductVersion };
    

      const APIGetURL = requestURL.replace("{ProductCode}", replacements.ProductCode)
                           .replace("{Version}", replacements.Version);
 
     
      // Updated headers
      const updatedHeaders = {
        ...APIGetHeader,
        Authorization: `Bearer ${props?.Credentials?.token}`,
        "Content-Type": "application/json",
      };
  
      //  Await the fetch call
      const response = await fetch(APIGetURL, {
        method: APIGetMethod,
        headers: updatedHeaders,
        body: null, 
      });
  
      //  Check if the response is successful
      if (!response.ok) {
        NotificationManager.error("Failed to Fetch API Data", "License");
        throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
      }
  setLoadingSpinnerShow(false);
      //  Await response.json()
      const responseData = await response.json();
      //console.log("API data:", responseData);
  
      return responseData; // Return parsed JSON data instead of response
    } catch (error) {
      console.error("Error fetching API data:", error);
      throw error; //  Properly re-throw error for handling
    }
  };
  // // If ColumnList is not available, render a FormGroup
  // //console.log("templateMasterControls", templateMasterControls);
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
    const fetchData = async () => {
      try {
        if(DefaultAPIAction.length>0){
        const data = await DefaultAPIActionCalls(DefaultAPIAction);
        setdefaultAPIResponseData(data); // ✅ Store data in state
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchData();
  }, [DefaultAPIAction]);

  if (!tableObj?.Properties?.ColumnList ||tableObj?.Properties?.ColumnList.length === 0) {
    var InitialValuesData=[];
   
      if(defaultAPIResponseData!=null)
      {
        if(defaultAPIResponseData.statusCode==0){
          const title=templateMasterControls?[0].DesignObject?[0].Title :"":"";
           NotificationManager.warning(defaultAPIResponseData.message, "");
        }
      else if(defaultAPIResponseData.statusCode==1)
      {
        InitialValuesData= formControlData?.reduce((acc, control) => {
          const fieldName = control?.Properties?.Description?.replace(/\s+/g, "_");
          const searchKey = control?.Properties?.Description?.replace(/\s+/g, "_");
          // Find value dynamically in nested objects
          const value = findValueInNestedObject( defaultAPIResponseData.result, searchKey) || "";
          acc[fieldName] = value;
          return acc;
        }, {});
      }
    
      else{
        const title=templateMasterControls?[0].DesignObject?[0].Title :"":"";
           NotificationManager.warning(defaultAPIResponseData.message, "");
         InitialValuesData = formControlData?.reduce((acc, control) => {
        const fieldName = control?.Properties?.Description?.replace(/\s+/g, "_");
        const searchKey = control?.Properties?.Description;
        // Find value dynamically in nested objects
        const value = jsonDataObj!=null ?findValueInNestedObject(jsonDataObj, searchKey) || "" :"";
         acc[fieldName] = value;
        //acc[fieldName] = "";
        return acc;
      }, {});
      }
    }else{
     
      InitialValuesData = formControlData?.reduce((acc, control) => {
        const fieldName = control?.Properties?.Description?.replace(/\s+/g, "_");
        const searchKey = control?.Properties?.Description;
        // Find value dynamically in nested objects
        const value = jsonDataObj!=null?findValueInNestedObject(jsonDataObj, searchKey) || "":"";
         acc[fieldName] = value;
        //acc[fieldName] = "";
        return acc;
      }, {});
      
    }
    

    const initialValues = InitialValuesData;


    let validationSchema; // Ensure it's declared with `let` instead of `const`

    //const formControlsResult = [templateMasterControls[0]];
    const formControlsResult = templateMasterControls && templateMasterControls.length > 0 
  ? [templateMasterControls[0]] 
  : [];

    let SchemaObj = {};
    // Ensure formControlsResult is properly mapped and filtered
    const addTitleObjects = formControlsResult
      .filter((item) => item !== null) // Remove null values
      .map((design) => design);

    addTitleObjects?.forEach((obj) => {
      SchemaObj = obj;
      validationSchema = createValidationSchema(obj);
    });

    const handleSubmit = (values) => {
      console.log("textWith", values);
            if (values==undefined) {
              return;
            }
       setLoadingSpinnerShow(true);
      setFormValues(values);
      setFileValue(true);
      setShowReportLoader(true);

      // Check if a file is uploaded and validate its type
      if (values.Upload_File) {
        const fileName = values.Upload_File.name;
        const fileExtension = fileName.split(".").pop().toLowerCase();

        if (fileExtension === "lic") {
          handleFileCallback(values); // Call only for .lic files
        } else {
          NotificationManager.error(
            "Invalid file type. Please upload a .lic file.",
            "LicenseValidator"
          );
          setLoadingSpinnerShow(false);
          return; // Stop submission
        }
      }
     // Check if a file is uploaded and validate its type
      if (values.Upload_PDF_Document) {
        const fileName = values.Upload_PDF_Document.name;
        const fileExtension = fileName.split(".").pop().toLowerCase();

        if (fileExtension === "pdf") {
          handleFileCallbackCPP(values); // Call only for .lic files
        } else {
          NotificationManager.error(
            "Invalid file type. Please upload a .pdf file.",
            "Failed to uplaod"
          );
          setLoadingSpinnerShow(false);
          return; // Stop submission
        }
      }
      // Proceed with setting report loader if needed
      const reportLoaderConfig = formControlData.find(
        (control) => control.FormControlName === "Report Loader"
      );

      if (reportLoaderConfig) {
        setReportLoaderData(reportLoaderConfig);
        setLoadingSpinnerShow(false);
      }
    };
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

    const handleFileCallback = async (values) => {
      const submitButton = formControlData.find(
        (control) =>
          control.FormControlName === "Button" &&
          control.Properties.Description === "Submit"
      );
    
      if (!submitButton) {
        NotificationManager.error("Submit button not found!");
        return;
      }
    
      const apiAction = submitButton.Properties.Action.Object["API Action"]?.[0];
    
      if (!apiAction) {
        NotificationManager.error("API Action not found for Submit button");
        return;
      }
    
      const requestMethod = apiAction["Request Method"];
      const URLs = apiAction["Request URL"];
      const requestBody = apiAction["Request Body"];
      var updatedURL="";  
      if(URLs!=""){
        const replacements = { REACT_APP_WEB_API_URL: process.env.REACT_APP_WEB_API_URL };
        updatedURL = URLs.replace("${process.env.REACT_APP_WEB_API_URL}", replacements.REACT_APP_WEB_API_URL);
      }
      const requestURL = updatedURL.replace(/`/g, "");
      // Only proceed if "Request Body" exists
      if (!requestBody) {
        NotificationManager.error("Request Body not found. API call skipped.");
        return;
      }
    
      const requestHeaders = {
        Authorization: `Bearer ${props?.Credentials?.token}`, // No Content-Type here for FormData
      };
    
      // Prepare FormData with conditional binding
      const formData = new FormData();
    
      if (requestBody["File"] && values.Upload_File) {
        formData.append("File", values.Upload_File, values.Upload_File.name);
      } else if (requestBody["File"]) {
        NotificationManager.error("Please upload a file before submitting.");
        return;
      }
    
      if (requestBody["LicenseKey"]) {
        formData.append("LicenseKey", values.License_Key || "");
      }
    
      if (requestBody["LicenseNumber"]) {
        formData.append("LicenseNumber", values.License_Number || "");
      }
    
      if (requestBody["CompanyName"]) {
        formData.append("CompanyName", values.Company_Name || "");
      }
    
      // Perform API request
      let response;
      let resultMessage = "";
      if (requestMethod.toUpperCase() === "POST") {
        response = await fetch(requestURL, {
          method: "POST",
          headers: requestHeaders,
          body: formData,
        });
      } else {
        NotificationManager.error("Unsupported request method");
        return;
      }
    
      const responseData = await response.json();
      resultMessage = responseData.message;
    
      if (responseData.statusCode === 1) {
        setLicenseValidate(false);
setLoadingSpinnerShow(false)
       // const formControlsResult = [templateMasterControls[1]];
        const formControlsResult = templateMasterControls && templateMasterControls.length > 0 
        ? [templateMasterControls[1]] 
        : [];
    
        const addTitleObjects = formControlsResult
          .filter((item) => item !== null)
          .map((design) => design);
    
        addTitleObjects?.forEach((obj) => {
          setValidateLicenceBtnObj(obj);
        });
    
        setAddQMSForm(true);
        setSelectedRowData([]);
        setReviewPage(false);
    
        var replaceJSON = renameFnUnder(responseData.jsonData);
        setJsonDataObj(replaceJSON);
        // NotificationManager.success(resultMessage, "LicenseValidator");
      } else if (responseData.statusCode === 0) {
        NotificationManager.error(resultMessage, "LicenseValidator");
      } else if (responseData.statusCode === -1) {
        NotificationManager.warning(resultMessage, "LicenseValidator");
      } else {
        NotificationManager.error(resultMessage, "LicenseValidator");
      }
    };


const handleFileCallbackCPP = async (values) => {
  setLoadingSpinnerShow(true);
  const submitButton = formControlData.find(
    (control) =>
      control.FormControlName === "Button" &&
      control.Properties.Description === "Submit"
  );

  if (!submitButton) {
    NotificationManager.error("Submit button not found!");
    return;
  }

  const CppjsonAction = submitButton?.Properties?.Action?.Object?.["API Action"]?.[0];

  if (!CppjsonAction) {
    NotificationManager.error("First API Action not found");
    return;
  }

  try {
    const Url = CppjsonAction["Request URL"];
    const Method = CppjsonAction["Request Method"];
    const replacements = {
      "${process.env.REACT_APP_WEB_API_URL}": process.env.REACT_APP_WEB_API_URL,
      "${props?.Credentials?.RoleId}": props?.Credentials?.RoleId,
      "${props?.Credentials?.CompanyInformationId}": props?.Credentials?.CompanyInformationId,
    };

    let APIGetURL = Url;
    Object.entries(replacements).forEach(([key, value]) => {
      APIGetURL = APIGetURL.replace(key, value);
    });

    const Token = props?.Credentials?.token;

    const requestHeaders = {
      Authorization: `Bearer ${Token}`,
      "Content-Type": "application/json",
    };

    setLoadingSpinnerShow(true);
    const responseFirst = await fetch(APIGetURL, { method: "GET", headers: requestHeaders });
    const data = await responseFirst.json();

    console.log("First API Data:", data);

    setResponeJson(data);

    const apiAction = submitButton.Properties.Action.Object["API Action"]?.[1];
    const cppApiAction = submitButton.Properties.Action.Object["API Action"]?.[2];

    if (!apiAction) {
      setLoadingSpinnerShow(false);
      NotificationManager.error("API Action not found for Submit button");
      return;
    }
   setLoadingSpinnerShow(true);
    const requestMethod = apiAction["Request Method"];
    const rawURL = apiAction["Request URL"];
    const requestBody = apiAction["Request Body"];
    const updatedPostURL = rawURL.replace("${process.env.REACT_APP_WEB_API_URL}", process.env.REACT_APP_WEB_API_URL).replace(/`/g, "");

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

    const responseData = await response.json();
 

    if (!cppApiAction) {
      setLoadingSpinnerShow(false);
      NotificationManager.error("API Action not found for Submit button");
      return;
    }

    const rawURLForCPP = cppApiAction["Request URL"];
    const requestMethodForCPP = cppApiAction["Request Method"];

    const jobId = responseData?.id || responseData?.job_id ;
    if (!jobId) {
      setLoadingSpinnerShow(false);
      NotificationManager.error("Job ID not found in response");
      return;
    }

    const APIGetURLForCPP = rawURLForCPP.replace("${process.env.REACT_APP_WEB_API_URL}", process.env.REACT_APP_WEB_API_URL).replace("${job_id}", jobId);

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
        // console.log(response?.output[0],"Polling successful:", response);

        const formControlsResult = templateMasterControls?.length > 0 ? [templateMasterControls[1]] : [];
        formControlsResult?.forEach((obj) => {
          if (obj) setValidateLicenceBtnObj(obj);
        });
          
        const replaceJSON = renameFnUnder(response?.output[0]);
    
        setJsonDataObj(replaceJSON);
        setAddQMSForm(true);
        setSelectedRowData([]);
        setReviewPage(false);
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
        console.error("❌ Polling error:", err);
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

    

    let closeModal = () => setLicenseValidate(false);
    const handleCancel = () => formik.resetForm();
    const addModalLicenseClose = (formikInstance) => {
      setLicenseValidate(true);
      setAddQMSForm(false);
      setShowReportLoader(false)
    //   setFieldValue([])
    //  // formikInstance.resetForm();
    };

    let ReportLoaderClose = () => setShowReportLoader(false);

    return (<>
    <LoadingSpinnerFunc show={loadingSpinnerShow} /> 
      {templateMasterControls?.length > 0 && (
        <>
          {LicenseValidate && ( // Conditionally render this component or the ReportLoader */}
            <>
            {remoteLicenseView === "false" && (//MPPL-147 if child project then title should not come
              <Modal.Header
                style={{
                  marginTop: "10px",
                  border: "1px solid #ccc", // Outline border
                  borderRadius: "8px", // Rounded corners
                  padding: "10px", // Space inside the border
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
                  backgroundColor: "rgb(188 229 229)", // Background color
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
                  {templateMasterControls[0]?.Title}
                </Modal.Title>
              </Modal.Header>
)}
              <div id="DivMPPCoreLicenseProject1"
                style={{
                  border: "1px solid #ccc", // Outline border
                  borderRadius: "8px", // Rounded corners
                  padding: "16px", // Space inside the border
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
                  backgroundColor: "#fff", // Background color
                  margin: "16px 16px 0px"
                }}
              >
                <Col sm={12}>
                  <Formik
                    enableReinitialize
                    initialValues={initialValues}
                    validationSchema={validationSchema} // Add the validationSchema here
                    validateOnChange={true} // Re-validate on change
                    validateOnBlur={true} // Re-validate on blur// Add the validationSchema here
                    //onSubmit={handleSubmit}
                    onSubmit={(values, actions) =>
                      handleSubmit(values, actions)
                    }
                  >
                    {({
                      values,
                      handleChange,
                      handleBlur,
                      touched,
                      errors,
                      setFieldValue,setFieldError,

                      handleReset, resetForm,setErrors,setFieldTouched

                    }) => (
                      <FormikForm>
                        {/* {formControlData
                        ?.filter((control) => control.FormControlName !== "Button").map((control) => { */}

                       {formControlData?.map((control,index ) => {
                        // setLoadingSpinnerShow(false)   
                          const { FormControlName, ObjectId, Properties } = control;
                          //const fieldName = Properties?.Description?.replace(/\s+/g,"");

                          if (FormControlName === "Label") {
                            const { Description,CSSStyles } = Properties;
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
                           if (FormControlName === "Form section") {
                            const { Description,CSSStyles } = Properties;
                            const fieldName = Description?.replace(/\s+/g, "_");

                            // console.log("Opertation form control",Properties)
                            return (<>
                            <h5>{Description}</h5>
                              <DynamicRows
                                  fieldName={fieldName}                     // a unique key for this section
                                  SubFormGroup={Properties.SubFormGroup}
                                  setFieldValue={setFieldValue}          // ← from Formik render props
                                  sectionValues={values.Part_1 || {}} 
                                    values={values}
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
                                token={Token}
                                RoleId={props?.Credentials?.RoleId}
                                CompanyInformationId={
                                  props?.Credentials?.CompanyInformationId
                                }

            
                              />
                              </>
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

                        //  if (FormControlName === "SubFormFields") {
                        //    const fieldName = Properties?.Description?.replace(
                        //       /\s+/g,
                        //       "_"
                        //     );
                        //    return (
                        //      <TextWithImageUpload                   // a unique key for this section
                        //        TextImageGroup={Properties.SubFields}
                        //        values={values}
                        //        setFieldTouched={setFieldTouched}
                        //        setErrors={setErrors}
                        //        Label = {Properties?.Description}
                        //        maxlength={Properties?.Validations?.Maxlength}

                        //        key={fieldName}
                        //        fieldName={fieldName}
                        //        description={Properties.Description}
                        //        value={values[fieldName]}
                        //        setFieldValue={setFieldValue}
                        //        setFieldError={setFieldError}
                        //        handleChange={handleChange}
                        //        handleBlur={handleBlur}
                        //        touched={touched}
                        //        errors={errors}
                        //        requiredsymbol={
                        //          (Properties?.Validations &&
                        //            Properties?.Validations["Required"]) == true
                        //            ? "required"
                        //            : ""
                        //        }
                        //        isReadOnly={Properties.IsReadOnly}
                        //      />
                        //    )
                        //  }

                         if (FormControlName === "SubFormFields") {
                           const { Description, CSSStyles } = Properties;
                       
                           const fieldName = Description?.replace(
                             /\s+/g,
                             "_"
                           );
                           const requiredsymbol = (Properties?.Validations &&
                             Properties?.Validations["Required"]) == true
                             ? "required"
                             : "";
                           const Label = Properties?.Description
                           // const subFields = Properties?.SubFields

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
                               CompanyInformationId={Credentials?.CompanyInformationId}
                               scrollContainerRef={scrollContainerRef}
                             // validationSchema={(generateValidationSchema(Properties?.RowList))}
                             // initialValues={(generateInitialValues(Properties?.SubFields))}
                             // setDynamictablevalidationSchema={setDynamictablevalidationSchema}
                             />
                           )
                         }

                         if (FormControlName === "TextBox") {
                           const fieldName = Properties?.Description?.replace(
                             /\s+/g,
                             "_"
                           );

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
                          if (FormControlName === "TimePicker") {
                            const { Description } = Properties;
                            const fieldName = Description?.replace(/\s+/g, "_");
                            return (
                              <TimePickerComponent
                                key={fieldName}
                                fieldName={fieldName}
                                description={Properties.Description}
                                value={values[fieldName]}
                                handleChange={handleChange}
                                handleBlur={handleBlur}
                                setFieldValue={setFieldValue}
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
                              />
                            );
                          }
                         
                          if (FormControlName === "Dropdown") {
                            const { Description, Data } = Properties;
                            const fieldName = Description?.replace(/\s+/g, "_");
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
                                token={Token}
                                RoleId={props?.Credentials?.RoleId}
                                CompanyInformationId={
                                  props?.Credentials?.CompanyInformationId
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
                                isReadOnly={Properties?.IsReadOnly}
                                setFieldValue={setFieldValue}
                                TemHandleChange={true}
                                ClassRow ={false}
                              />
                            );
                          }

                          if (FormControlName === "Date/time") {
                            const { Description } = Properties;
                            const fieldName = Description?.replace(/\s+/g, "_");
                            return (
                              <DateTime
                              fieldName={fieldName}
                              description={Properties.Description}
                              values={values}
                              setFieldValue={setFieldValue}
                              rowData={rowData.length>0 ? rowData : initialValues}
                              handleChange={handleChange}
                              handleBlur={handleBlur}
                              touched={touched}
                              errors={errors}
                              isReadOnly={Properties.IsReadOnly}
                              requiredsymbol={
                                (Properties?.Validations &&
                                  Properties?.Validations["Required"]) == true
                                  ? "required"
                                  : ""
                              }
                                // handleDatetimeAction={handleDatetimeAction}
                              />
                            );
                          }
                          if (FormControlName === "Date") {
                            const { Description } = Properties;
                            const fieldName = Description?.replace(/\s+/g, "_");

                            return (
                              <DateRangePicker
                                fieldName={fieldName}
                                description={Properties.Description}
                                properties={Properties}
                                values={values}
                                setFieldValue={setFieldValue}
                                rowData={selectedRowData}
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

                          if (FormControlName === "Report Loader") {
                            const { Description } = Properties;
                            const fieldName = Description?.replace(/\s+/g, "_");
                            // //console.log(fieldName,"report pp");
                            return (
                              showReportLoader && ( // Conditionally render ReportLoader
                                <ReportLoader
                                  show={showReportLoader}
                                  onHide={ReportLoaderClose} // Handler to close ReportLoader
                                  reportLoaderData={Properties} // Pass fetched data to ReportLoader
                                  token={Token}
                                  userName={props.Credentials?.UserName}
                                  formValues={formValues}
                                  setFieldValue={setFieldValue}
                                />
                              )
                            );
                          }
                          if (FormControlName === "Dynamic Table") {
                            const fieldName = Properties?.Description?.replace(
                              /\s+/g,
                              "_"
                            );
                            return (
                              <DynamicRowDesignTable
                        key={fieldName}
                        fieldName={fieldName}
                        properties={Properties}
                        description={Properties?.Description}
                        columnList={Properties?.ColumnList}
                        dynamicRowList={Properties?.RowList}
                        rowCount={Properties?.Validation}
                        setFieldValue={setFieldValue}
                        setErrors={setErrors} 
                        setFieldTouched={setFieldTouched}// Pass setFieldTouched
                        rowData={initialValues}
                        // validationSchema={(generateValidationSchema(Properties?.RowList))}
                        initialValues={(generateInitialValues(Properties?.RowList,initialValues,fieldName))}
                        setDynamictablevalidationSchema={setDynamictablevalidationSchema}
                        isReadOnly={Properties?.IsReadOnly}
                      />
                            );
                          }
                          if (FormControlName === "Button") {
                            //const activityObject =templateMasterControls?.[0]?.FormControls?.[1].Properties?.Action?.Object?.ActivityObject
                                    // Only render FormButton for the first button occurrence
                            if (formControlData.findIndex((c) => c.FormControlName === "Button") === index) {
                              return (
                                <FormButton
                                  key="form-buttons"
                                  buttons={formControlData?.filter(
                                    (c) => c.FormControlName === "Button"
                                  )}
                                  resetForm={resetForm}
                                  // handleReset={handleReset}
                                  // handleSubmitClick={() => handleAddClick(activityObject)}
                                  handleSubmitClick={() => {}}
                                  closeModal={addModalLicenseClose}
                                  handleSubmit={handleSubmit}

                                />
                              );
                            }
                          }
                      
                          return null;
                        })}

       
                      </FormikForm>
                    )}
                  </Formik>
                </Col>
              </div>
            </>
          )}
          {addQMSFormShow && (

            <AllOperationForm
              show={addQMSFormShow}
              onHide={addModalLicenseClose}
              formControlData={formControlData}//TMS
              AddBtnObjValue={validateLicenceBtnObj} //
             CollectionName={collection}                    //it was commented previously
              // CollectionModuleId={collectionModuleId}
              rowData={jsonDataObj} //
              Token={Token}
              Credentials={props.Credentials}
              EActivityObject={eActivityObject}
              ValidateLicenseModal={true}
              scrollContainerRef={props.scrollContainerRef}
              selectedTicketId={selectedTicketId}
              filteredData = {filteredData}
              // refreshcallback={() => fetchCollection(collection)}
              // tempXproductDetail={tempXproductDetail}
            />
          )}
          <NotificationContainer />
        </>
      )
    }</>);
  }

  return (
    <div>
      <LoadingSpinnerFunc show={loadingSpinnerShow} />
      {/* <h4>{templateMasterControls[0].Title}</h4> */}
{addQMSFormShow
  ? (
    <AllOperationForm
      formControlData={formControlData}//tms
      template={templateMasterControls[0].TMSC}//tms
      addAttachment = {addAttachment}//tms
      viewAttachment = {viewAttachment}//tms
      show={addQMSFormShow}
      onHide={addModalClose}
      AddBtnObjValue={addBtnObj}
      AddBtnArrayValue={addBtnArray}
       setAddBtnObj={setAddBtnObj}
       setSelectedRowData={setSelectedRowData}
      CollectionName={collection}
      CollectionModuleId={collectionModuleId}
      rowData={selectedRowData}
      Token={Token}
      Credentials={props.Credentials}
      EActivityObject={eActivityObject}
      refreshcallback={() => fetchCollection(collection)}
      tempXproductDetail={tempXproductDetail}
      ValidateLicenseModal={false}
      scrollContainerRef={props.scrollContainerRef}
      selectedTicketId={selectedTicketId}
      filteredData = {filteredData}
    />
  )
  : (
    templateMasterControls?.length > 0 && (
      <>
            <Modal.Header
              style={{
                marginTop: "10px",
                border: "1px solid #ccc", // Outline border
                borderRadius: "8px", // Rounded corners
                padding: "10px", // Space inside the border
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
                backgroundColor: "rgb(188 229 229)", // Background color as a string
                color: "gray",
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
                {templateMasterControls[0]?.Title || ""}
              </Modal.Title>
            </Modal.Header>
   
            <div
              style={{
                border: "1px solid #ccc", // Outline border
                borderRadius: "8px", // Rounded corners
                padding: "16px", // Space inside the border
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
                backgroundColor: "#fff", // Background color
                margin: "30px 16px 0 16px",
                // maxHeight: "500px", overflowY: "auto" 
                // style={{ }}
              }}
            >
              <div style={{ display: "flex", marginBottom: "10px" }} className="flex flex-wrap gap-4 mb-6">
                {/* <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6"> */}
                  {templateMasterControls[0]?.FormControls?.map((control, index) => {
                    if (control?.FormControlName === "ButtonCard" && addBtnObj) {
                      // const IconComponent = iconMap[control?.Properties?.icon];
                        const ImageComponent = control?.Properties?.imageIcon;
                      const description = control?.Properties?.Description;
                      const statusKey = description.split(" ")[0]; // e.g., "New", "Resolved"
                      // Special handling for Total Ticket
                      const count =
                        description === "Total Ticket"
                          ? statusCounts.total
                          : statusCounts[statusKey] || 0;

                      const active = description === "Total Ticket"
                          ? selectedStatus === ""
                          : selectedStatus === statusKey;
                      return (
                        <button
                          onClick={() => {
                            const status = description === "Total Ticket" ? "" : statusKey;
                            setSelectedStatus(status);
                          }}
                          key={index}
                          style={{display:"flex", backgroundColor: active ? `${control?.Properties?.color}`: "transparent",width:"100px",height: "100px"}}
                          className="flex shadow border tms-ticket-buttoncards" //bg-white
                        >
                          <div style={{ backgroundColor: `${control?.Properties?.color}`, padding: "3px", borderRadius: "5px" }} >
                            {ImageComponent ? <img src={ImageComponent}alt="icon" style={{ width: "27px", height: "27px", objectFit: "contain" }}/> : "?"}
                          </div>
                          <div className="flex flex-col">
                            <h6 className="custom-status-text" style={{color: active ? "white": "black"}}>{count}&nbsp;{statusKey}</h6>
                            {/* <h6>{active}</h6> */}
                          </div>
                        </button>
                      );
                    }
                    return null; // skip if not Button
                  })}
              </div>
              
              <DataTableComponent
                id="tblproductionblock"
                columns={columns}
                data={paddedData}
                //TMS
                //onRowClicked={ (row) => visible && handleViewTicket(row)}
                // onRowClicked={(row) => console.log("TMSTicket View 1", row)}
                highlightOnHover={false} // Disable active row highlight
                pointerOnHover={false}
                //TMS
                pagination
                fixedHeader
                fixedHeaderScrollHeight="400px"
                paginationRowsPerPageOptions={[10, 25, 50, 100]}
                subHeader             
                onChangePage={(page) => setCurrentPage(page)}
                onChangeRowsPerPage={(count) => setRowsPerPage(count)}
                subHeaderComponent={
                  <>
                    <div style={{ width: "100%" }}>
                      <div style={{ width: "75%", float: "left" }}>
                        <input
                          type="text"
                          placeholder="Search here"
                          className="inputcls"
                          style={{
                            width: "34%",
                            height: "30%",
                            borderRadius: "8px", // Rounded corners
                            padding: "16px", // Space inside the border
                          }}
                          value={search}
                          onChange={handleInputChange} // Use the input handler
                        />
                        &nbsp;&nbsp;
                        {/* <BootstrapTooltip title="Search">
                        <Button className="addbtn" onClick={handleSearchClick}>
                          Search
                        </Button>
                      </BootstrapTooltip> */}
                      </div>

                      {templateMasterControls[0]?.FormControls[0]
                        ?.FormControlName === "Button" &&
                        addBtnObj && (
                          <div className="AddIcons">
                            <Row>
                              <BootstrapTooltip
                                title={
                                  templateMasterControls[0]?.FormControls[0]
                                    ?.Properties.ToolTipText
                                }
                                onClick={() =>
                                  handleAddClick(
                                    templateMasterControls[0]?.FormControls[0]
                                      ?.Properties?.Action?.ActivityObject
                                  )
                                }
                              >
                                <Button className="addbtn">{ templateMasterControls[0]?.FormControls[0]
                                    ?.Properties.ToolTipText}</Button>
                              </BootstrapTooltip>
                            </Row>
                          </div>
                        )}
                      <div className="AddIcons">
                        {templateMasterControls[0]?.FormControls?.map((control, index) => {
                          if (control?.FormControlName === "tButton" && addBtnObj) {
                            const description = control?.Properties?.Description;
                            const handleDynamicClick = (e) => {
                              switch (description) {
                                case "Add New Ticket":
                                  handleAddClick(control?.Properties?.Action?.ActivityObject);
                                  break;

                                case "Download":
                                  setTriggerDownload(true);
                                  break;

                                case "Refresh":
                                  // window.location.reload();
                                  setSelectedStatus(""); // 🔄 Reset status filter
                                  setSearch("");         // 🔄 Reset search input
                                  fetchCollection(collection); // 🔄 Re-fetch the data
                                  break;

                                case "Filter":
                                  setShowFilter(true);  // ✅ Show the filter popup
                                  setFilterAnchor(e.currentTarget); // optional: if using Popover
                                  console.log("FilterMaster", templateMasterControls[3])
                                  setFilterBtnObj(templateMasterControls[3]) //2nd object View Ticket
                                  break;

                                default:
                                  console.warn("Unhandled button action:", description);
                              }
                            };

                            return (
                              <button style={{ background: "transparent" }} key={index}
                              onClick={(e) => handleDynamicClick(e)} // ✅ CORRECT

                              >
                                <span className="tms-table-icons" >
                                  {/* {control?.Properties.Description} */}
                                  <FontAwesomeIcon icon={ticonMap[control?.Properties.icon]} />
                                </span>
                              </button>
                            );
                          }
                          return null; // skip if not Button
                        })}
                      </div>
                    </div>
                  </>
                }
                subHeaderAlign="left"
                customStyles={{
                  table: {
                    style: {
                      width: "100%", // Ensure table spans the full container width
                    },
                  },
                  headRow: {
                    style: {
                      backgroundColor: "#e0f3f3", // Steel blue header row
                      color: "#000",
                      marginBottom: "5px", // Adds 3px white space below each row
                      borderRadius: "4px", // Optional: Adds rounded corners for rows
                      fontWeight: "bold",
                      minWidth: "100%", // Force header row width to match body
                      padding: "12px",
                      marginTop: "20px",
                    },
                  },
                  rows: {
                    style: {
                      backgroundColor: "#e0f3f3", // Sky blue background for all rows
                      color: "#000", // Black text color
                      marginBottom: "4px", // Adds 3px white space below each row
                      borderRadius: "4px", // Optional: Adds rounded corners for rows
                      boxShadow: "0px 3px 0px #fff", // White space effect between rows
                    },
                  },
                  cells: {
                    style: {
                      padding: "8px", // Consistent padding for header and body cells
                    },
                  },
                }}
              />
             </div>
                          
          </>
        )
      )}

      <DownloadPDF ref={pdfRef} columns={columns} data={paddedData} credentials={props?.Credentials} />
     {showFilter && (
  <Filter
    anchorEl={filterAnchor}
    onOpen={() => {}}
    onClose={() => setShowFilter(false)}
 onApplyFilters={(result) => {
  setFilteredData(result); // only gets the API result
   setShowFilter(false);
}}
    filtersaAllObject={filterBtnObj}
    Credentials={props.Credentials}
    collectionName={collection}
  />
)}


      <DeleteConfirmationBox
        showModal={showDeleteConfirmationModal}
        handleClose={DeleteConfirmationClose}
        deleteRecord={handleDeleteRecord}
        //deleteRecord={handleCallback}
      />
      {SendNOtification && notificationData && (
        <EmailNotification
          statusEmailObject={notificationData?.statusEmailObject}
          updatedPayload={notificationData?.updatedPayload}
          credentials={props?.Credentials}
          collectionName={notificationData?.collectionName}
          itslicense={notificationData?.itslicense}
          ObjectId={notificationData?.ObjectId}
          resultMessage={notificationData?.resultMessage}
          onHide={GeneralConfirmationClose}
        />
      )}
      {GeneralBoxDetails && (
        <GeneralConfirmationBox
          showModal={showGeneralConfirmationModal}
          handleClose={GeneralConfirmationClose}
          handleEvent={handleOnClickOfGeneralBox}
          message={GeneralBoxDetails?.message}
          title={GeneralBoxDetails?.title}
        />
      )}
      <ESignatureModal
      show={eSigModalShow}
      parentcallback={handleCallback}
      onHide={eSigModalClose}
      activity={activity}
      username={username}
      token={Token}
      />

      <NotificationContainer />
    </div> 
  );

}

//export default QMSForm;
const mapStateToProps = (state) => {
  return {
    Credentials: state.template.Credentials,
  };
};
// export default QMSSidebar;
const mapDispatchToProps = (dispatch) => {
  return {
    dispatcToken: (data) => dispatch(AddCredentials(data)),
  };
};
export default connect(mapStateToProps, mapDispatchToProps)(OperationForm);
