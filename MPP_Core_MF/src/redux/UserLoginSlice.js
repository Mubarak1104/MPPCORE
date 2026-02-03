import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { NotificationManager } from "react-notifications";
const LogedDts = sessionStorage.getItem("token");
const Credentials = JSON.parse(LogedDts); // Replace with the path to your ReactAPI module

// Async thunk for fetching workflow status
// export const fetchLoginSettingsList= createAsyncThunk(
//   "workflow/fetchLoginSettingsList",
//   async (_, { rejectWithValue }) => {
//     try {
//       const response = await fetch(`${process.env.REACT_APP_WEB_API_URL}UserManagement/GetLoginSettingsList/${Credentials.CompanyInformationId}`, {
//         method: "GET",
//         headers: {
//           Authorization: "Bearer " + Credentials.token,
//           "Content-Type": "application/json",
//         },
//       });

//       const data = await response.json();
//       return data.ObjectResult;
//     } catch (error) {
//       NotificationManager.error("Failed to fetch data", "All User Details In Group");
//       return rejectWithValue(error.message);
//     }
//   }
// );
// Async thunk for fetching workflow status
export const fetchLoginSettingsList = createAsyncThunk(
  "workflow/fetchLoginSettingsList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_WEB_API_URL}UserManagement/GetLoginSettingsList/1`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",  // ✅ Removed Authorization header
        },
      });

      const data = await response.json();
      // console.log("ObjectResult",data.ObjectResult)
      return data.ObjectResult;
    } catch (error) {
      //NotificationManager.error("Failed to fetch data", "All User Details In Group");
      return rejectWithValue(error.message);
    }
  }
);




// Create slice
const LoginSettingsListSlice = createSlice({
  name: "loginSettingsList",
  initialState: {
    LoginSettingsList: [],
    Loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLoginSettingsList.pending, (state) => {
        state.Loading = true;
      })
      .addCase(fetchLoginSettingsList.fulfilled, (state, action) => {
        state.Loading = false;
       // state.LoginSettingsList = action.payload;
        state.LoginSettingsList = Array.isArray(action.payload)
    ? action.payload
    : [action.payload]; 
      })
      .addCase(fetchLoginSettingsList.rejected, (state, action) => {
        state.Loading = false;
        state.error = action.payload;
      })
      
  },
});

export default LoginSettingsListSlice.reducer;
