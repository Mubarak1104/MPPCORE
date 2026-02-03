// //RadiantProSlice
// import { createSlice } from '@reduxjs/toolkit';
// import React from "react";

// const initialState = {
//   Menu: "",
//   Submenu: "",
//   TableName:"",
//   ActionName:"",
// };

// const RadiantProSlice = createSlice({
//   name:'RadiantPro',
//   initialState,
//   reducers: {
//     AddMenu: (state, action) => {
//       state.Menu = action.payload;
//       state.Submenu = "";
//     },
//     AddSubmenu: (state, action) => {
//       state.Submenu = action.payload;
//     },
//     AddTableName: (state, action) => {
//       state.TableName = action.payload;
//     },
//     AddActionName: (state, action) => {
//       state.ActionName = action.payload;
//     },

//   },
// });

// export const { AddMenu, AddSubmenu,AddTableName,AddActionName } = RadiantProSlice.actions;

// export default RadiantProSlice.reducer;
// src/redux/RadiantProSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  Menu: "",
  Submenu: "",
  TableName: "",
  ActionName: "",
};

const RadiantProSlice = createSlice({
  name: 'RadiantPro',
  initialState,
  reducers: {
    AddMenu: (state, action) => {
      state.Menu = action.payload;
      state.Submenu = "";
    },
    AddSubmenu: (state, action) => {
      state.Submenu = action.payload;
    },
    AddTableName: (state, action) => {
      state.TableName = action.payload;
    },
    AddActionName: (state, action) => {
      state.ActionName = action.payload;
    },
  },
});

export const { AddMenu, AddSubmenu, AddTableName, AddActionName } = RadiantProSlice.actions;

export default RadiantProSlice.reducer;
