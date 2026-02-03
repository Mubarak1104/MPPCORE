// export const msalConfig = {
//     auth: {
//         clientId: "5d371e95-9fc1-4481-b9df-76321b18d6e4",  // Replace with your actual client ID
//         authority: "https://login.microsoftonline.com/c2a76eee-5550-45c4-a84f-04c9a375b98e",  // Your tenant ID here
//         redirectUri: "http://localhost:3004",  // Your redirect URI
//     },
//     cache: {
//         cacheLocation: "sessionStorage",
//         storeAuthStateInCookie: true
//     },
   
// };

// export const loginRequest = {
//     scopes: ["User.Read"]
// };
// export const msalConfig = {
//     auth: {
//         clientId: "5d371e95-9fc1-4481-b9df-76321b18d6e4",
//         authority: "https://login.microsoftonline.com/c2a76eee-5550-45c4-a84f-04c9a375b98e",
//         redirectUri: "http://localhost:3004/",
//         postLogoutRedirectUri: "http://localhost:3004/",
//     },
//     cache: {
//         cacheLocation: "localStorage",
//         storeAuthStateInCookie: true,
//     }
// };


// export const loginRequest = {
//     scopes: ["openid", "profile", "email", "User.Read"] // OpenID scope is required for an ID token
// };
/*
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

import { LogLevel } from "@azure/msal-browser";

/**
 * Configuration object to be passed to MSAL instance on creation. 
 * For a full list of MSAL.js configuration parameters, visit:
 * https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-browser/docs/configuration.md 
 */

export const msalConfig = {
    auth: {
        // clientId:  "5d371e95-9fc1-4481-b9df-76321b18d6e4",
        clientId:  "5d371e95-9fc1-4481-b9df-76321b18d6e4",
        // authority: "https://login.microsoftonline.com/c2a76eee-5550-45c4-a84f-04c9a375b98e",
        authority: "https://login.microsoftonline.com/c2a76eee-5550-45c4-a84f-04c9a375b98e",
        redirectUri: "http://localhost:3004",
        postLogoutRedirectUri: "http://localhost:3004",
        knownAuthorities: ["login.microsoftonline.com"], // Ensure known authorities are set
        protocolMode: "OIDC", // Use OpenID Connect mode
    },
    cache: {
        cacheLocation: "sessionStorage", // This configures where your cache will be stored
        storeAuthStateInCookie: false, // Set this to "true" if you are having issues on IE11 or Edge
    },
    system: {	
        loggerOptions: {	
            loggerCallback: (level, message, containsPii) => {	
                if (containsPii) {		
                    return;		
                }		
                switch (level) {
                    case LogLevel.Error:
                        console.error(message);
                        return;
                    case LogLevel.Info:
                        console.info(message);
                        return;
                    case LogLevel.Verbose:
                        console.debug(message);
                        return;
                    case LogLevel.Warning:
                        console.warn(message);
                        return;
                    default:
                        return;
                }	
            }	
        }	
    }
};

/**
 * Scopes you add here will be prompted for user consent during sign-in.
 * By default, MSAL.js will add OIDC scopes (openid, profile, email) to any login request.
 * For more information about OIDC scopes, visit: 
 * https://docs.microsoft.com/en-us/azure/active-directory/develop/v2-permissions-and-consent#openid-connect-scopes
 */
export const loginRequest = {
    scopes: ["openid", "profile", "email", "User.Read"]
};

/**
 * Add here the scopes to request when obtaining an access token for MS Graph API. For more information, see:
 * https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-browser/docs/resources-and-scopes.md
 */
export const graphConfig = {
    graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
};