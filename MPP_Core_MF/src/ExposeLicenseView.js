// Modified By: Veena
// Date: 3-04-25,4-04-25
// Description:
// - For License view screen - if remote app true is there that time only license view should bind
//Ticket: MPPL- 147
import React, { useState, useEffect } from "react";
import ReactDOM from 'react-dom/client'; // React 18
import { createMemoryHistory } from 'history';
import App from "./App";
import { Provider } from 'react-redux';
import store from "./redux/store"; // Ensure store is correctly configured
import { BrowserRouter as Router } from 'react-router-dom';

let root;
// this will use for to render remote app
const mount = (el) => {
  const history = createMemoryHistory();

  if (!root) {
    root = ReactDOM.createRoot(el);
  } // Create a root.

  root.render(
      <Provider store={store}>
        {/* <StylesProvider injectFirst>*/}
          <Router history={history}> 
            <App />
          </Router>
         {/*</StylesProvider> */}
      </Provider>
  );
};
// If we are in development and in isolation,
// call mount immediately
if (process.env.NODE_ENV === 'development') {
  // console.log("Rendering Expose File in dev");
  const devRoot = document.querySelector('#DivMPPCoreLicenseProject');

  if (devRoot) {
    mount(devRoot);
  }
}
else if (process.env.NODE_ENV === 'production') {
  // console.log("Rendering Expose File in prod");
   const devRoot = document.querySelector('#DivMPPCoreLicenseProject');
 
   if (devRoot) {
    // console.log("HI hello License View  bootstrap");
     mount(devRoot);
   }
 }

export { mount };