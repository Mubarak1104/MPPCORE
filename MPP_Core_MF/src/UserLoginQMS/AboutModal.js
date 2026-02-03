import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import InfoIcon from "@mui/icons-material/Info";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";

const AboutModal = ({ show, handleClose }) => {
  const productName = localStorage.getItem("ProductName");
  const productVersion = localStorage.getItem("ProductVersion");
  const productCompanyName = localStorage.getItem("ProductCompanyName", );
  return (
    <Modal
              show={show}
              onHide={handleClose}
              centered
              style={{
                borderRadius: "8px", // Ensure the entire modal has rounded corners
                overflow: "hidden", // Maintain consistent rounded corners
              }}
            >
              {/* Header */}
              <Modal.Header
                style={{
                  backgroundColor: "#e0f3f3",
                  //borderBottom: "1px solid #ddd",
                  borderRadius: "8px", // Rounded corners at the top
                  padding: "14px", // Padding for the header
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexDirection: "row", // Keep title and close icon on one line
                  marginTop: "16px", // Shift the entire header downward
                  marginLeft: "10px", // Add left spacing
                  marginRight: "10px", // Add right spacing
                }}
              >
                <Modal.Title
                  style={{
                    display: "flex",
                    alignItems: "center",
                    fontSize: "16px",
                    // fontWeight: "bold",
                    color: "#666666",
                    fontStyle: "normal",
                    //color: "#666666", // Darker text
                  }}
                >
                  <InfoIcon
                    style={{
                      color: "#007bff", // Blue color icon
                      fontSize: "20px",
                      marginRight: "8px",
                    }}
                  />
                  About
                </Modal.Title>
                <HighlightOffIcon
                  onClick={handleClose}
                  sx={{
                    fontSize: "20px",
                    cursor: "pointer",
                    color: "#666666",
                  }}
                />
              </Modal.Header>

              {/* Body */}
              <Modal.Body style={{ padding: "30px" }}>
                <Form>
                  {/* Product Name */}
                  <Form.Group className="mb-2" controlId="productName">
                    <Form.Label
                      style={{
                        fontSize: "14px",
                        fontStyle: "normal",
                        color: "black",
                      }}
                    >
                      Product Name
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={productName}
                      placeholder="Product Name"
                      readOnly
                      style={{
                        backgroundColor: "#f5f5f5", // Light gray
                        border: "1px solid #ddd",
                        borderRadius: "8px", // Rounded corners
                        padding: "8px 12px", // Padding inside input
                        color: "#666", // Gray text color
                      }}
                    />
                  </Form.Group>

                  {/* Version */}
                  <Form.Group className="mb-3" controlId="version">
                    <Form.Label
                      style={{
                        fontSize: "14px",
                        fontStyle: "normal",
                        color: "black",
                      }}
                    >
                      Version
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={productVersion}
                      placeholder="6.7.0.0"
                      readOnly
                      style={{
                        backgroundColor: "#f5f5f5",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        color: "#666",
                      }}
                    />
                  </Form.Group>

                  {/* Company */}
                  <Form.Group className="mb-3" controlId="company">
                    <Form.Label
                      style={{
                        fontSize: "14px",
                        fontStyle: "normal",
                        color: "black",
                      }}
                    >
                      Company
                    </Form.Label>
                    <Form.Control
                      type="text"
                      value={productCompanyName}
                      placeholder="Company Name"
                      readOnly
                      style={{
                        backgroundColor: "#f5f5f5",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        color: "#666",
                      }}
                    />
                  </Form.Group>
                </Form>
              </Modal.Body>

              {/* Footer */}
              <Modal.Footer
                style={{
                  borderTop: "none", // Remove default border
                  justifyContent: "flex-start", // Center align the button
                  padding: "16px",
                  // marginBottom:"4px"
                }}
              >
                <Button
                  variant="primary"
                  style={{
                    backgroundColor: "#007bff", // Match the button color from the image
                    border: "none",
                    borderRadius: "8px", // Rounded button
                    padding: "10px 24px",
                    color: "#fff",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)", // Slight shadow for elevation
                  }}
                  onClick={handleClose}
                >
                  Ok
                </Button>
              </Modal.Footer>
            </Modal>
  );
};

export default AboutModal;
