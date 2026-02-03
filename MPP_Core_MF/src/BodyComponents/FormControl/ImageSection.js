import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Row, Col, Form } from "react-bootstrap";
import { ErrorMessage } from "formik";

const ImageSection = ({
  fieldName,
  description,
  value,
  setFieldValue,
  touched,
  errors,
  properties,
  isReadOnly,
  requiredsymbol,
  IsDescriptionVisible,
}) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onloadend = () => {
        setFieldValue(fieldName, {
          suggestion: "image",
          file,
          base64: reader.result,
        });
      };
      reader.readAsDataURL(file);
    },
    [fieldName, setFieldValue]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
    disabled: isReadOnly,
  });

  const uploadedFileName = value?.file?.name || value?.name;
  const backendImageBase64 = value?.base64 || (typeof value === "string" ? value : null);

  // ❌ Don't show anything if read-only and image is missing
  if (isReadOnly && !backendImageBase64) return null;

  return (
    <React.Fragment>
      <Form.Group as={Row} controlId={fieldName}>
        {IsDescriptionVisible && (
          <Form.Label column sm="4" className={requiredsymbol}>
            {description}
          </Form.Label>
        )}

        <Col sm="7">
          {backendImageBase64 ? (
            <div style={{ padding: "4px 0" }}>
              <img
                src={backendImageBase64}
                alt="Uploaded"
                style={{
                  maxWidth: "100%",
                  maxHeight: "150px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
            </div>
          ) : (
            !isReadOnly && (
              <div
                {...getRootProps()}
                style={{
                  border: "1px dashed #ccc",
                  borderRadius: "4px",
                  padding: "8px 12px",
                  display: "flex",
                  alignItems: "center",
                  background: "#fff",
                  cursor: "pointer",
                  minHeight: "38px",
                }}
              >
                <input {...getInputProps()} />
                <span style={{ color: uploadedFileName ? "#333" : "#aaa" }}>
                  {uploadedFileName || "Upload image (max 20 MB)"}
                </span>
              </div>
            )
          )}

          {touched?.[fieldName] && errors?.[fieldName] && (
            <div style={{ color: "red", marginTop: "0.25rem" }}>
              <ErrorMessage name={fieldName} />
            </div>
          )}
        </Col>
      </Form.Group>
      <br />
    </React.Fragment>
  );
};

export default ImageSection;
