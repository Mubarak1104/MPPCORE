import React, { Component } from "react";
import './LoadingSpinner.css';
import {Modal,Button,Row,Col,Form, ModlBody } from "react-bootstrap";
import LoadingSpinner from "./LoadingSpinner";
export class LoadingSpinnerCls extends Component{

  constructor(props) {
    super(props);
    this.state = {
      name: "React"
    };
  }

  render() {
    return (
      <Modal
      {...this.props}
      dialogClassName="custom-modal" 
    >
    
        <LoadingSpinner  />
    </Modal>
     
  )
  }
}


