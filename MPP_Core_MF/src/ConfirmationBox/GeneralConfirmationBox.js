import React from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

export const GeneralConfirmationBox = ({showModal, handleClose, handleEvent, remainingTime,message,title}) => {

    return (
        <Modal show={showModal} onHide={handleClose}  
        backdrop="static"
        keyboard={false} centered>
            <Modal.Header>
            <Modal.Title>{title}</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{fontSize:"large",fontWeight:"600"}}>{message}</Modal.Body>
            <Modal.Footer>
            <Button variant="danger" onClick={handleEvent}>
        Yes
            </Button>
            <Button variant="primary" onClick={handleClose}>
                No
            </Button>
            </Modal.Footer>
        </Modal>
    )
}