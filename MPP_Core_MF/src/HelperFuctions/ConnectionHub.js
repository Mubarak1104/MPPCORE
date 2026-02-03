/*Author: Arun
Date: 16-04-25
Description:
- For singlelogon using signalr - remove the duplicate tab detection
Ticket: MPPL- 173
*/
  import {
    HubConnection,
    HubConnectionBuilder,
    HubConnectionState,
  } from "@microsoft/signalr";
import { useState } from "react";
// import { logout } from "../redux/authSlice";

  // let connection; // Variable to hold the SignalR connection
 let connection=null;
  /**
   * Checks if a SignalR connection is already established.
   * @returns {boolean} True if connected, otherwise false.
   */
  function isConnected() {
    const isConnect = sessionStorage.getItem("connection");
    return isConnect === "true"; // Return true if connected
  }

  /**
   * Sets the connection status in session storage.
   */
  function setIsConnected() {
    sessionStorage.setItem("connection", "true"); // Mark the connection as active
  }

  const sessionHubURL = process.env.REACT_APP_SESSION_HUB_URL;

  /**
   * Initializes the SignalR connection for managing session timeouts.
   * @returns {Promise<HubConnection|undefined>} The established SignalR connection or undefined if an error occurs.
   */
  async function initializeSessionTimeoutConnection() {
    try {
      connection = new HubConnectionBuilder()
        .withUrl(`${sessionHubURL}/SessionTimeoutHub`, {
          withCredentials: false,
        })
        .build(); 
        // setConnection(connection)
      const token = sessionStorage.getItem("token");
      const userId = JSON.parse(token)?.UserId.toString();
      const currentTabId = sessionStorage.getItem("tabId") || Date.now().toString();
      sessionStorage.setItem("tabId", currentTabId);

      connection.on("ConfirmSwitch", ({ message, oldConnectionId, tabId, userId }) => {
        if (sessionStorage.getItem("tabId") !== tabId) return;
        
        // Replace window.confirm with SweetAlert2
        Swal.fire({
          title: 'Switch Session?',
          text: message,
          // icon: 'question',
          showCancelButton: true,
          confirmButtonText: 'Switch to This Tab',
          cancelButtonText: 'Keep Other Tab',
          backdrop: `rgba(0, 0, 0, 0.85)`, // ⬅️ Higher opacity (0.85 is quite dark)

        }).then((result) => {
          if (result.isConfirmed) {
            // User confirmed to switch
            connection.invoke("ForceSwitch", {
              oldConnectionId,
              newConnectionId: connection.connectionId,
              userId,
              tabId,
            }).catch(err => console.error("ForceSwitch error:", err));
          } else {
            // User canceled the switch, perform logout or other actions
            // alert("Keeping previous session. Logging out here.");
            sessionStorage.removeItem("token");
            connection.stop().then(() => {
              window.location.href = "/UserLogin";
            });
          }
        });
      });
      connection.on("Logout", (message) => {
        // alert(message || "You have been logged out due to a new login.");
        sessionStorage.removeItem("token");
        connection.stop().then(() => {
          window.location.href = "/UserLogin";
        });
      });
      
      connection.on("GlobalLogout", (message) => {
        alert("GlobalLogout: " + message);
        sessionStorage.removeItem("token");
        window.location.href = "/UserLogin";
      });
      
  
      await connection.start();
      //console.log("✅ SignalR connection started");
  
      if (connection.state === HubConnectionState.Connected) {
        // Instead of sending Connect immediately, send a lightweight ping to let server decide
        // console.log("Waiting for possible ConfirmSwitch from server...");
        connection.invoke("Connect", userId, currentTabId,"E-Log")
          .catch(err => console.error("Error invoking CheckSession:", err));
      }
      // console.log("📡 SignalR Connected Details:", {
      //   connectionId: connection.connectionId,
      //   tabId: currentTabId,
      //   userId: userId,
      // });
      setIsConnected();
      return connection;
    } catch (error) {
      console.error("Error initializing SignalR connection:", error);
      // alert("Error initializing SignalR connection");
    }
  }
  

  /**
   * Starts the SignalR connection.
   * @returns {Promise<HubConnection>} The established SignalR connection.
   */
  export async function startConnection() {
    if (connection && connection.state === HubConnectionState.Connected) {
      // alert("Reusing existing SignalR connection");
      return connection;
    }
    return await initializeSessionTimeoutConnection();
  }

  /**
   * Stops the SignalR connection.
   * @returns {Promise<void>} A promise that resolves when the connection is stopped.
   */
  export async function stopConnection() {
    if (connection) {
      await connection.stop();
      // alert("SignalR connection stopped");
      connection = null;
    }
  }