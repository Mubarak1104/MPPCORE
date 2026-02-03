import axios from "axios";
import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import { ReactAPI } from "../Microservice/ReactAPI";
// import { LoadingSpinnerCls } from "../../LoadingSpinner/LoadingSpinnerCls";
import { LoadingSpinnerCls } from "../LoadingSpinner/LoadingSpinnerCls";

function UserManagemets(WrappedComponent) {
  return function AddDetails(props) {
    const LogedDts = sessionStorage.getItem("token");
    const Credentials = JSON.parse(LogedDts);
    const [Apidata, setApidata] = useState(null);
    const [BasicControlData, setBasicControlData] = useState(null);
    const [dataToshowstatus, setdataToshowstatus] = useState(null);
    useEffect(() => {
      axios
        .post(
          ReactAPI.WebAPIURL + "Authorisation/Get_FunctionalityList_By_RoleId",
          {
            AppUserId: Credentials?.UserId,
            RoleId: Credentials?.RoleId,
          },
          {
            headers: {
              Authorization: "Bearer " + Credentials?.token,
              "Content-Type": "application/json",
            },
          }
        )
        .then((res) => {
          setApidata(res.data);
        })
        .catch((err) => {});
    }, []);

    // new api

    useEffect(() => {
      axios
        .get(
          `${ReactAPI.WebAPIURL}ApprovalWorkFlow/Get_AllFunctionalityList_By_ReviewerId?ReviewerId=${Credentials?.UserId}`,
          {
            headers: {
              Authorization: "Bearer " + Credentials?.token,
              "Content-Type": "application/json",
            },
          }
        )
        .then((res) => {
          setdataToshowstatus(res.data.ObjectResult);
        })
        .catch((err) => {
          // Handle errors
        });
    }, []); // Add any dependencies needed here

    useEffect(() => {
      axios
        .get(
          ReactAPI.WebAPIURL + "Authorisation/GetBesicPgaeControlsSettingsList",
          {
            headers: {
              Authorization: "Bearer " + Credentials?.token,
              "Content-Type": "application/json",
            },
          }
        )
        .then((res) => {
          setBasicControlData(res.data.ObjectResult[0]);
        });
      // .catch((err) => {});
    }, []);
    return Apidata === null ||
      BasicControlData === null ||
      dataToshowstatus === null ? (
      // <h1>Loading........</h1>
      <LoadingSpinnerCls show={true} />
    ) : (
      <WrappedComponent
        userManagementData={Apidata}
        BasicPageCntrlData={BasicControlData}
        DataToshowtheStatus={dataToshowstatus}
        {...props}
      />
    );
  };
}

export default UserManagemets;
