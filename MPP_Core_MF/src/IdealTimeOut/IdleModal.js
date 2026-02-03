/*Author: Arun
Date: 10-04-25
Description:
- For Session timeout alert screen added
Ticket: MPPL- 175
*/
import React, { useEffect } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import {Link} from "react-router-dom";
import { logout } from '../redux/authSlice';
import { ResetTemplateState } from '../redux/TemplateSlice';
import { useDispatch } from 'react-redux';

export const IdleTimeOutModal = ({showModal, handleClose, handleLogout, remainingTime}) => {
    const dispatch = useDispatch();
useEffect(()=>{
    if(showModal){
    //     localStorage.clear();
    //     sessionStorage.clear();
    // dispatch(logout());
    dispatch(ResetTemplateState())
    sessionStorage.removeItem("token");

    }
},[showModal,handleClose,handleLogout])
    return (
        <Modal show={showModal} onHide={handleClose}  
        backdrop="static"
        keyboard={false} centered>
            <Modal.Header>
            <Modal.Title style={{
                 color: "#666666",fontWeight: "normal",
                  fontSize: "20px",
                  fontStyle: "normal",
                }}>Session TimeOut!</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{fontSize:"large",fontWeight:"600"}}> Please Login to Continue</Modal.Body>
            <Modal.Footer  style={{
                borderTop: "none", // Remove default border
                justifyContent: "center", // Center align the buttons
                padding: "16px",
                display: "flex", // Ensure flexbox is applied
            }}>
            <Button   style={{
                backgroundColor: "blue",
                color: "#fff"
                }}
                variant="primary" onClick={handleLogout}>
                <a style={{color:"white",textDecoration:"none"}} href="UserLogin">
                Login 
                </a>
            
            </Button>
            {/* <Button variant="primary" onClick={handleClose}>
                Stay
            </Button> */}
            </Modal.Footer>
        </Modal>
    )
}