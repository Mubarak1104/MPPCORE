import React from "react";
import { useEffect,useState  } from "react";
const QMSDashboard = () => {
  const [productCode, setProductCode] = useState(sessionStorage.getItem("MPPProductCode"));
 const [productTitle, setProductTitle] = useState(sessionStorage.getItem("MPPProductTitle"));

  useEffect(() => {
    const interval = setInterval(() => {
      const storedCode = sessionStorage.getItem("MPPProductCode");
      const storedTitle = sessionStorage.getItem("MPPProductTitle");
      if (storedCode && storedCode !== productCode) {
        setProductCode(storedCode);
        clearInterval(interval); // stop polling once we have it
      }
        if (storedTitle && storedTitle !== productTitle) {
        setProductTitle(storedTitle);
        clearInterval(interval); // stop polling once we have it
      }
    }, 500); // check every 500ms

    return () => clearInterval(interval); // cleanup on unmount
  }, [productCode])
  
  return (
    <div style={{"margin-top":"12%"}}>
    <center>
    <h1 className="text-3xl font-bold text-blue-600" style={{color:"#666666"}}>Welcome to {productCode}</h1>
    <p className="text-gray-600 mt-2" style={{color:"#666666"}}>{productTitle}</p>
     </center>
  </div>
  );
};

export default QMSDashboard;
