import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchLoginSettingsList } from "./redux/UserLoginSlice";
import { LogLevel, PublicClientApplication } from "@azure/msal-browser";

const useMsalConfig = () => {
  const dispatch = useDispatch();
  const { LoginSettingsList, Loading } = useSelector((state) => state.loginSettingsList);
  const [msalInstance, setMsalInstance] = useState(null);
  useEffect(() => {
    dispatch(fetchLoginSettingsList());
  }, [dispatch]);

  useEffect(() => {
    if (LoginSettingsList) {
        // console.log("settings 2",LoginSettingsList[0])
      const settings = LoginSettingsList[0]; // Assuming only one setting is needed
// console.log("settings",{
//     clientId: settings?.ClientId,
//     authority: `https://login.microsoftonline.com/${settings?.TenantId}`,
//     redirectUri: settings?.RedirectUrL,
//     postLogoutRedirectUri: settings?.RedirectUrL,
//     knownAuthorities: ["login.microsoftonline.com"],
//     protocolMode:  "OIDC",
//   })
      const msalConfig = {
        auth: {
          clientId: settings?.ClientId,
          authority: `https://login.microsoftonline.com/${settings?.TenantId}`,
          redirectUri: settings?.RedirectUrL,
          postLogoutRedirectUri: settings?.RedirectUrL,
          knownAuthorities: ["login.microsoftonline.com"],
          protocolMode:  "OIDC",
        },
        cache: {
          cacheLocation: "sessionStorage",
          storeAuthStateInCookie: false,
        },
        system: {
          loggerOptions: {
            loggerCallback: (level, message, containsPii) => {
              if (containsPii) return;
              switch (level) {
                case LogLevel.Error:
                  // console.error(message);
                  break;
                case LogLevel.Info:
                  // console.info(message);
                  break;
                case LogLevel.Verbose:
                  // console.debug(message);
                  break;
                case LogLevel.Warning:
                  // console.warn(message);
                  break;
                default:
                  break;
              }
            },
          },
        },
      };

      setMsalInstance(new PublicClientApplication(msalConfig));
    }
  }, [LoginSettingsList,Loading ]);

  return msalInstance;
};

export default useMsalConfig;
