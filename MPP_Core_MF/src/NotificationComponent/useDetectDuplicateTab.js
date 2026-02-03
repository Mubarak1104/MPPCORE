// Ticket: MPPL- RPRO
// Modified By: Mubarak R
// Date: 04-06-2025
// Description:Duplicate Tab related work
// // import { useEffect } from 'react';
// import { v4 as uuidv4 } from 'uuid';
// import { logout } from '../redux/authSlice';
// import { useDispatch } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import { AddCredentials } from '../redux/TemplateSlice';
// import Swal from 'sweetalert2';

// const useDetectDuplicateTab = () => {
//     const dispatch = useDispatch();
//     const navigate = useNavigate();
  
//       useEffect(() => {
//         // Always generate a new unique ID for this tab
//         if (!localStorage.getItem('activeTabId')) {
//         localStorage.removeItem('activeTabId' );
//     }
//         const newTabId = uuidv4();
//        const tabId = sessionStorage.getItem('tabId');
//         // Check if another tab is already active
//         const existingActiveTabId = localStorage.getItem('activeTabId');
//         if (tabId&&existingActiveTabId && existingActiveTabId !== newTabId) {   
        
//         Swal.fire({
//             icon: 'warning',
//             title: 'Duplicate Tab Detected',
//             text: 'You have created a duplicate tab. Please close this tab and continue on your original session.',
//             showConfirmButton: false,
//             allowOutsideClick: false,
//             allowEscapeKey: false,
//             backdrop: `rgba(0, 0, 0, 0.85)`
//           });
    
//         } else {
//             if(tabId !=null){
//                 localStorage.setItem('activeTabId', newTabId);
//               }          
//         }
     
//         // Clean up on unload - remove if this tab was the active one
//         const handleUnload = () => {
//           if (localStorage.getItem('activeTabId') === newTabId) {
//             localStorage.removeItem('activeTabId');
//           }
//         };
    
//         window.addEventListener('beforeunload', handleUnload);
//         return () => window.removeEventListener('beforeunload', handleUnload);
//       }, []);
//     };

// export default useDetectDuplicateTab;
// useDetectDuplicateTab.js
// import { useEffect } from "react";
// import { v4 as uuidv4 } from "uuid";
// import Swal from "sweetalert2";

// const useDetectDuplicateTab = () => {
//   useEffect(() => {
//     if(!sessionStorage.getItem("token")){
//       console.log("token",sessionStorage.getItem("token"))
//       return;
//     }
//     const tabId = uuidv4();
//     const channel = new BroadcastChannel("tab-detection");

//     // Send a ping to others to see if any tab is active
//     channel.postMessage({ type: "check", tabId });

//     let isDuplicate = false;

//     // Listen for responses or pings
//     channel.onmessage = (event) => {
//       const { type, tabId: otherTabId } = event.data;

//       if (type === "check") {
//         // Another tab is checking — respond back
//         channel.postMessage({ type: "alive", tabId });
//       } else if (type === "alive" && otherTabId !== tabId) {
//         // Someone else is alive, mark as duplicate
//         isDuplicate = true;
//         showDuplicateTabAlert();
//       }
//     };

//     const showDuplicateTabAlert = () => {
//       Swal.fire({
//         icon: "warning",
//         title: "Duplicate Tab Detected",
//         text: "Please close this tab and use the original session.",
//         showConfirmButton: false,
//         allowOutsideClick: false,
//         allowEscapeKey: false,
//         backdrop: `rgba(0, 0, 0, 0.85)`
//       });
//     };

//     return () => {
//       channel.close();
//     };
//   }, []);
// };

// export default useDetectDuplicateTab;

import Swal from "sweetalert2";
const TAB_KEY = "MPP-Tab-Open";

export const useDetectDuplicateTab = (duplicatehandleLogout) => {
  if (localStorage.getItem(TAB_KEY)) {
    // Show SweetAlert warning and logout on confirm
    Swal.fire({
      icon: "warning",
      title: "Duplicate Tab Detected",
      text: "This app is already open in another tab. You will be logged out.",
      confirmButtonText: "OK",
      allowOutsideClick: false,
      allowEscapeKey: false,
      backdrop: `rgba(0, 0, 0, 0.85)`
    }).then(() => {
      duplicatehandleLogout(); // logout callback
    });
  } else {
    localStorage.setItem(TAB_KEY, "true");

    window.addEventListener("beforeunload", () => {
      localStorage.removeItem(TAB_KEY);
    });
  }
};

