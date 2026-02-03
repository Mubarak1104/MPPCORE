import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { NotificationManager } from "react-notifications";
const LogedDts = sessionStorage.getItem("token");
const Credentials = JSON.parse(LogedDts); // Replace with the path to your ReactAPI module

// Async thunk to fetch user settings
export const fetchUserSettings = createAsyncThunk(
  "userSettings/fetchUserSettings",
  async (Credentials, { rejectWithValue }) => {
    try {
      if (!Credentials?.token) {
        sessionStorage.clear();
        window.location.href = "/UserLogin";
        return rejectWithValue("User not authenticated");
      }

      const response = await fetch(
        `${process.env.REACT_APP_WEB_API_URL}UserManagement/GetAllUserSettingsList/${Credentials?.CompanyInformationId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${Credentials.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data?.message || "Failed to fetch data");

      return data.ObjectResult || [];
    } catch (error) {
      NotificationManager.error("Failed to Password Length", "Security Credentials");
      return rejectWithValue(error.message);
    }
  }
);

const userSettingsSlice = createSlice({
  name: "userSettings",
  initialState: {
    settings: [],
    status: "idle", // idle | loading | succeeded | failed
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserSettings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUserSettings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.settings = action.payload;
      })
      .addCase(fetchUserSettings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default userSettingsSlice.reducer;
