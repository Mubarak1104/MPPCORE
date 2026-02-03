import React, { useState, useRef } from "react";
import { Form, Row, Col } from "react-bootstrap";
import { ErrorMessage, useFormikContext } from "formik";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faTrashAlt, faPlus } from "@fortawesome/free-solid-svg-icons";
import ImageViewer from "react-simple-image-viewer";

const Attachment = ({
  fieldName,
  description,
  handleBlur,
  touched,
  errors,
  value,
  isReadOnly,
  requiredsymbol,
  addAttachment, validations = {}   // 👈 new prop
}) => {
  const fileInputRef = useRef(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [imageUrls, setImageUrls] = useState([]);
  const { setFieldValue,setFieldError, values } = useFormikContext();
  const arrayResult = Object.values(value || {});
  // 🔑 dynamic max size (default 5MB if not provided)
  const maxSizeMB = validations?.["Max size"] || 5;
  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  // Opens image viewer with navigation arrows
  const openImageViewer = (clickedIndex) => {
    const imagesOnly = arrayResult.filter(f => f.type.startsWith("image/"));
    const urls = imagesOnly.map(f => f.dataUrl);
    const clickedFile = arrayResult[clickedIndex];
    const imageIndex = imagesOnly.findIndex(f => f === clickedFile);

    setImageUrls(urls);
    setCurrentImage(imageIndex);
    setCurrentFile(clickedFile);
    setIsViewerOpen(true);
    document.body.style.overflow = "hidden";
  };

  // Opens non-image files in iframe/modal
  const openFileViewer = (clickedIndex) => {
    const clickedFile = arrayResult[clickedIndex];
    setCurrentFile(clickedFile);
    setIsViewerOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeViewer = () => {
    setIsViewerOpen(false);
    setCurrentFile(null);
    document.body.style.overflow = "auto";
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const fileDataArray = await Promise.all(
      files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve({ name: file.name, type: file.type, dataUrl: reader.result });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      }))
    );
    const existing = Array.isArray(values[fieldName]) ? values[fieldName] : [];
    setFieldValue(fieldName, [...existing, ...fileDataArray]);
  };

const handleFileChange1 = async (e) => {
  const files = Array.from(e.target.files);
  const validFiles = [];

  files.forEach(file => {
    if (file.size > maxSizeBytes) {
      // push error into Formik state
      setFieldError(fieldName, `"${file.name}" exceeds the ${maxSizeMB} MB limit.`);
    } else {
      validFiles.push(file);
    }
  });

  if (validFiles.length > 0) {
    const fileDataArray = await Promise.all(
      validFiles.map(file =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () =>
            resolve({ name: file.name, type: file.type, dataUrl: reader.result });
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })
      )
    );

    const existing = Array.isArray(values[fieldName]) ? values[fieldName] : [];
    setFieldValue(fieldName, [...existing, ...fileDataArray]);
  }
};





  const handleRemove = (index) => {
    const updated = [...arrayResult];
    updated.splice(index, 1);
    setFieldValue(fieldName, updated);
  };

  const renderPreview = (file, i) => {
    const style = {
      width: "60px",
      height: "60px",
      objectFit: "cover",
      border: "1px solid #ccc",
      borderRadius: "8px",
      padding: "2px",
      marginRight: "10px",
      cursor: "pointer",
    };
    return file.type.startsWith("image/")
      ? <img src={file.dataUrl} alt={file.name} style={style} onClick={() => openImageViewer(i)} />
      : <div style={{ ...style, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => openFileViewer(i)}>
          <FontAwesomeIcon icon={faDownload} />
        </div>;
  };


  const getPreviewContent = (file) => {
  if (!file) return null;

if (file.type === "application/pdf") {
    let pdfUrl = file.dataUrl;

    // if dataUrl is base64, convert to Blob → ObjectURL
    if (pdfUrl.startsWith("data:")) {
      const byteString = atob(pdfUrl.split(",")[1]);
      const mimeString = pdfUrl.split(",")[0].split(":")[1].split(";")[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });
      pdfUrl = URL.createObjectURL(blob);
    }

    return (
      <iframe
        src={pdfUrl}
        style={{ width: "90%", height: "90%" }}
        title={file.name}
      />
    );
  } 
 else if (
    // file.type === "application/pdf"||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    file.type === "application/msword" ||
    file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel"
  ) {
    // ❌ Don't try to embed Office viewer for Base64
    return (
      <div style={{ color: "white", textAlign: "center" }}>
        Preview not available for Word/Excel files. <br />
        <a href={file.dataUrl} download={file.name} style={{ color: "lightblue" }}>
          Download {file.name}
        </a>
      </div>
    );
  } 
  else {
    // fallback
    return (
      <div style={{ color: "white", textAlign: "center" }}>
        Preview not available. <br />
        <a href={file.dataUrl} download={file.name} style={{ color: "lightblue" }}>
          Download {file.name}
        </a>
      </div>
    );
  }
};


  return (
    <Form.Group as={Row} controlId={fieldName} className="mb-3">
      <Form.Label column sm="4" className={requiredsymbol}>{description}</Form.Label>
      <Col sm="7">
        {addAttachment && !isReadOnly && (
          <Form.Control
            type="file"
            ref={fileInputRef}
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
            onChange={handleFileChange}
            onBlur={handleBlur}
            isInvalid={touched[fieldName] && errors[fieldName]}
            disabled={isReadOnly}
            autoComplete="off"
            multiple
          />
        )}

        {!addAttachment && !isReadOnly && (
          <div className="mt-2">
            <label className="btn btn-sm btn-outline-primary">
              <FontAwesomeIcon icon={faPlus} /> Add File
              <input type="file" style={{ display: "none" }} accept=".png,.jpg,.jpeg,.pdf,.doc,.docx,.xls,.xlsx" multiple onChange={handleFileChange} />
            </label>
          </div>
        )}

        {arrayResult.length > 0 && (
          <div className="mt-3 d-flex flex-wrap gap-2">
            {arrayResult.map((file, i) => (
              <div key={i} className="text-center" style={{ marginRight: "15px" }}>
                {renderPreview(file, i)}
                <p style={{ fontSize: "10px", maxWidth: "60px", overflowWrap: "break-word" }}>{file.name}</p>
                <div>
                  <a href={file.dataUrl} download={file.name} className="btn btn-link text-success btn-sm" target="_blank" rel="noopener noreferrer">
                    <FontAwesomeIcon icon={faDownload} />
                  </a>
                  <button type="button" onClick={() => handleRemove(i)} className="btn btn-link text-danger btn-sm">
                    <FontAwesomeIcon icon={faTrashAlt} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

{errors[fieldName] && touched[fieldName] && (
  <div style={{ color: "red", marginTop: "0.25rem" }}>
    {errors[fieldName]}
  </div>
)}
 {/* <Form.Control.Feedback type="invalid">
          <div style={{ color: "red", marginTop: "0.25rem" }}>
            <ErrorMessage name={fieldName} />
          </div>
        </Form.Control.Feedback> */}

      </Col>

     {isViewerOpen && currentFile && (
  <div
    style={{
      position: 'fixed',
      top: 0,
      left: 0,
      height: "100vh",
      width: "100vw",
      backgroundColor: "rgba(0, 0, 0, 0.9)",
      zIndex: 2000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
    onClick={closeViewer} // closes only when clicking outside
  >
    {currentFile.type.startsWith("image/") ? (
      <div onClick={e => e.stopPropagation()}> {/* Stop closing when clicking inside */}
        <ImageViewer
          src={imageUrls}
          currentIndex={currentImage}
          onClose={closeViewer}
          disableScroll={false}
          closeOnClickOutside={true}
          backgroundStyle={{ backgroundColor: "transparent" }}
        />
      </div>
    ) : (
     getPreviewContent(currentFile)
    )}
  </div>
)}


    </Form.Group>
  );
};

export default Attachment;
