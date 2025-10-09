import { useEffect } from 'react';

const DatabaseKeepAlive = () => {
  useEffect(() => {
    // ULTRA-AGGRESSIVE database wakeup when user visits website
    const wakeupDatabase = async () => {
      try {
        // First try the ultra-aggressive wakeup endpoint
        const wakeupResponse = await fetch('/api/wakeup', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (wakeupResponse.ok) {
          console.log('🚀 Database ULTRA-AGGRESSIVELY woken up from frontend!');
        } else {
          // Fallback to regular ping
          const pingResponse = await fetch('/api/ping', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          
          if (pingResponse.ok) {
            console.log('💓 Database pinged from frontend - keeping awake!');
          }
        }
      } catch (error) {
        console.log('Database wakeup failed (this is normal if backend is not running locally):', error.message);
      }
    };

    // Wake up database immediately
    wakeupDatabase();

    // Set up interval to wake up database every 30 seconds while user is on the website
    const interval = setInterval(wakeupDatabase, 30000);

    // Cleanup interval when component unmounts
    return () => {
      clearInterval(interval);
    };
  }, []);

  // This component doesn't render anything
  return null;
};

export default DatabaseKeepAlive;
