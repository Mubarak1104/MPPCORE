// apiUtils.js
export const fetchData = async (url, method = "GET", headers = {}) => {
    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers, // Merge any additional headers if provided
        },
      });
      
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
  
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Fetch error:", error);
      throw error; // Re-throw the error to handle it elsewhere
    }
  };
  