import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import moment from "moment";
import html2pdf from "html2pdf.js";
import { Form, Col, Row, Button, ButtonToolbar, Modal } from "react-bootstrap";
import LoadingSpinner from "../../LoadingSpinner/LoadingSpinner";
import { ContentPasteSearchOutlined } from "@mui/icons-material";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";

const ReportLoader = ({
  show,
  onHide,
  reportLoaderData,
  token,userName,
  formValues,
}) => {
  const [reportData, setReportData] = useState(null);
  const [htmlTemplate, sethtmlTemplate] = useState(null);
  const [dataSource, setdataSource] = useState([]);
  const [KeyColumnsListCount, setKeyColumnsListCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [html, setHtml] = useState("");
  const productCode = sessionStorage.getItem("MPPProductCode");
  // Dynamic function to process API Action and fetch data
  const fetchReportSkeleton = async (apiAction) => {
    try {
      //console.log("fetchReportData invoked with:", apiAction);
      const {
        "Request URL": requestUrl,
        "Request Method": method,
        "Request Body": body,
        "Request Header": headers, // Get the headers from the API action
      } = apiAction;

      // Dynamically pass the Authorization header and other headers
      const updatedHeaders = {
        ...headers, // Spread other headers if any
        Authorization: `Bearer ${token}`, // Ensure the token is included dynamically
        "Content-Type": "application/json", // Make sure Content-Type is set
      };

   
      const response = await fetch(requestUrl, {
        method,
        headers: updatedHeaders, // Use the dynamically constructed headers
        body: body ? JSON.stringify(body) : null,
      });

      if (!response.ok) {
        NotificationManager.error(
          "InBuildWord Processor Template Base64string is Failed",
          "Report Loader"
        );
      }

      const data = await response.json();
    

      if (data) {
        //const decodedHTML = atob(data.InBuildWordProcessorTemplateBase64string);
        sethtmlTemplate(data.InBuildWordProcessorTemplateBase64string); // Set the HTML template data
      }
    } catch (error) {
      console.error("Error fetching report data:", error);
      throw error;
    }
  };

  const fetchDataSource = async (apiAction, CollectionName) => {
    //console.log("htmlTemplate data=", apiAction)

    if (htmlTemplate) {
      try {
        //console.log("fetchReportData invoked with:", apiAction);
        const {
          "Request URL": requestUrl,
          "Request Method": method,
          "Request Body": body,
          "Request Header": headers,
        } = apiAction;

        let processedTemplate = atob(htmlTemplate);

        const regex = /\{(.*?)\}/g;
        let KeyColumnsList = [];

        processedTemplate.replace(regex, (match, content) => {
          KeyColumnsList.push(content); // Store the content inside the brackets
          return match;
        });
        setKeyColumnsListCount(KeyColumnsList.length);
       
        const addHours = (dateString, hoursToAdd, isStart) => {
          if (!dateString) {
            console.error("Invalid date string provided.");
            return null;
          }
        
          try {
            // Append default time if only date is provided
            if (!dateString.includes(" ")) {
              dateString += isStart ? " 00:00:01" : " 23:59:59";
            }
        
            // Split into date and time parts
            const [datePart, timePart] = dateString.split(" ");
            const [day, month, year] = datePart.split("/").map(Number);
            const [hours, minutes, seconds] = timePart.split(":").map(Number);
        
            // Create a Date object
            const date = new Date(year, month - 1, day, hours, minutes, seconds);
        
            // Add hours
            date.setHours(date.getHours() + hoursToAdd);
        
            // Manually format back to "dd/MM/yyyy HH:mm:ss"
            const formattedDate = `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
        
            return formattedDate;
          } catch (error) {
            console.error("Error processing date:", error.message);
            return null;
          }
        };
        
        const requestBody = {
          DynamicCollectionName: CollectionName,
          AdditionalFilters: {
            "ActivityTypes.Activity Type":
              formValues?.Activity_Types.Activity_Type,
            // "Start Datetime": addHours(formValues?.Date_Range.StartDate, 6), // True indicates it's a start datetime
            // "End Datetime": addHours(formValues?.Date_Range.EndDate, 6), // False indicates it's an end datetime

            "Start Datetime": addHours(formValues?.Date_Range.StartDate, 0, true),  // 12:00:00.001 AM
            "End Datetime": addHours(formValues?.Date_Range.EndDate, 0, false),  // 11:59:59.999 PM
          },
          KeyColumns: KeyColumnsList,
        };
        const response = await fetch(requestUrl, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody), // Serialize the body to JSON
        });

         // Perform API request
      let resultMessage = "";
        const responseData = await response.json();
        setdataSource(responseData);
        resultMessage = responseData.message;
        if (responseData.statusCode === 1) {
        setdataSource(responseData.results);
       }else if (responseData.statusCode === 0) {
          NotificationManager.warning(resultMessage, "Report Loader");
        }
      } catch (error) {
        //NotificationManager.error( "Failed to fetch data", "Report Loader");
        // console.error("Error fetching report data:", error);
        throw error;
      }
    }
  };

  useEffect(() => {
    //console.log("reder here ");
    if (htmlTemplate) {
      const fetchData = async () => {
        setLoading(true); // Show loading spinner
        const { ReportSkeleton, DataSource } = reportLoaderData;

        try {
          if (DataSource?.["API Action"]?.length > 0) {
            // Fetch data for all DataSource API Actions
            const dataSourceResults = await Promise.all(
              DataSource["API Action"].map((apiAction) =>
                fetchDataSource(apiAction, DataSource.CollectionName)
              )
            );

            // Combine the fetched data into a structured format
            const dataSourceData = dataSourceResults.reduce(
              (acc, result, index) => {
                acc[`DataSourceAPIAction_${index + 1}`] = result;
                return acc;
              },
              {}
            );

            // Update the report data state
            setReportData((prevData) => ({
              ...prevData,
              ...dataSourceData,
            }));
          }
        } catch (err) {
          // NotificationManager.error( "Failed to fetch data", "Report Loader");
          // console.error("Error in fetchData:", err);
          // setError(`Failed to fetch data: ${err.message}`);
        } finally {
          setLoading(false); // Hide loading spinner
        }
      };

      fetchData();
    }
  }, [htmlTemplate, formValues]); //, // Add dependencies

  useEffect(() => {
    const fetchData = async () => {
      if (show && reportLoaderData) {
        try {
          setLoading(true); // Show loading spinner or message
          const { ReportSkeleton, DataSource } = reportLoaderData;
        

          // Fetch data for ReportSkeleton API Actions
          if (ReportSkeleton?.["API Action"]?.length > 0) {
           
            const apiResults = await Promise.all(
              ReportSkeleton["API Action"].map((apiAction) =>
                fetchReportSkeleton(apiAction)
              )
            );

            // Combine the fetched data into a single object
            const combinedData = apiResults.reduce((acc, result, index) => {
              acc[`APIAction_${index + 1}`] = result;
              return acc;
            }, {});

            // Store the combined data into state
            setReportData(combinedData);
          }
        } catch (err) {
          //NotificationManager.error( "Failed to fetch data", "Report Loader");
          // console.error("Error in fetchData:", err);
          // setError(`Failed to fetch data: ${err.message}`);
        } finally {
          setLoading(false); // Hide loading spinner
        }
      }
    };

    fetchData();
  }, [show, reportLoaderData, formValues]); // Re-run when 'show' or 'reportLoaderData' change

  // const handleDownloadPdf = () => {
  //   const doc = new jsPDF("p", "mm", "a4");
  //   //console.log("KeyColumnsListCount", KeyColumnsListCount);
  //   // Get content to be converted
  //   const content = document.getElementById("Divhtmldesign").innerHTML;
  //   const size = KeyColumnsListCount >= 16 ? "A0" : "A4";
  //   const orientation = KeyColumnsListCount >= 6 ? "landscape" : "portrait";
  //   const options = {
  //     margin: [10, 10, 10, 10], // Margins: top, right, bottom, left
  //     filename: "AEU_Log_Report.pdf", // File name
  //     html2canvas: { scale: 1 }, // Scale for better clarity
  //     jsPDF: { unit: "mm", format: size, orientation: orientation },
  //   };

  //   html2pdf().from(content).set(options).save();
  // };

const handleDownloadPdf = () => {
  const content = document.getElementById("Divhtmldesign").innerHTML;
  const size = KeyColumnsListCount >= 16 ? "A0" : "A4";
  const orientation = KeyColumnsListCount >= 6 ? "landscape" : "portrait";

  const options = {
    margin: [10, 10, 10, 10],
    filename: "AEU_Log_Report.pdf",
    html2canvas: { scale: 1 },
    jsPDF: { unit: "mm", format: size, orientation: orientation },
  };

  html2pdf()
    .from(content)
    .set(options)
    .toPdf()
    .get("pdf")
    .then((pdf) => {
      const totalPages = pdf.internal.getNumberOfPages();
      const pageSize = pdf.internal.pageSize;
      const pageWidth = pageSize.getWidth();
      const pageHeight = pageSize.getHeight();
      const downloadUsername =userName; // Replace with dynamic value
      const DownloadDate = new Date().toLocaleString("en-GB");

     for (let i = 1; i <= totalPages; i++) {
  pdf.setPage(i);

  // Adjust Y position to move everything upward
  const footerTop = pageHeight - 22; // Line position
  const textStart = footerTop + 4;   // Start text a bit below the line

  // Draw horizontal line
  pdf.setDrawColor(0);
  pdf.setLineWidth(0.2);
  pdf.line(10, footerTop, pageWidth - 10, footerTop);

  // Footer content
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(`Downloaded by : ${downloadUsername}`, 13, textStart);
  pdf.text(`Downloaded on : ${DownloadDate}`, 13, textStart + 5);
  pdf.text(`Powered by : ${productCode}`, 13, textStart + 10);
  pdf.text(`Page No. : ${i} of ${totalPages}`, pageWidth - 45, textStart + 5);
}

    })
    .save();
};


  // if (loading) return <LoadingSpinner  show={loading}/>;
  // if (error) return <div>Error: {error}</div>;

  
  function checkCurlyBracesInTable(table) {
    let placeholdercnt = 0;
    //console.log("table chk",table);
    if (table != undefined) {
      const rows = table.rows;

      // Loop through each row and cell
      for (let i = 0; i < rows.length; i++) {
        const cells = rows[i].cells;

        for (let j = 0; j < cells.length; j++) {
          const cellContent = cells[j].innerText;

          // Check if cell contains curly braces using regex
          if (/\{.*?\}/.test(cellContent)) {
            placeholdercnt = placeholdercnt + 1;
          }
        }
      }
    }
    return placeholdercnt;
  }

  function bindDataToTable(template, dataSource) {
    let processedTemplate = atob(template);
    const parser = new DOMParser();
    const docparagrap = parser.parseFromString(processedTemplate, "text/html");
    const regex = /\{(.*?)\}/g;

    const paragraphs = docparagrap.querySelectorAll("p");
    const results = [];

    // Regular Expression to match text inside {}
    // Iterate through each <p> tag

    // console.log("table hi this is table 2");
    const UpdatedHTML = processedTemplate.replace(regex, (match, content) => {
      // console.log("table hi this is table 3");
      if (content == "@ActivityTypes.Activity Type") {
        return formValues?.Activity_Types?.Activity_Type;
      } else if (content == "@Start Datetime") {
        return formValues?.Date_Range.StartDate;
      } else if (content == "@End Datetime") {
        return formValues?.Date_Range.EndDate;
      }

      return `{${content}}`; // Replace with desired value or format
      //return `${content}`; // Replace with desired value or format
    });

    const doc = parser.parseFromString(UpdatedHTML, "text/html");
    //let tables = document.querySelectorAll('table');
    let tables = doc.querySelectorAll("table");
    tables.forEach((tbl, index) => {
      const tbody = doc.querySelectorAll("tbody")[index];
      const table = doc.querySelectorAll("table")[index]; // Select the table

      let PlaceHolderCount = checkCurlyBracesInTable(table);
      if (PlaceHolderCount > 0) {
        //checking the placeholder count if there that time data source will use
        const templateRow = tbody.innerHTML;
        let newTbody = document.createElement("tbody");
        const oldTbody = doc.querySelectorAll("tbody")[index];
        dataSource?.forEach((item) => {
          let newRow = templateRow;

          // Replace placeholders in template row with actual values
          Object.keys(item).forEach((key) => {
            const value = item[key];
            //console.log("value", value, "Key ", `{${key}}`);// Trim spaces to avoid leading/trailing spaces
            newRow = newRow.replace(`{${key}}`, value); // Replace the placeholder in template with actual value
          });

          // Insert the modified row into the tbody
          newTbody.insertAdjacentHTML("beforeend", newRow);
        });

        //table.querySelector('tbody');
        // console.log("oldTbody",oldTbody);// Select existing <tbody>
        // console.log("newTbody",newTbody);// Select existing <tbody>
        // console.log("table",table);// Select existing <tbody>
        if (oldTbody) {
          table.replaceChild(newTbody, oldTbody); // Replace <tbody>
        } else {
          table.appendChild(newTbody); // If no <tbody> exists, append the new one
        }
      }
    });

    // Convert the DOM back to an HTML string
    const updatedHtml = doc.documentElement.outerHTML;
    //console.log(updatedHtml);
    return updatedHtml;
  }

  return (
    <div>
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
            fontSize: "15px",
            fontStyle: "normal",
          }}
        >
          <div className="col-sm" style={{ float: "left", marginLeft: "20px" }}>
            {reportLoaderData.Description}
          </div>
        </Modal.Title>
  
        {reportLoaderData["Html/Pdf Converter"] === true && htmlTemplate && dataSource.length > 0 && (
          <>
            <Row style={{ marginLeft: "72%" }}>
              <ButtonToolbar
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                  gap: "16px",
                  flexWrap: "nowrap",
                }}
              >
              <Button
                    variant="success"
                    type="Submit"
                    key="Print"
                    onClick={handleDownloadPdf}
                  >
                    Download
                  </Button>
                <Button variant="success" type="button" onClick={onHide}>
                  Cancel
                </Button>
              </ButtonToolbar>
            </Row>
          </>
        )}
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
        {loading ? (
          <LoadingSpinner />
        ) : htmlTemplate && dataSource.length > 0 ? (
          <>
            {/* Render the HTML template with bound data */}
            <div
              id="Divhtmldesign"
              dangerouslySetInnerHTML={{
                __html: bindDataToTable(htmlTemplate, dataSource),
              }}
            />
          </>
        ) : (
          <p>No data available.</p>
        )}
  
        <NotificationContainer />
      </div>
    </div>
  );
  
};

export default ReportLoader;
