
import React, { useState, useEffect } from "react";
import { Sidebar, Menu, MenuItem, SubMenu } from "react-pro-sidebar";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Popover, Typography } from "@mui/material";
import { connect } from "react-redux";
import { Modal, Button , Row, Col, Form, ModalHeader } from "react-bootstrap";
import { Container, Nav, Navbar } from "react-bootstrap";
import Avatar from "@mui/material/Avatar";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import Tooltip from "@mui/material/Tooltip";
import { Routes, Route } from "react-router-dom";
import 'bootstrap-icons/font/bootstrap-icons.css';
import "./QMSSidebar.css";
const QMSNavbar= ({ selectedTitle, selectedSubtitle,selectedChild}) => {
  return (
    <Navbar.Brand className="navbar-title" style={{ fontSize: "15px", color: "#666666" }}>
    {selectedTitle && selectedSubtitle
      ? `${selectedTitle} > ${selectedSubtitle} > ${selectedChild}`  // Use string interpolation with template literals
      : selectedTitle // If only selectedTitle exists, show that
    }
    </Navbar.Brand>
  );
};

export default QMSNavbar;
