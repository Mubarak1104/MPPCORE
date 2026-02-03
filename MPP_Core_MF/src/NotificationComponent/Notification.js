import 'react-notifications/lib/notifications.css';
import React from 'react';
import {NotificationContainer, NotificationManager} from 'react-notifications';


//const NotificationContainer = window.ReactNotifications.NotificationContainer;
 //const NotificationManager = window.ReactNotifications.NotificationManager;

export class Notification extends React.Component {

   
    createNotification = (type) => {
      return () => {
        switch (type) {
          case 'info':
            NotificationManager.info('Info message');
            break;
           case 'success':
            NotificationManager.success('Record Saved Successfully', 'Title here');
            break;
          case 'warning':
            NotificationManager.warning('Warning message', 'Close after 3000ms', 3000);
            break;
          case 'error':
            NotificationManager.error('Failed', 'Click me!', 5000, () => {
            });
            break;
        }
      };
    };

    render() {
     // const NotificationContainer = window.ReactNotifications.NotificationContainer;
      //const NotificationManager = window.ReactNotifications.NotificationManager;
        return (
          <div>
            <button className='btn btn-info'
              onClick={this.createNotification('info')}>Info
            </button>
            <hr/>
            <button className='btn btn-success'
              onClick={this.createNotification('success')}>Success
            </button>
            <hr/>
            <button className='btn btn-warning'
              onClick={this.createNotification('warning')}>Warning
            </button>
            <hr/>
            <button className='btn btn-danger'
              onClick={this.createNotification('error')}>Error
            </button>
    
            <NotificationContainer/>
          </div>
        );
      }
    }
    
 