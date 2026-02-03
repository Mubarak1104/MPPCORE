import React from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

export const LicenseConfirmation = ({showModal, handleClose}) => {

    return (
        <Modal show={showModal} onHide={handleClose}  
        backdrop="static"
        keyboard={false} centered>
            <Modal.Header>
            <Modal.Title  style={{
                 color: "#666666",fontWeight: "normal",
                  fontSize: "20px",
                  fontStyle: "normal",
                }}>License not applied</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{fontSize:"large",fontWeight:"600"}}> A valid license is required to use this feature. Please apply your license or contact your administrator.</Modal.Body>
            <Modal.Footer
            style={{
                borderTop: "none", // Remove default border
                justifyContent: "center", // Center align the buttons
                padding: "16px",
                display: "flex", // Ensure flexbox is applied
            }}
            >
            <Button
                style={{
                backgroundColor: "blue",
                color: "#fff",
                padding: "10px 18px",
                borderRadius: "8px",
                border: "none",
                boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
                marginRight: "10px", // Space between buttons
                }}
                variant="primary"
                onClick={handleClose}
            >
                Ok
            </Button>
            


            </Modal.Footer>

        </Modal>
    )
}