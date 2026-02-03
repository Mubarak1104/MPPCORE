import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { Button, ButtonToolbar, Row, Col,Modal} from "react-bootstrap";
import { Menu, MenuItem } from "@mui/material";
import { connect } from "react-redux";
import DataTable from "react-data-table-component";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { NotificationContainer } from "react-notifications";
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
import AddQMSForm from "./AddQMSForm";
import "jquery/dist/jquery.min.js";
import "datatables.net-dt/js/dataTables.dataTables";
import { Preview } from "@mui/icons-material";
import { object } from "yup";
import { AddCredentials } from "../../redux/TemplateSlice";
import ESignatureModal from "../../General/ESignatureModal";
import AllQMSForm from "./AllQMSForm";
import ReviewsIcon from "@mui/icons-material/Reviews";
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

const QMSForm = (props) => {
  const [deps, setDeps] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("");
  const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(true);
  const [addQMSFormShow, setAddQMSForm] = useState(false);
  const [reviewPage, setReviewPage] = useState(false);
  const [historyShow, setHistoryShow] = useState(false);
  const [showModalPdf, setShowModalPdf] = useState(false);
  //const [username] = useState(props.username); // Assuming props contain user info like username
  const [formName, setFormName] = useState("");
  const { formType } = useParams(); // Dynamic route parameter
  const location = useLocation(); // To get query parameters
  const queryParams = new URLSearchParams(location.search);
  const templateMasterControls = location.state?.templateMasterControls;
  const [tableObj, setTableObj] = useState([]);
  const [addBtnObj, setAddBtnObj] = useState([]);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [eSigModalShow, setESigModalShow] = useState(false);
  const TableObjectId =  "ObjectId('673ec6f4587689a925e42667')"; 
  const AddBtnObjectId =  "ObjectId('673f0051587689a925e42676')";
  const Token = props.Credentials?.token;
  console.log("TokenDataMubarak",Token)
  //console.log('Form Type:', formType);  // Logs the formType (TemplateName)
  //console.log('Template Master Controls:', templateMasterControls);  // Logs the array of TemplateMasterControls
  const value = parseInt(queryParams.get("value"), 10); // Convert `value` to number
  useEffect(() => {
    
    if (formType) {
      setFormName(formType); // You can use formType to fetch or display relevant content
    }
  }, [formType]);


  const handleChange = (e) => {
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
    try {
      // Step 1: Flatten FormControls safely from templateMasterControls
      const formControls = templateMasterControls?.flatMap((control) => {
        return control.FormControls ?? [];
      });
     // Use flatMap to flatten and filter in one step
    const addTitleObjects = templateMasterControls?.flatMap((controlGroup) => controlGroup || []) // Flatten DesignObject arrays
    .filter((formControl) => formControl.Title && formControl.Title.includes("Add")); // Filter by Title


    // Perform operations on filtered objects
    addTitleObjects.forEach((obj) => setAddBtnObj(obj)); // Apply your function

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
      //console.log("Btnresult", Btnresult);
      //setAddBtnObj(Btnresult);
  
      // Step 5: Set collection and fetch data if needed
      //console.log("formControls", formControls[0]?.CollectionName);
      if (formControls.length > 0) {
        setCollection(formControls[0].CollectionName);
        fetchCollection(formControls[0].CollectionName);
      }
  
    } catch (error) {
      //console.error("Error while filtering table data:", error);
    }
  }, [templateMasterControls, TableObjectId]); // Add dependencies
  
  const fetchCollection = async (dummy) => {
  //  alert("hi")
    //console.log("collection", collection); // Check if isAuthenticated is true
      try {
        const response = await fetch(
           process.env.REACT_APP_LOGIN_API_URL+`MPPCore/GetDocument?CollectionName=${dummy}`,
          {
            method: "GET",
            headers: {
              Authorization: "Bearer " + Token,
              "Content-Type": "application/json",
            }
          });
  
        if (!response.ok) {
          throw new Error(`Failed to fetch: ${response.statusText}`);
        }
  
        const data = await response.json();
        //console.log("setFilteredData",data)
        setFilteredData(data)
        setDeps(data)
      } catch (error) {
        //console.error("Error fetching sidebar data:", error);
      }
      // else {
      //   sessionStorage.clear();
      //   window.location.href = "/UserLogin";
      // }
    
  };

 
  const columns= tableObj?.Properties?.ColumnList.map((col) => {
    if (col.Column === "Actions" && col.ControlType === "Kebab") {
      // Handle dynamic "Actions" column with Kebab menu
      return {
        name: col.Column,
        width: "100px",
        selector: (row) => row[col.Type], // Select column data dynamically
        cell: (row) => {
          const actionItems = col.Type || []; // Get actions dynamically
          return (
            <PopupState variant="popover" popupId="demo-popup-menu">
              {(popupState) => (
                <>
                  <ButtonToolbar>
                    <BootstrapTooltip title="Menu">
                      <IconButton {...bindTrigger(popupState)}>
                        <FontAwesomeIcon
                          style={{ color: grey[900] }}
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
                            onClick={action.label === "Edit" ? () => handleEditClick(row) : action.label === "Review"  ? () =>  handleReviewClick (row): () => handleDeactive()}
                              // You can handle different actions dynamically here
                              // onClick={() => handleAction(action)}
                            >
                              {action.label === "Edit" && <EditIcon sx={{ color: blue[500] }} />}
                              {action.label === "Deactivate" && <HideSourceIcon sx={{ color: blue[500] }} />}
                              {action.label === "Review" && <ReviewsIcon sx={{ color: blue[500] }} />}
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
        width: '100px',
      };
    }

    // For other columns, return the column with dynamic properties

    // console.log("col.Type",col.Type)

    return {
      name: col.Column,

      //selector: (row) => row[col.Type], // Select column data dynamically
      selector: (row, index) => {
       // console.log("JSONData Row",row);
    const value=row[col.Type];
    //console.log("value",value);
    if(col.Type=="AutoNumber"){
      return index+1;
    }
   else if(value!=undefined){
      return value;
    }
    else{
      const result = findAttributeByKey(row, col.Type);
   
      return result;
    }
    
      },
       sortable: true,
       width: '180px', // Default width, can adjust based on column
     };
  });
  const findAttributeByKey = (obj, targetKey) => {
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
 

  //let addModalClose = () => setAddQMSForm(false);
  const addModalClose = () => {
    setAddQMSForm(false); 
    
  };
  const handleAddClick = () => {
    setAddQMSForm(true);
   setSelectedRowData([]);
   setReviewPage(false);
  };

  const handleEditClick = (rowData) => {
    setSelectedRowData(rowData);
    setAddQMSForm(true); // Show the form
    setReviewPage(false);
  };
  const handleReviewClick = (rowData) => {
    setSelectedRowData(rowData);
    setAddQMSForm(true); // Show the form
    setReviewPage(true);
  };
  const handleDeactive = ()=>{
    setESigModalShow(true)
  }
  let eSigModalClose = () => setESigModalShow(false);
  
  return (
    <div>
      <LoadingSpinner show={loadingSpinnerShow} />
      {/* <h4>{templateMasterControls[0].Title}</h4> */}
        {addQMSFormShow ? (
        <AllQMSForm show={addQMSFormShow}
        onHide={addModalClose} AddBtnObjValue={addBtnObj} CollectionName={collection}  rowData={selectedRowData} Token ={Token}  refreshcallback={fetchCollection(collection)} ReviewPage={reviewPage == true?reviewPage:false}/>
      ) : (
        
        <>
         <Modal.Header  style={{
      marginTop:"10px",
      border: "1px solid #ccc", // Outline border
      borderRadius: "8px",      // Rounded corners
      padding: "10px",          // Space inside the border
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
      backgroundColor: "rgb(188 229 229)", // Background color as a string
      color: "#666666",fontWeight: "normal",
    }}>
            <Modal.Title id="contained-modal-title-vcenter" style={{  color: "#666666",fontWeight: "normal", fontSize:"20px", fontStyle:"normal"}}>
            {templateMasterControls[0]?.Title}
            </Modal.Title>
            
          </Modal.Header>
  <div
    style={{
      border: "1px solid #ccc", // Outline border
      borderRadius: "8px",      // Rounded corners
      padding: "16px",          // Space inside the border
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Optional shadow
      backgroundColor: "#rgb(188 229 229)", // Background color
      marginTop:"10px"
    }}
  >
    <DataTable
     // title={templateMasterControls[0]?.Title}
      id="tblproductionblock"
      striped
      bordered
      table-striped
      columns={columns}
      data={filteredData}
      pagination
      fixedHeader
      fixedHeaderScrollHeight="400px"
      highlightOnHover
      paginationRowsPerPageOptions={[10, 25, 50, 100]}
      subHeader
      subHeaderComponent={
        <>
          <div style={{ width: "100%" }}>
            <div style={{ width: "75%", float: "left" }}>
              <input
                type="text"
                placeholder="Search here"
                className="inputcls"
                style={{ width: "34%" }}
                value={search}
                onChange={handleChange}
              />
            </div>
            
            {templateMasterControls[0]?.FormControls[0]?.FormControlName =="Button" && addBtnObj && (
              <div className="AddIcons">
                <Row>
                  <BootstrapTooltip
                    title="Add Template"
                    onClick={() => handleAddClick()}
                  >
                    <Button className="addbtn">
                      <AddIcon />
                    </Button>
                  </BootstrapTooltip>
                </Row>
              </div>
            )}
          </div>
        </>
      }
      subHeaderAlign="left"
    />
  </div>
</>

      )}
      
      {/* <ESignatureModal
                      show={eSigModalShow}
                      //parentcallback={handleCallback}
                      onHide={eSigModalClose}
                      activity={"activity"}
                      username={"username"}
                    /> */}

      <NotificationContainer />
    
    </div>
  );
};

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
export default connect(mapStateToProps, mapDispatchToProps)(QMSForm);
