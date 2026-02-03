import React from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

//export default function ExpirePasswordConfirmationBox  ({show, handleClose, changepassword,msg,nobtnshow})  {
    export const ExpirePasswordConfirmationBox = ({show, handleClose, changepassword,msg,nobtnshow}) => {

    return (
        <Modal show={show} 
        backdrop="static" area-labelledby="contained-modal-title-vcenter"
        onHide={handleClose}
        keyboard={false}
        centered
         >
            <Modal.Header closeButton>
            <Modal.Title>Confirmation</Modal.Title>
            </Modal.Header>
            <Modal.Body>{msg}, Do You want to Change Password ?</Modal.Body>
            <Modal.Footer>
            <Button variant="btn btn-success" onClick={changepassword}>
            Yes
            </Button>
            {nobtnshow==true?
            <Button variant="primary" onClick={handleClose}>
            No,Continue
            </Button>:''}
            </Modal.Footer>
        </Modal>
    )
}