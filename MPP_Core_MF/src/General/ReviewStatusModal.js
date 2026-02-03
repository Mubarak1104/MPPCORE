import "react-notifications/lib/notifications.css";
import React, { Component } from "react";
import { Modal, Button, Row, Col, Form, ModalHeader } from "react-bootstrap";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import { ButtonToolbar } from "react-bootstrap";
import { LoadingSpinnerCls } from "../../LoadingSpinner/LoadingSpinnerCls";
import CloseIcon from "@mui/icons-material/Close";
import { useState, useEffect, useRef } from "react";
import { ReactAPI } from "../Microservice/ReactAPI";
import { ESignatureModal } from "./ESignatureModal";

const tokenString = sessionStorage.getItem("token");
const Credentials = JSON.parse(tokenString);
export class ReviewStatusModal extends Component {
  constructor(props) {
    super(props);
    this.state = { LoadingSpinnerShow: true };
    this.handleChange = this.handleChange.bind(this);
    this.clearData = this.clearData.bind(this);
    this.esinfields = this.props.esinfields;
    this.state = {
      username: Credentials.UserName,
      activity: "Review Status",
    };
    this.state = {
      Password: "",
      Comments: "",
      errors: {},
      MaxPassword: "",
      MinPassword: "",
      CCNNo: "",
      WorkFlowStatus: [],
      eSigModalShow: false,
      StatusValues: 0,
      MaxPassword: "",
      MinPassword: "",
    };
  }
  clearData() {
    this.setState({
      Password: "",
      Comments: "",
      errors: {},
      CCNNo: "",
      eSigModalShow: false,
      WorkFlowStatus: [],
      StatusValues: 0,
      MaxPassword: "",
      MinPassword: "",
    });
  }
  closeModal = () => {
    this.CancelhandleCallback();
    this.props.onHide();
    this.setState({
      Password: "",
      Comments: "",
      errors: {},
      CCNNo: "",
      StatusValues: 0,
      eSigModalShow: false,
      WorkFlowStatus: [],
      MaxPassword: "",
      MinPassword: "",
    });
  };
  isValid = (errors) => {
    let keys = Object.keys(errors);
    let count = keys.reduce((acc, curr) => (errors[curr] ? acc + 1 : acc), 0);
    return count === 0;
  };
  componentDidMount() {
    this.BindLengthList();
    this.BindWorkFlowStatus();
  }
  BindWorkFlowStatus = () => {
    if (Credentials.token != null) {
      fetch(ReactAPI.WebAPIURL + "ApprovalWorkFlow/GetWorkFlowStatusList", {
        method: "GET",
        headers: {
          Authorization: "Bearer " + Credentials.token,
          "Content-Type": "application/json",
        },
      })
        .then((response) => response.json())
        .then((data) => {
          this.setState({ LoadingSpinnerShow: false });
          if (data.objectResult != null) {
            this.setState({ WorkFlowStatus: data.objectResult });
          }
        })
        .catch((res) => {
          this.setState({ LoadingSpinnerShow: false });
          NotificationManager.error(
            "Failed to fetch data",
            "WorkFlow Status List"
          );
        });
    } else {
      this.setState({ LoadingSpinnerShow: false });
      sessionStorage.clear();
      window.location.href = "/UserLogin";
    }
  };
  BindLengthList = () => {
    if (Credentials != null) {
      if (Credentials.token != null) {
        fetch(ReactAPI.WebAPIURL + "UserManagement/GetAllUserSettingsList", {
          method: "GET",
          headers: {
            Authorization: "Bearer " + Credentials.token,
            "Content-Type": "application/json",
          },
        })
          .then((response) => response.json())
          .then((data) => {
            this.setState({ LoadingSpinnerShow: false });
            if (data.ObjectResult != null) {
              const serverResponse = data.ObjectResult;
              const dropDownValue = serverResponse.map((response) => ({
                value: response.SettingId,
                label: response.SettingValue,
              }));
              const minarray = serverResponse.find((obj) => {
                return obj.SettingId === 8;
              });
              const maxarray = serverResponse.find((obj) => {
                return obj.SettingId === 9;
              });

              this.setState({
                MinPassword: minarray.SettingValue.toUpperCase(),
              });
              this.setState({
                MaxPassword: maxarray.SettingValue.toUpperCase(),
              });
            }
          })
          .catch((res) => {
            this.setState({ LoadingSpinnerShow: false });
            NotificationManager.error(
              "Failed to Password Length",
              "Security Credentials"
            );
          });
      } else {
        this.setState({ LoadingSpinnerShow: false });
        sessionStorage.clear();
        window.location.href = "/UserLogin";
      }
    }
  };

  ValidatePassword = (Password) => {
    let errorMsg = "";
    if (this.state.Password == "") {
      errorMsg = "Please Enter the Password.";
    }
    // else if (document.getElementById("Password").value.length < this.state.MinPassword) {
    //   errorMsg ="Password Should be more than " +this.state.MinPassword +"Characters.";
    // }
    // else if (document.getElementById("Password").value.length > this.state.MaxPassword ) {
    //   errorMsg ="Password Should be less than" +this.state.MaxPassword +"Characters.";
    // }
    return errorMsg;
  };
  ValidateComments = (Comments) => {
    // var descpattern = /^[a-zA-Z0-9\[\]/\\.,_ -]+$/;

    let errorMsg = "";
    if (!document.getElementById("Comments").value) {
      errorMsg = "Please enter the Comments.";
    } else if (document.getElementById("Comments").value.length < 3) {
      errorMsg = "Comments should be more than 3 characters.";
    } else if (document.getElementById("Comments").value.length > 256) {
      errorMsg = "Comments Should be less than 256 Characters.";
    }
    // disabled because it has to accept all the characters
    // else {
    //   if (!descpattern.test(document.getElementById("Comments").value)) {
    //     errorMsg = "Allow Only Alphanumeric with (-, _, [], /, , ., ,).";
    //   }
    // }
    return errorMsg;
  };

  ValidateCCNo = (CCNNo) => {
    var ccnpattern = /^[a-zA-Z0-9]+([-_0-9 a-zA-Z]+)*[-_0-9 a-zA-Z]$/;
    let errorMsg = "";
    const ccnElement = document.getElementById("CCNNo");

    if (ccnElement && ccnElement.value.length > 0 && CCNNo !== "") {
      if (ccnElement.value.length < 3) {
        errorMsg = "Change Control Number Should be more than 3 Characters.";
      } else if (ccnElement.value.length > 30) {
        errorMsg = "Change Control Number Should be less than 30 Characters.";
      } else if (!ccnpattern.test(ccnElement.value)) {
        errorMsg =
          "Allow Only Alphanumeric Characters not Allowed (%$&*;/ {} []+:<>)";
      }
    }

    return errorMsg;
  };
  handleFormValidation() {
    const { Password, Comments, CCNNo } = this.state;

    let errors = {};
    errors.Password = this.ValidatePassword(Password);
    errors.Comments = this.ValidateComments(Comments);
    errors.CCNNo = this.ValidateCCNo(CCNNo);
    return errors;
  }
  handleValidate = (e) => {
    let { currentTarget: input } = e;
    let s1 = { ...this.state };

    switch (input.name) {
      case "Password":
        s1.errors.Password = this.ValidatePassword(input.value);
        break;
      case "Comments":
        s1.errors.Comments = this.ValidateComments(input.name);
        break;
      case "CCNNo":
        s1.errors.CCNNo = this.ValidateCCNo(input.value);
        break;
      default:
        break;
    }
    this.setState(s1);
    return s1.errors;
  };

  handleChange(event) {
    this.setState({ [event.target.name]: event.target.value });
  }

  handleCallback = (Reason) => {
    // alert("ReviewStatus"+this.props.ReviewStatus);
    if (Credentials.token != null) {
      this.setState({ LoadingSpinnerShow: true });
      this.setState({ eSigModalShow: false });
      var ResultMsg = "";
      var statusCode = 0;
      var res = "";

      fetch(ReactAPI.WebAPIURL + "ApprovalWorkFlow/AddWorkFlow", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + Credentials.token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          AppUserId: Credentials.UserId,
          RoleId: Credentials.RoleId,
          OldValue: "",
          NewValue:
            "Comments: " +
            document.getElementById("Comments").value +
            ", CCNNo : " +
            document.getElementById("CCNNo").value,
          Reason: Reason,
          ReasonText: this.state.activity,
          AppUserName: this.state.username,
          RoleName: Credentials.RoleName,
          WorkFlow: {
            ProductModuleId: this.props.ProductModuleId,
            ApprovalWorkFlowId: this.props.ApprovalWorkFlowId,
            ApprovalWorkFlowReviewerId: 0, // this.props.ApprovalWorkFlowReviewerId,
            ReviwedStage: this.props.ReviwedStage,
            ReviewedStartedBy: Credentials.UserId,
            Comments: document.getElementById("Comments").value,
            CCNO: document.getElementById("CCNNo").value,
            WorkFlowStatusId: this.state.StatusValues, //ACCEPT, REJECT
            DocumentId: this.props.DocumentId,
            ReviwedEndedBy: Credentials.UserId,
            ReviewStatus:
              this.state.StatusValues == 2 ? this.props.ReviewStatus : 1, //accept props value // if reject in the time pass 1
          },
        }),
      })
        .then((res) => res.json())
        .then(
          (result) => {
            ResultMsg = result.message;
            if (result.statusCode == 1) {
              NotificationManager.success(ResultMsg, "Review Status");
              this.props.Refreshcallback();
              this.props.PropsonHide();
              this.clearData();
              this.setState({ LoadingSpinnerShow: false });
            } else if (result.statusCode == 0) {
              this.setState({ LoadingSpinnerShow: false });
              NotificationManager.error(ResultMsg, "Review Status");
            } else if (result.statusCode == -1) {
              this.setState({ LoadingSpinnerShow: false });
              NotificationManager.warning(ResultMsg, "Review Status");
            } else {
              if (ResultMsg == "") {
                NotificationManager.error(ResultMsg, "Review Status");
              } else {
                NotificationManager.error("Failed", "Review Status");
              }
              this.setState({ LoadingSpinnerShow: false });
            }
          },
          (error) => {
            this.setState({ LoadingSpinnerShow: false });
            NotificationManager.error("Failed", "Review Status");
          }
        );
    } else {
      this.setState({ LoadingSpinnerShow: false });
      sessionStorage.clear();
      window.location.href = "/UserLogin";
    }
  };

  CancelhandleCallback = (Reason) => {
    if (Credentials.token != null) {
      this.setState({ LoadingSpinnerShow: true });
      this.setState({ eSigModalShow: false });
      var ResultMsg = "";
      var statusCode = 0;
      var res = "";
      fetch(ReactAPI.WebAPIURL + "ApprovalWorkFlow/AddWorkFlowComments", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + Credentials.token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          AppUserId: Credentials.UserId,
          RoleId: Credentials.RoleId,
          OldValue: "",
          NewValue:
            "Comments: " +
            document.getElementById("Comments").value +
            ", CCNNo : " +
            document.getElementById("CCNNo").value,
          Reason: "Review Cancel",
          ReasonText: "Review",
          AppUserName: Credentials.UserName,
          RoleName: Credentials.RoleName,
          WorkFlow: {
            ProductModuleId: this.props.ProductModuleId,
            ApprovalWorkFlowId: this.props.ApprovalWorkFlowId,
            ApprovalWorkFlowReviewerId: this.props.ApprovalWorkFlowReviewerId,
            ReviwedStage: this.props.ReviwedStage,
            ReviewedStartedBy: Credentials.UserId,
            Comments: document.getElementById("Comments").value,
            CCNO: document.getElementById("CCNNo").value,
            WorkFlowStatusId: 0,
            DocumentId: this.props.DocumentId,
            ReviwedEndedBy: Credentials.UserId,
            ReviewStatus: 0,
          },
        }),
      })
        .then((res) => res.json())
        .then(
          (result) => {
            ResultMsg = result.message;
            if (result.statusCode == 1) {
              this.props.PropsonHide();
              this.clearData();
              this.setState({ LoadingSpinnerShow: false });
            } else if (result.statusCode == 0) {
              this.setState({ LoadingSpinnerShow: false });
            } else if (result.statusCode == -1) {
              this.setState({ LoadingSpinnerShow: false });
            } else {
              if (ResultMsg == "") {
              } else {
              }
              this.setState({ LoadingSpinnerShow: false });
            }
          },
          (error) => {
            this.setState({ LoadingSpinnerShow: false });
          }
        );
    } else {
      this.setState({ LoadingSpinnerShow: false });
      sessionStorage.clear();
      window.location.href = "/UserLogin";
    }
  };

  RejecthandleSubmit = async (event) => {
    event.preventDefault();
    let errors = this.handleFormValidation();
    this.setState({ errors: errors });
    const acceptStatusArray = this.state.WorkFlowStatus.filter(
      (status) => status.workFlowStatusName === "Reject"
    );
    if (acceptStatusArray.length > 0) {
      var statusId = acceptStatusArray[0].workFlowStatusId;
    }
    if (this.isValid(errors)) {
      this.setState({ LoadingSpinnerShow: true });
      await this.setState({ StatusValues: statusId });
      if (Credentials.token != null) {
        fetch(ReactAPI.WebAPIURL + "Account/VerifyESigMod", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + Credentials.token,

            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            UserName: Credentials.UserName,
            Password: document.getElementById("Password").value,
          }),
        })
          .then((res) => res.json())
          .then(
            (result) => {
              if (result.StatusCode == 200) {
                this.setState({
                  eSigModalShow: true,
                  username: Credentials.UserName,
                  activity: "Review Status",
                  LoadingSpinnerShow: false,
                });
              } else {
                NotificationManager.warning(result.Message, "Failed");
                this.setState({ LoadingSpinnerShow: false });
                this.BindLengthList();
              }
            },
            (error) => {
              this.setState({ LoadingSpinnerShow: false });
              NotificationManager.error("Something went wrong", "Failed");
            }
          );
      } else {
        this.setState({ LoadingSpinnerShow: false });
        let s1 = { ...this.state };
        s1.errors = errors;
        this.setState(s1);
      }
    }
  };
  AccepthandleSubmit = async (event) => {
    event.preventDefault();
    let errors = this.handleFormValidation();
    this.setState({ errors: errors });

    // this.props.Refreshcallback();
    const acceptStatusArray = this.state.WorkFlowStatus.filter(
      (status) => status.workFlowStatusName === "Accept"
    );
    if (acceptStatusArray.length > 0) {
      var statusId = acceptStatusArray[0].workFlowStatusId;
    }
    if (this.isValid(errors)) {
      this.setState({ LoadingSpinnerShow: true });
      await this.setState({ StatusValues: statusId });
      if (Credentials.token != null) {
        fetch(ReactAPI.WebAPIURL + "Account/VerifyESigMod", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + Credentials.token,

            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            UserName: Credentials.UserName,
            Password: document.getElementById("Password").value,
          }),
        })
          .then((res) => res.json())
          .then(
            (result) => {
              if (result.StatusCode == 200) {
                this.setState({
                  eSigModalShow: true,
                  username: Credentials.UserName,
                  activity: "Review Status",
                  LoadingSpinnerShow: false,
                });
              } else {
                NotificationManager.warning(result.Message, "Failed");
                this.setState({ LoadingSpinnerShow: false });
                this.BindLengthList();
              }
            },
            (error) => {
              this.setState({ LoadingSpinnerShow: false });
              NotificationManager.error("Something went wrong", "Failed");
            }
          );
      } else {
        this.setState({ LoadingSpinnerShow: false });
        let s1 = { ...this.state };
        s1.errors = errors;
        this.setState(s1);
      }
    }
  };
  render() {
    let { errors, activity, username } = this.state;
    let eSigModalClose = () => this.setState({ eSigModalShow: false });
    return (
      <div className="container">
        <LoadingSpinnerCls show={this.state.LoadingSpinnerShow} />
        <Row style={{ marginTop: "7%" }}>
          <Modal.Title id="contained-modal-title-vcenter">
            <h4>Review</h4>
            <h6>{this.props.ProductName}</h6>
          </Modal.Title>

          <Col sm={8}>
            <Form>
              <Form.Group controlId="Password" as={Row} className="mb-3">
                <Form.Label column sm={4} className="lblHdrclass required">
                  Password
                </Form.Label>
                <Col sm={8}>
                  <Form.Control
                    type="password"
                    onChange={this.handleChange}
                    // maxLength={this.state.MaxPassword}
                    value={this.state.Password}
                    onKeyUp={this.handleValidate}
                    name="Password"
                    autoComplete="off"
                    placeholder="Password"
                  ></Form.Control>
                  {errors.Password ? (
                    <div
                      style={{
                        color: "red",
                        paddingBottom: 10,
                        fontWeight: "500",
                      }}
                    >
                      {errors.Password}
                    </div>
                  ) : (
                    ""
                  )}
                </Col>
              </Form.Group>
              <Form.Group controlId="Comments" as={Row} className="mb-3">
                <Form.Label column sm={4} className="lblHdrclass required">
                  Comments
                </Form.Label>
                <Col sm={8}>
                  <Form.Control
                    as="textarea"
                    name="Comments"
                    maxLength={250}
                    onChange={this.handleChange}
                    onKeyUp={this.handleValidate}
                    value={this.state.Comments}
                    rows={3}
                    placeholder="Comments"
                  />
                  {errors.Comments ? (
                    <div
                      style={{
                        color: "red",
                        paddingBottom: 10,
                        fontWeight: "500",
                      }}
                    >
                      {errors.Comments}
                    </div>
                  ) : (
                    ""
                  )}
                </Col>
              </Form.Group>
              <Form.Group as={Row} className="mb-3" controlId="CCNNo">
                <Form.Label className="lblHdrclass" column sm={4}>
                  Change Control Number
                </Form.Label>
                <Col sm={8}>
                  <Form.Control
                    type="text"
                    name="CCNNo"
                    autoComplete="off"
                    maxLength={30}
                    placeholder="Change Control Number"
                    value={this.state.CCNNo}
                    onChange={this.handleChange}
                    onKeyUp={this.handleValidate}
                  ></Form.Control>
                  {errors.CCNNo ? (
                    <div className="validationerror">{errors.CCNNo}</div>
                  ) : (
                    ""
                  )}
                </Col>
              </Form.Group>
              <br />
              <Row className="row " style={{ marginLeft: "32.7%" }}>
                <ButtonToolbar>
                  <Button
                    as={Col}
                    className="btn btn-success  ButtonCls"
                    type="Submit"
                    onClick={(event) => this.AccepthandleSubmit(event)}
                    disabled={this.state.LoadingSpinnerShow}
                  >
                    Accept
                  </Button>
                  &nbsp;&nbsp;&nbsp;
                  <Button
                    as={Col}
                    className="btn btn-danger  ButtonCls"
                    type="Submit"
                    onClick={(event) => this.RejecthandleSubmit(event)}
                    disabled={this.state.LoadingSpinnerShow}
                  >
                    Reject
                  </Button>
                  &nbsp;&nbsp;&nbsp;
                  <Button
                    as={Col}
                    className="btn btn-primary  ButtonCls"
                    onClick={this.closeModal}
                    type="Cancel"
                  >
                    Cancel
                  </Button>
                  <ESignatureModal
                    show={this.state.eSigModalShow}
                    parentcallback={this.handleCallback}
                    onHide={eSigModalClose}
                    activity={activity}
                    username={username}
                  />
                </ButtonToolbar>
              </Row>
            </Form>
          </Col>
        </Row>

        <NotificationContainer />
      </div>
    );
  }
}
