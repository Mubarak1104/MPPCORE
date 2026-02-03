import React from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

export const DeleteConfirmationBox = ({showModal, handleClose, deleteRecord, remainingTime}) => {

    return (
        <Modal show={showModal} onHide={handleClose}  
        backdrop="static"
        keyboard={false} centered>
            <Modal.Header>
            <Modal.Title  style={{
                 color: "#666666",fontWeight: "normal",
                  fontSize: "20px",
                  fontStyle: "normal",
                }}>Deactivate Confirmation</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{fontSize:"large",fontWeight:"600"}}> Are you sure you want to deactivate the records?</Modal.Body>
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
                onClick={deleteRecord}
            >
                Yes
            </Button>
            <Button
            style={{
                color: "blue", // Font color blue
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid blue", // Blue border
                backgroundColor: "transparent", // Transparent background
                boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
            }}
            onClick={handleClose}
            >
            No
            </Button>


            </Modal.Footer>

        </Modal>
    )
}