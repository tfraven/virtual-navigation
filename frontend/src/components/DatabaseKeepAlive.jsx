import { useEffect } from 'react';

const DatabaseKeepAlive = () => {
  useEffect(() => {
    // Simple database ping when user visits website
    const pingDatabase = async () => {
      try {
        const response = await fetch('/api/ping', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          console.log('💓 Database ping successful');
        }
      } catch (error) {
        // Silently fail - this is normal if backend is not running
      }
    };

    // Ping once when user visits
    pingDatabase();

    // Set up interval to ping every 60 seconds while user is on the website
    const interval = setInterval(pingDatabase, 60000); // 60 seconds - balanced approach

    // Cleanup interval when component unmounts
    return () => {
      clearInterval(interval);
    };
  }, []);

  // This component doesn't render anything
  return null;
};

export default DatabaseKeepAlive;
