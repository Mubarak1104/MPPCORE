// Modified By: Veena
// Date: 3-04-25,4-04-25
// Description:
// - For License view screen - if remote app true is there that time only license view should bind
//Ticket: MPPL- 147
import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client"; // React 18
import { BrowserRouter as Router } from "react-router-dom";
import { Provider } from "react-redux";
import { MsalProvider } from "@azure/msal-react";
import App from "./App";
import store from "./redux/store";
import useMsalConfig from "./useMsalConfig";

const AppWithMsal = () => {
  const [msalInstance, setMsalInstance] = useState(null);
  const fetchedMsalInstance = useMsalConfig();

  useEffect(() => {
    if (fetchedMsalInstance) {
      setMsalInstance(fetchedMsalInstance);
    }
  }, [fetchedMsalInstance]);

  if (!msalInstance) {
    return <p>Loading authentication...</p>;
  }

  return (
    <MsalProvider instance={msalInstance}>
      <App />
    </MsalProvider>
  );
};

const container = document.getElementById("DivMPPCoreProject");
const root = ReactDOM.createRoot(container);

root.render(
  <Provider store={store}>
    <Router>
      <AppWithMsal />
    </Router>
  </Provider>
);

