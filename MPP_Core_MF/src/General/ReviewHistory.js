import "react-notifications/lib/notifications.css";
import React, { Component, useSta } from "react";
import { Modal, Button, Row, Col, Form, ModalHeader } from "react-bootstrap";
import { ButtonToolbar } from "react-bootstrap";
import DataTable from "react-data-table-component";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import { LoadingSpinnerCls } from "../../LoadingSpinner/LoadingSpinnerCls";
import { ReactAPI } from "../Microservice/ReactAPI";
import makeAnimated from "react-select/animated";

import $ from "jquery";

const LogedDts = sessionStorage.getItem("token");
const Credentials = JSON.parse(LogedDts);
const animatedComponents = makeAnimated();
const colourStyles = {
  option: (styles, { data, isDisabled, isFocused, isSelected }) => {
    // const color = chroma(data.color);
    return {
      ...styles,
      backgroundColor: isFocused ? "#0096fb" : null,
      color: isFocused ? "#fff" : null,
    };
  },
};
export class ReviewHistory extends Component {
  constructor(props) {
    super(props);

    this.state = {
      deps: [],
      eSigModalShow: false,
      ReviewStatusDepsData: [],
      filtereddata: [],
      search: "",
    };
    this.state = {
      username: Credentials.UserName,
      activity: "Review Status",
      LoadingSpinnerShow: true,
    };

    if (props.isIdleTimeOut) {
      props.history.push("/");
    }
  }
  clearData() {
    this.setState({
      ReviewStatusDepsData: [],
      filtereddata: [],
      search: "",
    });
  }

  closeModal = () => {
    this.props.onHide();
    this.setState({
      ReviewStatusDepsData: [],
      filtereddata: [],
      search: "",
    });
  };

  BindReviewHistoryData = () => {
    var ProductId = this.props.ProductModuleId;
    var DocumentId = this.props.DocumentId;
    if (Credentials.token != null) {
      fetch(
        ReactAPI.WebAPIURL +
          "ApprovalWorkFlow/Get_WorkFlow_Details/" +
          ProductId +
          "/" +
          DocumentId,
        {
          method: "GET",
          headers: {
            Authorization: "Bearer " + Credentials.token,
            "Content-Type": "application/json",
          },
        }
      )
        .then((response) => response.json())
        .then((data) => {
          if (data.objectResult != null) {
            this.setState({ LoadingSpinnerShow: false });
            this.setState({ ReviewStatusDepsData: data.objectResult });
            this.setState({ filtereddata: data.objectResult });
          }
        })
        .catch((res) => {
          this.setState({ LoadingSpinnerShow: false });
          NotificationManager.error(
            "Failed to fetch  Review History Data",
            "Review History"
          );
        });
    } else {
      this.setState({ LoadingSpinnerShow: false });
      sessionStorage.clear();
      window.location.href = "/UserLogin";
    }
  };
  componentDidMount() {
    this.BindReviewHistoryData();
  }
  // handleChange = (e) => {
  //   this.setState({ search: e.target.value });
  //   if (e.target.value == "") {
  //     this.setState({ filtereddata: this.state.ReviewStatusDepsData });
  //   } else {
  //     const result = this.state.ReviewStatusDepsData.filter((temreviewdata) => {
  //       return temreviewdata.reviewedStartedName
  //         .toLowerCase()
  //         .match(this.state.search.toLowerCase());
  //     });
  //     this.setState({ filtereddata: result });
  //   }
  // };
  handleChange = (e) => {
    const { value } = e.target;
    this.setState({ search: value }, () => {
      if (value === "") {
        this.setState({ filtereddata: this.state.ReviewStatusDepsData });
      } else {
        const result = this.state.ReviewStatusDepsData.filter(
          (temreviewdata) => {
            return temreviewdata.reviewedStartedName
              .toLowerCase()
              .includes(value.toLowerCase());
          }
        );
        this.setState({ filtereddata: result });
      }
    });
  };

  paginationComponentOptions = {
    //rowsPerPageText: 'Filas por página',
    rangeSeparatorText: "of",
    selectAllRowsItem: true,
    selectAllRowsItemText: "All",
  };
  columns = [
    {
      name: "S No.",
      selector: (row) => this.state.ReviewStatusDepsData.indexOf(row) + 1,
      sortable: true,
      width: "90px",
    },
    {
      name: "Reviewer Name",
      selector: (row) => row.endReviewerName, //reviewedStartedName,//ended by
      sortable: true,
      width: "200px !important",
    },
    {
      name: "Comments",
      selector: (row) => row.comments,
      width: "200px  !important",
    },
    {
      name: "Reviewed Date",
      selector: (row) => row.reviwedEndedDatetime,
      sortable: true,
      width: "270px !important",
    },
    {
      name: "Status",
      selector: (row) =>
        row.workFlowStatusId == 2 && row.reviewStatus == 2
         // ? "Approved"
          ? "Accept"
          : row.workFlowStatusId == 2 && row.reviewStatus != 2
          ? "Reviewed"
          : row.workFlowStatusName, //row.workFlowStatusName,//workflowstatts==2 ?reviewed :row.workFlowStatusName
      width: "120px  !important",
    },
  ];

  render() {
    //console.log(this.state.ReviewStatusDepsData);
    //console.log(this.state.search);
    return (
      <div className="container">
        <LoadingSpinnerCls show={this.state.LoadingSpinnerShow} />
        <Row style={{ marginTop: "7%" }}>
          <Modal.Title id="contained-modal-title-vcenter">
            <h4>Review History</h4>
            <h6>{this.props.ProductName}</h6>
          </Modal.Title>

          <Col sm={12}>
            <DataTable
              striped
              bordered
              table-striped
              columns={this.columns}
              data={this.state.filtereddata}
              pagination
              fixedHeader
              fixedHeaderScrollHeight="450px"
              highlightOnHover
              paginationRowsPerPageOptions={[10, 25, 50, 100]}
              paginationComponentOptions={this.paginationComponentOptions}
              subHeader
              subHeaderComponent={
                <>
                  <div style={{ width: "25%", marginLeft: "-2%" }}>
                    <input
                      type="text"
                      placeholder="Search here"
                      className="inputcls"
                      // style={{ width: "32%" }}
                      value={this.state.search}
                      onChange={(e) => this.handleChange(e)}
                    />
                  </div>
                </>
              }
              subHeaderAlign="left"
            />
          </Col>

          <br />
          <br />
          <Modal.Footer>
            <Row className="col-md-1 offset-md-4">
              <ButtonToolbar>
                <Button
                  as={Col}
                  className="ButtonCls"
                  onClick={this.closeModal}
                  type="Cancel"
                >
                  Cancel
                </Button>
              </ButtonToolbar>
            </Row>
          </Modal.Footer>
        </Row>

        <NotificationContainer />
      </div>
    );
  }
}
