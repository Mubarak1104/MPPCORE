// import React from "react";
// import "./QMSHeader.css";

// const QMSHeader = ({Main }) => {
//   return (
//     <header className="header">
//       <h3>{Main}</h3>
//       <div className="header-icons">
//         <button>Settings</button>
//         <button>User</button>
//       </div>
//     </header>
//   );
// };

// export default QMSHeader;
import React from "react";
import "./QMSHeader.css";
const QMSHeader = ({ selectedTitle, selectedSubtitle }) => {
  return (
    <div className="header">
      <h2>{selectedTitle} &gt; {selectedSubtitle}</h2>
    </div>
  );
};

export default QMSHeader;

const SidebarAllData =[
  {
      "_id": "674811a2e95cca27c0bc55d9",
      "MPPProduct": {
          "ObjectId": "ObjectId('673dd6e664243110fecb8581')",
          "MPPProductCode": "E-Log",
          "MPPProductName": "Electronic Log",
          "MPProductTemplateName": "E-Log Templates",
          "NavigationURL": null,
          "TemplateGroup": [
              {
                  "ObjectId": "ObjectId('673dd5d064243110fecb8580')",
                  "TemplateGroupName": "Masters",
                  "Template": [
                      {
                          "TemplateName": "Production Area",
                          "Description": "Production Area Master Pages Design",
                          "IsActive": true,
                          "TemplateStatus": {
                              "ObjectId": "ObjectId('673ebd2ea9ed0ce6394dfc77')",
                              "TemplateStatus": "Published"
                          },
                          "TemplateRoleAssigned": {
                              "Roles": [
                                  {
                                      "RoleId": 1,
                                      "RoleName": "Admin"
                                  }
                              ],
                              "UserList": [
                                  {
                                      "UserId": 2,
                                      "UserName": "Veena",
                                      "FirstName": "Veena",
                                      "LastName": "B R",
                                      "EmailId": "veena.br@pragvastechnologies.com",
                                      "PhoneNumber": "8904370676",
                                      "EMP Code": "10002"
                                  },
                                  
                              ]
                          },
                          "TemplateSection": [
                              {
                                  "TemplateSectionName": "Initiator",
                                  "TemplateSectionAccess": {
                                      "Roles": [
                                          {
                                              "RoleId": 1,
                                              "RoleName": "Admin"
                                          }
                                      ],
                                      "UserList": [
                                          {
                                              "UserId": 2,
                                              "UserName": "Veena",
                                              "FirstName": "Veena",
                                              "LastName": "B R",
                                              "EmailId": "veena.br@pragvastechnologies.com",
                                              "PhoneNumber": "8904370676",
                                              "EMP Code": "10002"
                                          },
                                         
                                      ]
                                  },
                                  "TemplateFlow": [
                                      {
                                          "ObjectId": "ObjectId('67400d5e6cddde7a7aecc8fb')",
                                          "TemplateControls": {
                                              "ControlName": "Oval"
                                          },
                                          "TextName": "Start",
                                          "SequenceNumber": 1
                                      },
                                      {
                                          "TemplateControls": {
                                              "ObjectId": "ObjectId('673ece34587689a925e42674')",
                                              "ControlName": "Down Arrow"
                                          },
                                          "TextName": "",
                                          "SequenceNumber": 2
                                      },
                                      {
                                          "TemplateControls": {
                                              "ObjectId": "ObjectId('67403dad1f52051fbbb3dc9e')",
                                              "ControlName": "Parallelogram"
                                          },
                                          "TextName": "Production Area",
                                          "SequenceNumber": 3,
                                          "TemplateMasterControls": [
                                              {
                                                  "DesignObject": [
                                                      {
                                                          "DisplayOrder": {
                                                              "RowNum": "2",
                                                              "ColNum": "1"
                                                          },
                                                          "Title": "Production Area List",
                                                          "NavigationURL": "ProductionAreaList",
                                                          "FormControlOrder": 1,
                                                          "FormControls": [
                                                              {
                                                                  "ObjectId": "ObjectId('673ec6f4587689a925e42667')",
                                                                  "FormControlName": "Table",
                                                                  "CollectionName": "Production Area",
                                                                  "FieldControlOrder": 1,
                                                                  "Properties": {
                                                                      "ColumnList": [
                                                                          {
                                                                              "Column": "S.No",
                                                                              "Type": "AutoNumber"
                                                                          },
                                                                          {
                                                                              "Column": "Add Production Area",
                                                                              "Type": "Area Name"
                                                                          },
                                                                          {
                                                                              "Column": "Area Code",
                                                                              "Type": "Area Code"
                                                                          },
                                                                          {
                                                                              "Column": "Actions",
                                                                              "ControlType": "Kebab",
                                                                              "Type": [
                                                                                  {
                                                                                      "label": "Edit",
                                                                                      "Action": {
                                                                                          "NavigationObject": {
                                                                                              "NavigateDataObject": "row.Object",
                                                                                              "NavigatetoForm": "Add Production Area",
                                                                                              "NavigationToURL": "AddProductionArea"
                                                                                          },
                                                                                          "ActivityObject": {
                                                                                              "Activity": "Update Production Area",
                                                                                              "UserId": "Logged in UserId",
                                                                                              "UserName": "Logged UserName",
                                                                                              "Role": "Logged Role"
                                                                                          }
                                                                                      }
                                                                                  },
                                                                                  {
                                                                                      "label": "Deactivate",
                                                                                      "Action": {
                                                                                          "NavigationObject": {
                                                                                              "NavigateDataObject": "row.Object",
                                                                                              "NavigatetoForm": "Production Area List",
                                                                                              "NavigationToURL": "ProductionAreaList"
                                                                                          },
                                                                                          "ActivityObject": {
                                                                                              "Activity": "Deactivate Production Area",
                                                                                              "UserId": "Logged in UserId",
                                                                                              "UserName": "Logged UserName",
                                                                                              "Role": "Logged Role"
                                                                                          }
                                                                                      }
                                                                                  }
                                                                              ]
                                                                          }
                                                                      ]
                                                                  }
                                                              },
                                                              {
                                                                  "DisplayOrder": {
                                                                      "RowNum": "1",
                                                                      "ColNum": "1"
                                                                  },
                                                                  "Title": "Add Production Area",
                                                                  "NavigationURL": "AddProductionArea",
                                                                  "FormControlOrder": 2,
                                                                  "FormControls": [
                                                                      {
                                                                          "ObjectId": "ObjectId('673f0051587689a925e42676')",
                                                                          "FormControlName": "TextBox",
                                                                          "FieldControlOrder": 1,
                                                                          "Properties": {
                                                                              "Description": "Area Name",
                                                                              "Values": null,
                                                                              "Validations": {
                                                                                  "Required": true,
                                                                                  "Minlength": 3,
                                                                                  "Maxlength": 30
                                                                              }
                                                                          }
                                                                      },
                                                                      {
                                                                          "ObjectId": "ObjectId('673f0051587689a925e42676')",
                                                                          "FormControlName": "TextBox",
                                                                          "FieldControlOrder": 2,
                                                                          "Properties": {
                                                                              "Description": "Area Code",
                                                                              "Values": null,
                                                                              "Validations": {
                                                                                  "Required": true,
                                                                                  "Minlength": 3,
                                                                                  "Maxlength": 30
                                                                              }
                                                                          }
                                                                      },
                                                                      {
                                                                          "ObjectId": "ObjectId('673ec7b9587689a925e4266a')",
                                                                          "FormControlName": "Button",
                                                                          "FieldControlOrder": 3,
                                                                          "Properties": {
                                                                              "Description": "Submit",
                                                                              "ToolTipText": "Submit",
                                                                              "Action": {
                                                                                  "ObjectId": "ObjectId('673ec708587689a925e42668')",
                                                                                  "NavigateToObject": "ObjectId E sig",
                                                                                  "Object": {
                                                                                      "ActivityObject": {
                                                                                          "Activity": "Add Production Area",
                                                                                          "UserId": "Logged in UserId",
                                                                                          "UserName": "Logged UserName",
                                                                                          "Role": "Logged Role"
                                                                                      },
                                                                                      "OnSubmitSuccess": {
                                                                                          "NavigationObject": {
                                                                                              "NavigateObject": "",
                                                                                              "NavigatetoForm": "Production Area List",
                                                                                              "NavigationToURL": "ProductionAreaList"
                                                                                          }
                                                                                      }
                                                                                  }
                                                                              }
                                                                          }
                                                                      },
                                                                      {
                                                                          "ObjectId": "ObjectId('673ec7b9587689a925e4266a')",
                                                                          "FormControlName": "Button",
                                                                          "FieldControlOrder": 4,
                                                                          "Properties": {
                                                                              "Description": "Cancel",
                                                                              "ToolTipText": "Cancel",
                                                                              "Action": {
                                                                                  "Navigation": {
                                                                                      "NavigateObject": "",
                                                                                      "NavigatetoForm": "Production Area List",
                                                                                      "NavigationToURL": "ProductionAreaList"
                                                                                  }
                                                                              }
                                                                          }
                                                                      }
                                                                  ]
                                                              }
                                                          ]
                                                      }
                                                  ]
                                              }
                                          ]
                                      },
                                      {
                                          "TemplateControls": {
                                              "ObjectId": "ObjectId('673ece34587689a925e42674')",
                                              "ControlName": "Down Arrow"
                                          },
                                          "TextName": "",
                                          "SequenceNumber": 4
                                      },
                                      {
                                          "TemplateControls": {
                                              "ObjectId": "ObjectId('673ecde4587689a925e4266e')",
                                              "ControlName": "Rectangle"
                                          },
                                          "TextName": "End",
                                          "SequenceNumber": 5
                                      }
                                  ]
                              }
                          ]
                      },
                      
                  ]
              },
             
          ]
      }
  }
]
 