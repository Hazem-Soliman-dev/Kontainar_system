// API Service for System Chat (Local Simulation using localStorage)
// Note: We use localStorage to simulate a database because the backend endpoints
// (/v1/system/chat/...) do not exist on the server yet, causing 405 errors.

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Key for localStorage
const DB_KEY = 'mock_chat_db_v1';

// Initial Seed Data (only used if DB doesn't exist)
const INITIAL_DB = {
  contacts: [
    {
      id: 1,
      name: 'System Admin',
      status: 'online',
      lastMessage: 'Welcome to the system support.',
      time: 'Now',
      unread: 1,
      avatar: '',
      messages: [
        {
          id: 101,
          sender: 'other',
          text: 'مرحباً، كيف يمكننا مساعدتك اليوم؟',
          time: new Date(Date.now() - 3600000).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          status: 'read',
        },
      ],
    },
    {
      id: 2,
      name: 'Sales Department',
      status: 'away',
      lastMessage: 'Your order #12345 is confirmed.',
      time: 'Yesterday',
      unread: 0,
      avatar: '',
      messages: [],
    },
  ],
  otp: null, // To store current valid OTP
};

// Helper: Get DB
const getDb = () => {
  const dbStr = localStorage.getItem(DB_KEY);
  if (!dbStr) {
    localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DB));
    return INITIAL_DB;
  }
  return JSON.parse(dbStr);
};

// Helper: Save DB
const saveDb = (data) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

export const chatAPI = {
  // Simulate sending OTP
  // In reality, this would trigger an SMS. Here we just log it and store it.
  sendOtp: async (phone) => {
    await delay(1000); // Simulate network
    const db = getDb();
    const mockOtp = '1234'; // Fixed for testing

    // Store OTP for verification
    db.otp = { phone, code: mockOtp, expires: Date.now() + 300000 }; // 5 min exp
    saveDb(db);

    console.log(`[MockSMS] Sending OTP ${mockOtp} to ${phone}`);
    return { success: true, message: 'OTP Sent successfully' };
  },

  // Verify OTP
  verifyOtp: async (phone, code) => {
    await delay(1000);
    const db = getDb();

    // Always accept 1234 for testing purposes or check against DB
    if (code === '1234' || (db.otp && db.otp.code === code && db.otp.phone === phone)) {
      return {
        success: true,
        token: 'mock-valid-token',
        user: { name: 'Verified User', phone },
      };
    }

    throw new Error('رمز التحقق غير صحيح (جرب 1234)');
  },

  // Get Contacts
  getContacts: async () => {
    await delay(500);
    const db = getDb();
    // Return contacts without full message history to save bandwidth logic
    return { data: db.contacts.map(({ messages, ...rest }) => rest) };
  },

  // Get Messages
  getMessages: async (contactId) => {
    await delay(500);
    const db = getDb();
    const contact = db.contacts.find((c) => c.id === parseInt(contactId));
    if (!contact) return { data: [] };
    return { data: contact.messages || [] };
  },

  // Send Message
  sendMessage: async (contactId, text) => {
    await delay(300);
    const db = getDb();
    const contactIndex = db.contacts.findIndex((c) => c.id === parseInt(contactId));

    if (contactIndex === -1) throw new Error('الاتصال غير موجود');

    const newMessage = {
      id: Date.now(),
      sender: 'me',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
    };

    // Add message
    db.contacts[contactIndex].messages.push(newMessage);
    // Update last message preview
    db.contacts[contactIndex].lastMessage = text;
    db.contacts[contactIndex].time = 'الآن';

    saveDb(db);

    // Auto-reply simulation (optional, makes it feel alive)
    setTimeout(() => {
      const currentDb = getDb();
      const idx = currentDb.contacts.findIndex((c) => c.id === parseInt(contactId));
      if (idx !== -1) {
        const reply = {
          id: Date.now() + 1,
          sender: 'other',
          text: 'شكراً لرسالتك، سنرد عليك قريباً.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        };
        currentDb.contacts[idx].messages.push(reply);
        currentDb.contacts[idx].lastMessage = 'شكراً لرسالتك، سنرد عليك قريباً.';
        currentDb.contacts[idx].unread += 1; // Increment unread
        saveDb(currentDb);
        // Note: The UI won't auto-update without setting up a listener or polling,
        // but reloading the chat will show it.
      }
    }, 3000);

    return { success: true, data: newMessage };
  },
};

export default chatAPI;
