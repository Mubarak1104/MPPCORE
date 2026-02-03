
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  User: {},
  SidebarFlow: [],
  Credentials :{},
  BasicPageCntrlData: {},
};

const TemplateSlice = createSlice({
  name: "template",
  initialState,
  reducers: {
    AddSidebar: (state, action) => {
      state.SidebarFlow = action.payload;
    },
    AddCredentials: (state, action) => {
      state.Credentials = action.payload;
    },
    AddBasicPageCntrlData: (state, action) => {
      state.BasicPageCntrlData = action.payload;
    },
    ResetTemplateState: () => initialState,
    // LOGIN_API_URL: process.env.REACT_APP_LOGIN_API_URL,
    // WEB_API_URL: process.env.REACT_APP_WEB_API_URL
    
    // RemovedSelectedSampleResult: (state, action) => {
    //   return {
    //     ...initialState,
    //     User: state.User,
    //     RunType: state.RunType,
    //   };
    // },
  },
});

export const { AddSidebar,AddCredentials,AddBasicPageCntrlData,ResetTemplateState} = TemplateSlice.actions;

export default TemplateSlice.reducer;
