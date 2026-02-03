import React, { createContext, useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io(`${window.location.origin}`, {
    transports: ["websocket"], // Enforce WebSocket instead of polling
    reconnectionAttempts: 5, // Retry 5 times before giving up
    reconnectionDelay: 3000, // Wait 3 seconds before retrying
    timeout: 20000, // 20 seconds timeout
  });
  

// Create Context
export const UserCountContext = createContext();

export const UserCountProvider = ({ children }) => {
    const [userCount, setUserCount] = useState(0);

    useEffect(() => {
        socket.on("userCount", (count) => {
            setUserCount(count);
        });

        return () => {
            socket.off("userCount");
        };
    }, []);

    return (
        <UserCountContext.Provider value={userCount}>
            {children}
        </UserCountContext.Provider>
    );
};
