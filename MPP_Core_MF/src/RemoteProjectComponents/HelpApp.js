// // // import { mount } from 'helpProduct/HelpApp';
// // import React from "react";
// // import  { useRef, useEffect } from 'react';
// // import { useNavigate  } from 'react-router-dom';
// // //use below in ur project
// // //import { useHistory } from 'react-router-dom';
// // const  HelpApp = () => {
// //   const ref = useRef(null);
// //   const navigate  = useNavigate();
// //   //use belo in ur project refer udemy 93 vedio
// //   //const history = useHistory();
// //   //console.log("HI hello in cleaning log app");
// //    // use below in ur project
// //     useEffect(() => {
// // //console.log(ref.current,"ref.current");
// //       mount(ref.current, {
// //         onNavigate: ({ pathname: nextPathname }) => {
// //           const { pathname } = history.location;
// //            //console.log(pathname,"pathname");
// //           if (pathname !== nextPathname) {
// //             history.push(nextPathname);
// //           }
// //         },
// //       }
// //     );
// //     });
 
// //      return <div ref={ref} style={{"margin-top":"7%"}}/>;
 
// //     };
 
// // export default HelpApp;

// //Implemeneted By Mubarak Ticket No 48
// import { mount } from 'helpProduct/HelpApp';
// //import { mount } from 'cleaningLogProject/HomePage'; working
// //import { mount } from 'cleaningLogProject/ChooseRunType';
// import React from "react";
// import  { useRef, useEffect } from 'react';
// import { useNavigate  } from 'react-router-dom';
// //use below in ur project
// //import { useHistory } from 'react-router-dom';
// const  HelpApp = () => {
//   const ref = useRef(null);
//   const navigate  = useNavigate();
// //   use belo in ur project refer udemy 93 vedio
// //   const history = useHistory();
//   //  console.log("HI hello from home mount");
// //    use below in ur project
//     useEffect(() => {
// //console.log(ref.current,"ref.current");
//       mount(ref.current, {
//         onNavigate: ({ pathname: nextPathname }) => {
//           const { pathname } = history.location;
//           // console.log(pathname,"pathname");
//           if (pathname !== nextPathname) {
//             history.push(nextPathname);
//           }
//         },
//       }
//     );
//     });

//     return <div ref={ref}/>;
    
//   };
  


  
//    export default HelpApp;

import { mount } from 'helpProduct/HelpApp';
import React from "react";
import  { useRef, useEffect } from 'react';
import { useNavigate  } from 'react-router-dom';
//use below in ur project
//import { useHistory } from 'react-router-dom';
const  RadiantproHelpApp = () => {
  const ref = useRef(null);
  const navigate  = useNavigate();
  //use belo in ur project refer udemy 93 vedio
  //const history = useHistory();
  //console.log("HI hello in cleaning log app");
   // use below in ur project
    useEffect(() => {
//console.log(ref.current,"ref.current");
      mount(ref.current, {
        onNavigate: ({ pathname: nextPathname }) => {
          const { pathname } = history.location;
           //console.log(pathname,"pathname");
          if (pathname !== nextPathname) {
            history.push(nextPathname);
          }
        },
      }
    );
    });
 
     return <div ref={ref} style={{"margin-top":"7%"}}/>;
 
    };
 
export default RadiantproHelpApp;
 
