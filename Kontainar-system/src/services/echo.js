// import Echo from 'laravel-echo';
// import Pusher from 'pusher-js';

// window.Pusher = Pusher;

// Real-time notifications are currently disabled to avoid dependency conflicts.
// The backend is set to 'log' driver.
// We export a mock object to prevent runtime errors in components using 'echo'.

const mockEcho = {
  private: () => ({
    listen: () => ({}),
    stopListening: () => ({}),
  }),
  leave: () => ({}),
  channel: () => ({
    listen: () => ({}),
    stopListening: () => ({}),
  }),
};

export default mockEcho;

/* Original Configuration (Restorable when backend dependencies are fixed)
const echo = new Echo({
  broadcaster: 'reverb',
  key: import.meta.env.VITE_REVERB_APP_KEY,
  wsHost: import.meta.env.VITE_REVERB_HOST,
  wsPort: import.meta.env.VITE_REVERB_PORT ?? 80,
  wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
  forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
  enabledTransports: ['ws', 'wss'],
});

export default echo;
*/
