import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    // Update state to display fallback UI
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details (optional)
    console.error('ErrorBoundary caught an error:', "Failed to load Remote App",errorInfo);
    // You can also log errors to an external service here
  }

  render() {
    if (this.state.hasError) {
      // Display a user-friendly error message
      return (
        <div style={styles.errorContainer}>
          <h2 style={styles.h2style}>Oops! Something went wrong.</h2>
          <p style={styles.errorp}>Failed to Load Remote App</p>
          <p style={styles.errorp}>The feature you're trying to access is currently unavailable. Please try again later.</p>
        </div>
      );
    }

    return this.props.children; 
  }
}

const styles = {
  errorContainer: {
    padding: '20px',
    backgroundColor: '#fdd',
    color: '#212529',
    border: '1px solid #900',
    borderRadius: '5px',
    margin: '10% 0',

  },
  errorp: {
    "argin-top": "1em",
    "text-align": "center",
    color: "#000000"

  },
  h2style: {
    "argin-top": "1em",
    "text-align": "center",
    color: "#000000"

  },
};

export default ErrorBoundary;