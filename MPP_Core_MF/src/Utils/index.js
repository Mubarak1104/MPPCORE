// import UserManagemets from "../UserManagementApply/MyContext";

export const isVisible = (usrMgmttData, ModuleId, actionToDisplayNumber) => {
  const visibleObj = {
    isVisible: false,
    visibleData: null,
    // start
    // rvwHstry: null,
    // rvwStatus: null,
    // isApprvd: null,
    // end
  };

  if (
    usrMgmttData &&
    usrMgmttData.ObjectResult.some((val) => val.ModuleId === ModuleId)
  ) {
    let index = usrMgmttData.ObjectResult.findIndex(
      (i) => i.ModuleId === ModuleId
    );

    let actionValues = usrMgmttData.ObjectResult[index].ModuleFunctionality.map(
      (i) => i.Action
    );
    visibleObj.isVisible = actionValues.some(
      (i) => i === actionToDisplayNumber
    );

    // start
    // let rvwHstryValues = usrMgmttData.ObjectResult[
    //   index
    // ].ModuleFunctionality.map((i) => i.ReviewHistory);
    // let rvwStatusValues = usrMgmttData.ObjectResult[
    //   index
    // ].ModuleFunctionality.map((i) => i.ReviewStatus);
    // let isApprvdValues = usrMgmttData.ObjectResult[
    //   index
    // ].ModuleFunctionality.map((i) => i.IsApproved);
    // end

    visibleObj.visibleData = actionValues;
    // start
    // visibleObj.rvwHstry = rvwHstryValues;
    // visibleObj.rvwStatus = rvwStatusValues;
    // visibleObj.isApprvd = isApprvdValues;
    // end

    return visibleObj;
  } else {
    return visibleObj;
  }
};

export const Valuetoshowstatus = (statusPropsValues, moduleid) => {
  const statustoshow = {
    productionblkData: [],
    Reviewerstage: null,
    ApprovalWorkFlowId: null,
    ReviewerStatus: null,
  };

  if (
    statusPropsValues &&
    statusPropsValues.some((val) => val.ProductModuleId === moduleid)
  ) {
    let indexdata = statusPropsValues.findIndex(
      (i) => i.ProductModuleId === moduleid
    );
    let statusValues = statusPropsValues[indexdata].ProductionBlockList.map(
      (i) => i.ProductionBlockId
    );
    let rvrstage = statusPropsValues[indexdata].ReviewerStages;//!st letter changed to capital
    let apprWrkFlwId = statusPropsValues[indexdata].ApprovalWorkFlowId;
    let rvrStatus = statusPropsValues[indexdata].WorkFlowRoleId;

    // Assigining the values

    statustoshow.productionblkData = statusValues;
    statustoshow.Reviewerstage = rvrstage;
    statustoshow.ApprovalWorkFlowId = apprWrkFlwId;
    statustoshow.ReviewerStatus = rvrStatus;
    return statustoshow;
  } else {
    return statustoshow;
  }
};
