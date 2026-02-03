import React, { useEffect,useState } from "react";
import { NotificationManager } from "react-notifications";
import { json } from "react-router-dom";




const fetchEmailTemplateMessage = async (
  EmailGetUrl,
  EmailGetMethod,
  EmailGetHeader = {},
  credentials,
  EmailGetBody
) => {
  const updatedHeaders = {
    ...EmailGetHeader,
    Authorization: `Bearer ${credentials?.token}`,
    "Content-Type": "application/json"
  };

  const fetchOptions = {
    method: EmailGetMethod,
    headers: updatedHeaders
  };

  if (EmailGetMethod?.toUpperCase() !== 'GET' && EmailGetMethod?.toUpperCase() !== 'HEAD') {
    fetchOptions.body = JSON.stringify(EmailGetBody);
  }

  try {
    const response = await fetch(EmailGetUrl, fetchOptions);

    if (!response.ok) {
      throw new Error(`Failed to fetch email template: ${response.status} ${response.statusText}`);
    }

    const responseData = await response.json();
    console.log("Mail template response:", responseData);
    return responseData;
  } catch (error) {
    console.error("Error fetching email template:", error);
    throw error;
  }
};

const fetchEmailTemplateTicket = async (
  baseUrl, // without query params
  EmailGetMethod,
  EmailGetHeader = {},
  credentials,
  TicketId,
  EmailGetBody
) => {
  const { token } = credentials;
  const EmailGetUrl = `${baseUrl}?TicketId=${TicketId}&CollectionName=History`;

  const updatedHeaders = {
    ...EmailGetHeader,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const fetchOptions = {
    method: EmailGetMethod,
    headers: updatedHeaders
  };

  if (
    EmailGetMethod?.toUpperCase() !== "GET" &&
    EmailGetMethod?.toUpperCase() !== "HEAD"
  ) {
    fetchOptions.body = JSON.stringify(EmailGetBody);
  }

  try {
    const response = await fetch(EmailGetUrl, fetchOptions);

    if (!response.ok) {
      throw new Error(
        `Failed to fetch email template: ${response.status} ${response.statusText}`
      );
    }

    const responseData = await response.json();
    console.log("Mail template response:", responseData);

    // ✅ Pick the latest update (last item in History array)
    const historyArr = responseData?.Activity?.History;
    return historyArr?.length ? historyArr[historyArr.length - 1] : null;
  
  } catch (error) {
    console.error("Error fetching email template:", error);
    throw error;
  }
};

 const fetchEmailList = async (statusEmailObject,updatedPayload,credentials) => {
    const { token,RoleId,CompanyInformationId } = credentials;
    const check = statusEmailObject[0].Check;
    const {Status} = updatedPayload;
    const IsDone = (check==Status.Status) ? 1:0; //status
        if (token) {
          try {
            const response = await fetch(
              `${process.env.REACT_APP_WEB_API_URL}User/GetEmailsByRoleId/${RoleId}/${CompanyInformationId}/${IsDone}`,
              {
                method: "GET",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              }
            );
    
            const data = await response.json();
    
            if (data.ObjectResult) {
              console.log("fetchEmailList",data.ObjectResult)
              return data.ObjectResult
            }
          } catch (error) {
            NotificationManager.error("Failed to fetch Get", "Company Information ");
          }
        } else {
          sessionStorage.clear();
          window.location.href = "/UserLogin";
        }
      };

const fetchToSendingData = async (EmailGetUrl, EmailGetMethod, EmailGetHeader, credentials,EmailGetBody,ObjectId) => {
  
  const url= process.env.REACT_APP_WEB_API_URL +`MPPCore/GetLicenseDetails/${ObjectId}`;
  //"https://7vwq347d3m.execute-api.ap-south-1.amazonaws.com/MPPCoreLicenseGatewayStage/gateway/MPPCore/GetLicenseDetails/"+ObjectId
  const updatedHeaders = {
    ...EmailGetHeader,
    Authorization: `Bearer ${credentials?.token}`,
    "Content-Type": "application/json",
  };
  const response = await fetch(url, {
    method: EmailGetMethod,
    headers: updatedHeaders,
    body: EmailGetBody
  },
);
  if (!response.ok) throw new Error(`Failed to fetch email template: ${response.statusText}`);
  //console.log("mail sending response.json",response.json);
  return response.json();
};

const fetchToEmail = async (emailApiUrl, credentials) => {
    const headers = {
      Authorization: `Bearer ${credentials?.token}`,
      "Content-Type": "application/json",
    };
  
    const response = await fetch(emailApiUrl, {
      method: "GET",
      headers: headers,
    });
  
    if (!response.ok) {
      throw new Error(`Failed to fetch toEmail: ${response.statusText}`);
    }
  
    const data = await response.json();
    // Extracting the email from the response (assuming the response is an array)
    const toEmail = data[0]; // Use the first email or a default if not available
    //const toEmail = "lavanya.kumar@pragvastechnologies.com";
    return toEmail;
  };
  

const postEmailData = async (getUrl, getMethod, getHeader, postData, credentials) => {
  // console.group("📤 Sending Email - Debug Info");
  // console.log("✅ getUrl:", getUrl);
  // console.log("✅ getMethod:", getMethod);
  // console.log("✅ getHeader:", getHeader);
  // console.log("✅ postData (FormData):",postData);

  const updatedHeaders = {
    Authorization: `Bearer ${credentials?.token}`
   // "Content-Type": "application/json",
  };
  const response = await fetch(getUrl, {
    method: getMethod,
    headers: updatedHeaders,
    body: postData//JSON.stringify(postData),
  });
  if (!response.ok) throw new Error(`Failed to send email data: ${response.statusText}`);
  return response;
};



const EmailNotification = ({
  statusEmailObject,
  updatedPayload,
  credentials,
  collectionName,
  itslicense,
  ObjectId,
  resultMessage,
  onHide,TicketId
}) => {


  useEffect(() => {
    const handleEmailNotification = async () => {
      //alert("hi email");
      //console.log("statusEmailObject",statusEmailObject);
      if (statusEmailObject && statusEmailObject.length > 0) {
        //console.log("statusEmailObject.length",statusEmailObject.length);
        const statusObj = statusEmailObject[0]?.["Notification Service"];
        if (!statusObj) {
          return;
        }
        const { NotificationObjcet } = statusObj;

        if (NotificationObjcet) {
          const { EmailSkeleton,GetSendingDetails, DataSource } = NotificationObjcet;
          const EMailTemplate = NotificationObjcet["EMail Template"];
          const APIIntegration = DataSource["API Integration"];
          const SendingDetails=NotificationObjcet["GetSendingDetails"];

          // console.log("mail EMailTemplate",EMailTemplate);
          // console.log("mail APIIntegration",APIIntegration);
          // console.log("mail SendingDetails",SendingDetails);
          
          if (EMailTemplate) {

            const sendingEmailGetUrl = (itslicense == true && SendingDetails) ? SendingDetails["API Action"][0]["Request URL"]:"";
            const sendingEmailGetMethod = (itslicense == true && SendingDetails) ? SendingDetails["API Action"][0]["Request Method"]:"";
            const sendingEmailGetHeader = (itslicense == true && SendingDetails) ? SendingDetails["API Action"][0]["Request Header"]:"";

            const sendingEmailGetBody = null;

            // console.log("mail itslicense",itslicense);
            const emailSendingData = (itslicense == true && SendingDetails) ? await fetchToSendingData(sendingEmailGetUrl, sendingEmailGetMethod, sendingEmailGetHeader, credentials,sendingEmailGetBody,ObjectId) :"";
            //console.log("EmailNotification Mail emailSendingData",emailSendingData);


            try {
              const EmailGetUrl = EmailSkeleton["API Action"][0]["Request URL"];
              const EmailGetMethod = EmailSkeleton["API Action"][0]["Request Method"];
              const EmailGetHeader = EmailSkeleton["API Action"][0]["Request Header"];
              const formattedCompanyName = (emailSendingData?.Company_Name || "").replace(/\s+/g, "_");
              // console.log("mail formattedCompanyName",formattedCompanyName);
              // console.log("mail itslicense",itslicense,"emailSendingData ",emailSendingData);

              var emailData=null;
              var CCemailIdList=null;
              if(itslicense == true && emailSendingData)
              {
                //alert("hi entered in body");
              const EmailGetBody = {
                "key": "Base64LICFile",
                "jsonData": JSON.stringify(emailSendingData),
                "companyName": formattedCompanyName
                                         };

                                         //console.log("EmailNotification mail EmailGetBody",EmailGetBody);

               emailData = await fetchEmailTemplateMessage(EmailGetUrl, EmailGetMethod, EmailGetHeader, credentials,EmailGetBody);
              }
              else{
                 emailData = TicketId ? await fetchEmailTemplateTicket(EmailGetUrl, EmailGetMethod, EmailGetHeader, credentials,TicketId,null) : await fetchEmailTemplateMessage(EmailGetUrl, EmailGetMethod, EmailGetHeader, credentials,null);
                 CCemailIdList = TicketId ? await fetchEmailList(statusEmailObject,updatedPayload,credentials):null
              }
              
              if(itslicense==false){
              let messageTemplate = emailData?.InBuildWordProcessorTemplateBase64string || "";
              messageTemplate = atob(messageTemplate);

              const replacePlaceholders = (template, payload) => {
                return template.replace(/{([^}]+)}/g, (match, path) => {
                  const keys = path.split(".");
                  let value = payload;
                  for (const key of keys) {
                    if (value && key in value) {
                      value = value[key];
                    } else {
                      return match;
                    }
                  }
                  return value;
                });
              };
            

              const ProcessedMessage = replacePlaceholders(messageTemplate, updatedPayload);
            
              
             
               //const emailApiUrl = process.env.REACT_APP_WEB_API_URL +`MPPCore/GetEmailIds?ActivityTypeId=${updatedPayload?.ActivityTypes[" id"]}&RoleId=${credentials?.RoleId}`;
              
               //const emailDataResponse = await fetchToEmail(emailApiUrl, credentials);
              // console.log("Mail emailDataResponse",emailDataResponse);
              }
            
              
              if (APIIntegration) {

                if(emailData.base64Result){
               // console.log("mail emailData.base64Result",emailData.base64Result);
                const blob = new Blob([emailData.base64Result], { type: "application/octet-stream" });
                 const fileName=formattedCompanyName+"_license.lic";
                // Convert Blob to File
                const file = new File([blob], fileName, { type: "application/octet-stream" });
                const postData = new FormData();

                const ProductName=emailSendingData?.Products?.Product_Name;
                const companyName="Pragvas Technologies LLP";
                const customerName=emailSendingData?.Recipient_Name;
                const ClientCompanyName=emailSendingData?.Company_Name;
                const LicenseKey=emailSendingData?.License_Key;
                const LicenseNumber=emailSendingData?.License_Number;
                // const productNames = emailSendingData?.Products
                //   ?.map(p => p?.ProductName?.Product_Name)   // safely pick Product_Name
                //   .filter(Boolean)                           // remove null/undefined
                //   .join(", ");                               // join with commas
                const productNames=emailSendingData?.Products?.Product_Name;
                const Subjectdata = "Your License File for " + productNames;


const mailbodymessage=`<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 8px;
            background-color: #f9f9f9;
        }
        .footer {
            margin-top: 20px;
            font-size: 14px;
            color: #555;
        }
    </style>
</head>
<body>
    <div className="container">
        <p>Dear ${customerName},</p>

        <p>Please find attached the license file for the <strong>${productNames}</strong>.</p>

        <p>To proceed with the activation, kindly get in touch with us. Our team will assist you in completing the activation process and ensuring you have full access to all features.</p>

        <p>Please find the license details below:</p>

                 <p>1) <strong>License Key:</strong> ${LicenseKey}</p>
                 
                 <p>2) <strong>License Number: </strong>${LicenseNumber}</p>
                 
                 <p>3) <strong>Company Name: </strong>${ClientCompanyName}</p>

          <p>If you have any questions or need additional support, feel free to reach out. We're here to help.</p>

          <p>Thank you for choosing Pragvas Technologies LLP. We truly value your partnership.</p>

        <p className="footer">
            Best regards,<br>
            <strong>License Management Team</strong><br>
            <strong>Pragvas Technologies LLP</strong>
        </p>
    </div>
</body>
</html>
`;

                  
                postData.append("attachments", file);
                 // postData.append("ToEmail",emailSendingData.Recipient_Email );
                postData.append("ToEmail",credentials?.EmailAddress);
                postData.append("ToCC", "Mubarak.r@pragvastechnologies.com");
                postData.append("Subject",Subjectdata);
                postData.append("Message", mailbodymessage);
               // postData.append("failureReason", "");
                //postData.append("status", "done");
                const getUrl = DataSource["API Action"][0]["Request URL"];
                const getMethod = DataSource["API Action"][0]["Request Method"];
                const getHeader = DataSource["API Action"][0]["Request Header"];
                
              
                const postResult = await postEmailData(getUrl, getMethod, getHeader, postData, credentials);

              
                // Trigger success notification after successful API call
                NotificationManager.success("Licene file sent successfully", "License Generator");
               
                onHide();
                
                }
              else{
  
                 let messageTemplate = emailData?.InBuildWordProcessorTemplateBase64string || "";
              messageTemplate = atob(messageTemplate);

              const replacePlaceholders = (template, payload) => {
                return template.replace(/{([^}]+)}/g, (match, path) => {
                  const keys = path.split(".");
                  let value = payload;
                  for (const key of keys) {
                    if (value && key in value) {
                      value = value[key];
                    } else {
                      return match;
                    }
                  }
                  return value;
                });
              };
            

             const Base64Message = replacePlaceholders(messageTemplate, updatedPayload);
             const getStatusFromAction = (action = "") => {
        const match = action.match(/Status\s+(.+)/i);
        if (match) {
          return match[1].replace("=>", "&#x2192;");
        }
        return action;
      };

           const StaticMessage = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f4f5f7;
      margin: 0;
      padding: 20px;
      color: #172b4d;
    }
    .container {
      max-width: 650px;
      margin: auto;
      background: #ffffff;
      border-radius: 6px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
      padding: 20px 30px;
      border: 1px solid #dfe1e6;
    }
    .actor {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #0052cc;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      margin-right: 10px;
    }
    .actor-text {
      font-size: 14px;
    }
    .issue-header {
      border-left: 4px solid #0052cc;
      padding-left: 10px;
      margin-bottom: 20px;
    }
    .issue-header h3 {
      margin: 0;
      font-size: 16px;
      color: #0052cc;
    }
    .issue-header p {
      margin: 2px 0 0;
      font-size: 13px;
      color: #344563;
    }
    .details {
      border-collapse: collapse;
      width: 100%;
      margin-bottom: 20px;
    }
    .details td {
      padding: 6px 8px;
      border-bottom: 1px solid #f0f0f0;
      font-size: 14px;
    }
    .details td.label {
      font-weight: bold;
      width: 35%;
      color: #172b4d;
    }
    .button {
      display: inline-block;
      background: #0052cc;
      color: white !important;
      text-decoration: none;
      padding: 10px 16px;
      border-radius: 3px;
      font-size: 14px;
      font-weight: bold;
    }
    .footer {
      margin-top: 30px;
      font-size: 12px;
      color: #6b778c;
      border-top: 1px solid #dfe1e6;
      padding-top: 12px;
      text-align: center;
    }
    .footer a {
      color: #0052cc;
      text-decoration: none;
      margin: 0 8px;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Actor Row -->
    <!-- Actor Row -->
<div class="actor" style="display:flex; align-items:center; margin-bottom:16px;">
  <div 
    style="
      width:36px; 
      height:36px; 
      border-radius:50%; 
      background:#0052cc; 
      color:#ffffff; 
      display:inline-block; 
      text-align:center; 
      line-height:36px; 
      font-weight:bold; 
      font-size:14px; 
      margin-right:10px;
    ">
    ${(credentials.UserName || "U").charAt(0).toUpperCase()}
  </div>
  <div class="actor-text" style="font-size:14px;">
    <strong>${credentials.UserName}</strong> ${emailData?.action} <br>
    <small>${new Date(emailData?.UserInfo?.Datetime).toLocaleString()}</small>
  </div>
</div>


    <!-- Issue Header -->
    <div class="issue-header">
      <h3>📄 Ticket Management System / ${emailData?.TicketId || "N/A"}</h3>
      <p>${emailData?.TicketName || "No Ticket Name"}</p>
    </div>

    <!-- Details Table -->
    <table class="details">
      <tr>
        <td class="label">Ticket Number</td>
        <td>${emailData?.TicketId || "N/A"}</td>
      </tr>
      <tr>
        <td class="label">Ticket Name</td>
        <td>${emailData?.TicketName || "N/A"}</td>
      </tr>
      <tr>
        <td class="label">Description</td>
        <td>${emailData?.Description || "No Description"}</td>
      </tr>
      <tr>
        <td class="label">Company Name</td>
        <td>${"Pragvas Technologies LLP"}</td>
      </tr>
     <tr>
    <td class="label">Status</td>
    <td>${getStatusFromAction(emailData?.action) || "N/A"}</td>
  </tr>

    </table>

    <!-- CTA Button -->
<p>
  <a href="http://localhost:3004/TicketInformation" class="button">
    View Ticket
  </a>
</p>



    <!-- Footer -->
    <div class="footer">
      <p>
        Get ticket updates on your phone! <br>
        <a href="#">Manage Notifications</a> • 
        <a href="#">Give Feedback</a> • 
        <a href="#">Privacy Policy</a>
      </p>
    </div>
  </div>
</body>
</html>`;
const ProcessedMessage  = TicketId ? StaticMessage:Base64Message
                const postData = new FormData();
                // CCemailIdList = { Email: "a@x.com;b@y.com;c@z.com;" }
                let ccEmails = "";
                if (CCemailIdList?.Email) {
                  // remove trailing ; and trim
                  ccEmails = CCemailIdList.Email.replace(/;$/, "").trim();
                }

                //  postData.append("attachments", file);
                 //  postData.append("ToEmail",emailSendingData.Recipient_Email );

                 postData.append("ToEmail",credentials?.EmailAddress);
                 postData.append("ToCC", TicketId ? ccEmails : "sales@pragvastechnologies.com");
                 postData.append("Subject",TicketId? `[TMS] (${emailData?.TicketId}) ${emailData?.action}`: updatedPayload?.Status);
                 postData.append("Message", ProcessedMessage);
                 postData.append("status", updatedPayload?.Status);
               
                const getUrl = DataSource["API Action"][0]["Request URL"];
                const getMethod = DataSource["API Action"][0]["Request Method"];
                const getHeader = DataSource["API Action"][0]["Request Header"];
                
                if(updatedPayload?.Status!="Incomplete")
                {
                const postResult = await postEmailData(getUrl, getMethod, getHeader, postData, credentials);
                
                //console.log("POST API Response: ", postResult);
                }
                // Trigger success notification after successful API call
                NotificationManager.success("Mail send successfully", `${collectionName}`);
                // ✅ Reload the window after success
                // window.location.reload();
              }
              }
            } catch (error) {
              console.error("Error in API calls: ", error);
            }
          }
        } else {
          console.error("NotificationObject is missing or undefined.");
        }
      } else {
        console.error("statusEmailObject is not in the correct format.");
      }
    };

    handleEmailNotification();
  }, [statusEmailObject, collectionName, resultMessage, updatedPayload, credentials,itslicense,ObjectId]);

  return null;
};

// itslicense,
// ObjectId,
// onHide,

export default EmailNotification;
