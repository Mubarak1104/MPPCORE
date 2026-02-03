// import { configureStore, createSlice } from "@reduxjs/toolkit";

// const authSlice = createSlice({
//   name: "auth",
//   initialState: { isAuthenticated: false },
//   reducers: {
//     login: (state) => {
//       state.isAuthenticated = true;
//     },
//     logout: (state) => {
//       state.isAuthenticated = false;
//     },
//   },
// });

// export const { login, logout } = authSlice.actions;
// export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;

// const store = configureStore({
//   reducer: {
//     auth: authSlice.reducer,
//   },
// });

// export default store;
// src/redux/store.js
// src/redux/store.js
import { configureStore } from "@reduxjs/toolkit";
import authReducer from './authSlice';  // Make sure this import is correct
import radiantProReducer from './RadiantProSlice';
import templateReducer from './TemplateSlice';
import loginSettingReducer from "./UserLoginSlice"
import userSettingsReducer  from "./userSettingsSlice"
// import MSauthReducer from './MSauthSlice';


const store = configureStore({
  reducer: {
    auth: authReducer,  // Handling auth state
    radiantPro: radiantProReducer,
    template: templateReducer,
    loginSettingsList: loginSettingReducer,
    userSettings: userSettingsReducer,
    // MSauth:MSauthReducer

  },
});

export default store;


