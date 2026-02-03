import { useState } from 'react';

export default function useToken() {
  const getToken = () => {
    const tokenString = sessionStorage.getItem('token');
    //console.log("tokenString",tokenString);
    const userToken = JSON.parse(tokenString);
    //console.log("userToken userToken",userToken);
    return userToken
  };

  const [token, setToken] = useState(getToken());

  const saveToken = userToken => {
    sessionStorage.setItem('token', JSON.stringify(userToken));
   
    setToken(userToken);
  };
 
  return {
    setToken: saveToken,
    token
  }
}