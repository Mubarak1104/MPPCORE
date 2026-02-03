/*Author: Arun
Date: 08-04-25
Description:
- For Session timeout alert screen added
Ticket: MPPL- 175
*/
import React, { useEffect, useState, useRef } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

const SessionAlert = ({ show, onClose, onFinalTimeout,handleSessionLogOut}) => {
  const [countdown, setCountdown] = useState(180);
  const countdownInterval = useRef(null);

  useEffect(() => {
    if (show && countdownInterval.current === null) {
      setCountdown(180);
      countdownInterval.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 2) {
            clearInterval(countdownInterval.current);
            countdownInterval.current = null;
            onClose(); // Close this modal
            onFinalTimeout(); // Show final timeout modal
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    // Clear interval if modal is closed
    if (!show && countdownInterval.current) {
      clearInterval(countdownInterval.current);
      countdownInterval.current = null;
    }

    return () => {
      clearInterval(countdownInterval.current);
      countdownInterval.current = null;
    };
  }, [show, onClose, onFinalTimeout]);
  const formatCountdown = (seconds) => {
    const min = String(Math.floor(seconds / 60)).padStart(2, '0');
    const sec = String(seconds % 60).padStart(2, '0');
    return `${min}:${sec}`;
  };
  
  return (
    <Modal
    show={show}
    onHide={onClose}
    backdrop="static"
    keyboard={false}
    centered
    dialogClassName=""
    style={{
      position: 'absolute',
      top: '50px',
      left: '50%',
      transform: 'translateX(-50%)',
      margin: 0,
      borderRadius: '8px',
      // boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      width: '545px',
    }}
  >
    <Modal.Header
      closeButton
      style={{
        backgroundColor: '#e6f6f8',
        borderBottom: 'none',
        borderTopLeftRadius: '8px',
        borderTopRightRadius: '8px',
      }}
    >
      <Modal.Title
        style={{
          color: '#4a4a4a',
          fontWeight: '600',
          fontSize: '20px',
        }}
      >
        Session Expiring Soon
      </Modal.Title>
    </Modal.Header>
  
    <Modal.Body style={{ padding: '20px 24px', fontSize: '16px', color: '#555' }}>
      <p style={{ marginBottom: '8px' }}>Your session will expire!</p>
      <p style={{ marginBottom: '16px' }}>
        Please save your work or take action to avoid being logged out.
      </p>
      <p style={{ fontWeight: '700', fontSize: '24px', margin: 0 }}>
        {formatCountdown(countdown)}
      </p>
    </Modal.Body>
  
    <Modal.Footer
      style={{
        borderTop: 'none',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'flex-start',
        gap: '12px',
      }}
    >
      <Button
        variant="primary"
        onClick={onClose}
        style={{
          backgroundColor: '#0052cc',
          borderColor: '#0052cc',
          borderRadius: '6px',
          padding: '7px 18px',
          fontWeight: '600',

        }}
      >
        Dismiss
      </Button>
      <Button
        variant="outline-secondary"
        onClick={handleSessionLogOut}
        style={{
          borderRadius: '6px',
          padding: '6px 18px',
          fontWeight: '500',
          color: '#333',
          border: '2px solid rgb(171 171 171)',
          backgroundColor: '#fff',
        }}
      >
        Log out now
      </Button>
    </Modal.Footer>
  </Modal>
  
  );
};

export default SessionAlert;
