/*Author: Mubarak R.
Date: 05/08/2025
Description:
- TMS Related Download functionality 
Ticket: MPPL- 264
*/

import React,{ useState,useEffect,forwardRef, useImperativeHandle } from "react";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import jsPDF from "jspdf";
import "jspdf-autotable";
import moment from "moment";
import ReactDOMServer from "react-dom/server";
import { Canvg } from "canvg"; // ✅ SVG → PNG converter

import {
  FaTicketAlt,
  FaPlusSquare,
  FaPauseCircle,
  FaCheckSquare,
  FaHourglassHalf,
  FaBan,
  FaRedoAlt,
  FaDownload,
  FaSyncAlt,
  FaFilter,
  FaUser,
} from "react-icons/fa";

/**
 * Convert a React Icon → PNG Base64 (so jsPDF can draw it)
 */
const iconToPngBase64 = async (Icon) => {
  const svgString = ReactDOMServer.renderToStaticMarkup(
    <Icon size={14} color="white" />
  );

  const canvas = document.createElement("canvas");
  canvas.width = 20;
  canvas.height = 20;
  const ctx = canvas.getContext("2d");

  const v = await Canvg.fromString(ctx, svgString);
  await v.render();

  return canvas.toDataURL("image/png"); // ✅ valid PNG
};

/**
 * Build a map of all icons converted to PNG
 */
const buildIconMap = async () => {
  return {
    FaUser: await iconToPngBase64(FaUser),
    FaPlusSquare: await iconToPngBase64(FaPlusSquare),
    FaPauseCircle: await iconToPngBase64(FaPauseCircle),
    FaCheckSquare: await iconToPngBase64(FaCheckSquare),
    FaHourglassHalf: await iconToPngBase64(FaHourglassHalf),
    FaBan: await iconToPngBase64(FaBan),
    FaRedoAlt: await iconToPngBase64(FaRedoAlt),
    FaDownload: await iconToPngBase64(FaDownload),
    FaSyncAlt: await iconToPngBase64(FaSyncAlt),
    FaFilter: await iconToPngBase64(FaFilter),
    FaTicketAlt: await iconToPngBase64(FaTicketAlt),
  };
};

const DownloadPDF = forwardRef(
  (
    {
      columns,
      data,
      credentials,
      title = "Ticket Report",
      showWatermark ="Company Name" ,
      watermarkText = "Confidential",
    },
    ref
  ) => {

     const [loadingSpinnerShow, setLoadingSpinnerShow] = useState(false);
      const [companyInfo, setCompanyInfo] = useState([]);
      const [waterMarkerPDF, setWaterMarkerPDF] = useState("");
      
     const BindCompantExportList = async () => {
        const appuserid = 1; // previously hardcoded
    
        if (credentials?.token) {
          setLoadingSpinnerShow(true);
    
          try {
            const response = await fetch(
              `${process.env.REACT_APP_WEB_API_URL}CompanyInformation/GetCompanyandExportSettingsInfoById/${appuserid}`,
              {
                method: "GET",
                headers: {
                  Authorization: `Bearer ${credentials.token}`,
                  "Content-Type": "application/json",
                },
              }
            );
    
            const data = await response.json();
            setLoadingSpinnerShow(false);
    
            if (data.ObjectResult) {
              setCompanyInfo(data.ObjectResult);
    
              const waterMarker = data.ObjectResult.map(
                (item) => item.PageNumberformat
              );
              setWaterMarkerPDF(waterMarker[0]);
            }
          } catch (error) {
            setLoadingSpinnerShow(false);
            NotificationManager.error("Failed to fetch Get", "Company Information ");
          }
        } else {
          setLoadingSpinnerShow(false);
          sessionStorage.clear();
          window.location.href = "/UserLogin";
        }
      };

 useEffect(() => {
    BindCompantExportList();
  }, []);

    // helper: hex → RGB
    const hexToRgb = (hex) => {
      if (!hex) return [200, 200, 200];
      const bigint = parseInt(hex.replace("#", ""), 16);
      return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
    };
     
   
 const handleDownload = async () => {
  const iconMap = await buildIconMap(); // Build icons first

  const orientation = data.length > 7 ? "landscape" : "portrait";
  const doc = new jsPDF(orientation, "pt", "A4");

  const dateStr = moment().format("DD/MM/YYYY hh:mm A");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const colHeaders = columns.map((col) => col.name);

  // Build table rows
  const rows = data.map((row, rowIndex) =>
    columns.map((col) => {
      let value = col.exportSelector
        ? col.exportSelector(row, rowIndex)
        : typeof col.selector === "function"
        ? col.selector(row, rowIndex)
        : row[col.name];

      // Format ISO dates
      if (typeof value === "string" && value.includes("T") && !isNaN(Date.parse(value))) {
        value = moment(value).format("DD/MM/YYYY hh:mm A");
      }

      if (col.name === "Status") return ""; // Will draw manually
      return typeof value === "object" ? "--" : String(value ?? "--");
    })
  );

  // Header/Footer function
  const drawHeaderFooter = (data) => {
    const { pageNumber } = data;
    const LogoImage = companyInfo[0]?.LogoFileBase64;
    const companyName = companyInfo[0]?.CompanyName;

    // Header
    if (LogoImage) doc.addImage(LogoImage, "PNG", 20, 15, 60, 30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(companyName, pageWidth / 2, 30, { align: "center" });
    doc.setFontSize(14);
    doc.text(title, pageWidth / 2, 50, { align: "center" });
    doc.setDrawColor(0, 0, 0);
    doc.line(20, 60, pageWidth - 20, 60);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    doc.line(20, pageHeight - 50, pageWidth - 20, pageHeight - 50);
    doc.text(`Downloaded by: ${credentials?.UserName}`, 20, pageHeight - 40);
    doc.text(`Downloaded on: ${dateStr}`, 20, pageHeight - 30);
    doc.text(`Powered by :${credentials?.UserName}`, 20, pageHeight - 20);
    doc.text(`Page No: ${pageNumber}`, pageWidth - 60, pageHeight - 20, { align: "right" });
  };

  // Draw table with autoTable
  doc.autoTable({
    head: [colHeaders],
    body: rows,
    startY: 80,
    margin: { left: 20, right: 20, top: 80, bottom: 50 },
    styles: { minCellHeight: 30, lineColor: [0, 0, 0], lineWidth: 0.5, valign: "middle" },
    headStyles: { fillColor: [125, 136, 149], textColor: [0, 0, 0], halign: "center", valign: "middle" },
    bodyStyles: { lineColor: [0, 0, 0], lineWidth: 0.1 },
    didDrawCell: (hookData) => {
      if (hookData.section === "body" && columns[hookData.column.dataKey]?.name === "Status") {
        const rowIndex = hookData.row.index;
        const originalRow = data[rowIndex];
        if (originalRow?.Status?.StatusIcon) {
          const { x, y, height } = hookData.cell;
          // const iconName = originalRow.Status.StatusIcon;
          // const iconBase64 = iconMap[iconName];
           const iconName = originalRow?.Status?.imageIcon;
          const iconBase64 = iconName;
          if (iconBase64) {
            const bgColor = hexToRgb(originalRow.Status.StatusColor);
            const boxSize = Math.min(height - 8, 18);
            const boxX = x + (hookData.cell.width - boxSize) / 2;
            const boxY = y + (height - boxSize) / 2;
            doc.setFillColor(...bgColor);
            doc.roundedRect(boxX, boxY, boxSize, boxSize, 3, 3, "F");
            doc.addImage(iconBase64, "PNG", boxX + 2, boxY + 2, boxSize - 4, boxSize - 4);
            hookData.cell.text = [];
          }
        }
      }
    },
    didDrawPage: drawHeaderFooter,
  });

  // Add watermark function
const addWatermark = async () => {
  const totalPages = doc.internal.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // IMAGE WATERMARK
  if (showWatermark === "Company Logo" && companyInfo[0]?.LogoFileBase64) {
    const img = new Image();
    img.src = `data:image/png;base64,${companyInfo[0].LogoFileBase64}`;
    img.crossOrigin = "Anonymous";
    await new Promise((resolve) => (img.onload = resolve));

    const scaleFactor = 0.25;
    const imgWidth = img.width * scaleFactor * 3.5;
    const imgHeight = img.height * scaleFactor * 3.5;
    const angle = -45;

    const canvas = document.createElement("canvas");
    canvas.width = imgWidth * 3.5;
    canvas.height = imgHeight * 3.5;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.globalAlpha = 0.3;
    ctx.drawImage(img, -imgWidth / 2, -imgHeight / 2, imgWidth, imgHeight);
    ctx.restore();

    const imgData = canvas.toDataURL("image/png");

    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setGState(new doc.GState({ opacity: 0.3 }));
      doc.addImage(imgData, "PNG", (pageWidth - imgWidth) / 2, (pageHeight - imgHeight) / 2, imgWidth, imgHeight);
      doc.setGState(new doc.GState({ opacity: 1 }));
    }
  }

  // TEXT WATERMARK
  if (showWatermark === "Company Name" || showWatermark === "Watermark Text") {
    const watermarkText =
      showWatermark === "Company Name"
        ? companyInfo[0]?.CompanyName
        : companyInfo[0]?.WatermarkText || "Confidential";

    const fontSize = 50;
    const canvas = document.createElement("canvas");
    canvas.width = pageWidth;
    canvas.height = pageHeight;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((-45 * Math.PI) / 180);
    ctx.globalAlpha = 0.2;
    ctx.font = `${fontSize}px Helvetica`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "gray";
    ctx.fillText(watermarkText, 0, 0);
    ctx.restore();

    const textData = canvas.toDataURL("image/png");

    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.addImage(textData, "PNG", 0, 0, pageWidth, pageHeight);
    }
  }
};


  // Call watermark
  await addWatermark();

  // Save PDF once
  doc.save(`${title.replace(/\s/g, "_")}_${Date.now()}.pdf`);
};



    useImperativeHandle(ref, () => ({
      download: handleDownload,
    }));

    return null;
  }
);

export default DownloadPDF;
