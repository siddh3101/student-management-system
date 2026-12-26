/**
 * Student Management System - LocalStorage Utility
 * 
 * Handles client-side persistent storage for users, student records,
 * active sessions, form validation regex rules, and canvas image compression.
 */

export const KEYS = {
  users: 'sms_users',
  students: 'sms_students',
  session: 'sms_session'
};

// Default seed data for initial launch (e.g. for practical evaluation demo)
export const DEFAULT_STUDENTS = [
  {
    id: 'std_01',
    name: 'Aarav Sharma',
    mobile: '9876543210',
    email: 'aarav.sharma@example.com',
    pincode: '400001',
    dob: '2004-08-15',
    gender: 'Male',
    address: 'Flat 402, Sunrise Heights, MG Road, Fort, Mumbai',
    image: '/students/aarav.jpg',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'std_02',
    name: 'Priya Patel',
    mobile: '8765432109',
    email: 'priya.patel@example.com',
    pincode: '560001',
    dob: '2005-03-22',
    gender: 'Female',
    address: '12/A, Green Valley Residency, Indiranagar, Bengaluru',
    image: '/students/priya.jpg',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

export const DEFAULT_USERS = [
  {
    id: 'usr_demo',
    name: 'Evaluator Admin',
    email: 'admin@college.edu',
    mobile: '9876543210',
    password: 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f', // SHA-256 for 'Password@123'
    createdAt: new Date().toISOString()
  }
];

/**
 * Safely reads a key from LocalStorage, falling back if not set or corrupted
 */
export const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      // Auto-seed default students and demo user on first run
      if (key === KEYS.students) {
        write(KEYS.students, DEFAULT_STUDENTS);
        return DEFAULT_STUDENTS;
      }
      if (key === KEYS.users) {
        write(KEYS.users, DEFAULT_USERS);
        return DEFAULT_USERS;
      }
      return fallback;
    }

    const parsed = JSON.parse(raw);

    // Ensure demo evaluator account is always present in users list
    if (key === KEYS.users && Array.isArray(parsed)) {
      const hasDemo = parsed.some((u) => u.email === 'admin@college.edu');
      if (!hasDemo) {
        const updated = [...parsed, DEFAULT_USERS[0]];
        write(KEYS.users, updated);
        return updated;
      }
    }

    // Ensure sample students are populated, and upgrade old SVG placeholders to real photos
    if (key === KEYS.students && Array.isArray(parsed)) {
      if (parsed.length === 0) {
        write(KEYS.students, DEFAULT_STUDENTS);
        return DEFAULT_STUDENTS;
      }
      const photoById = Object.fromEntries(DEFAULT_STUDENTS.map((d) => [d.id, d.image]));
      let changed = false;
      const upgraded = parsed.map((s) => {
        if (photoById[s.id] && (!s.image || s.image.startsWith('data:image/svg+xml'))) {
          changed = true;
          return { ...s, image: photoById[s.id] };
        }
        return s;
      });
      if (changed) {
        write(KEYS.students, upgraded);
        return upgraded;
      }
    }

    return parsed;
  } catch (err) {
    console.warn(`Error reading from localStorage [${key}]:`, err);
    return fallback;
  }
};

/**
 * Safely serializes and saves data to LocalStorage
 */
export const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`Error saving to localStorage [${key}]:`, err);
    return false;
  }
};

/**
 * Generates a unique alphanumeric ID for records
 */
export const uid = () => {
  return 'id_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
};

/**
 * Form validation regular expression rules
 */
export const rules = {
  // Standard email format verification
  email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
  // 10-digit Indian phone number starting with 6, 7, 8, or 9
  mobile: (val) => /^[6-9]\d{9}$/.test(val),
  // 6-digit Indian postal code (starts with 1-9)
  pincode: (val) => /^[1-9]\d{5}$/.test(val),
};

/**
 * Hashes a plaintext password using the browser's native Web Crypto API (SHA-256)
 */
export async function hashPassword(text) {
  try {
    const encoded = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    // Basic fallback for environments lacking crypto.subtle
    return btoa(unescape(encodeURIComponent(text)));
  }
}

/**
 * Session management helpers (checks localStorage first, then sessionStorage)
 */
export const getSession = () => {
  try {
    const raw = localStorage.getItem(KEYS.session) || sessionStorage.getItem(KEYS.session);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setSession = (user, rememberMe = true) => {
  try {
    const target = rememberMe ? localStorage : sessionStorage;
    target.setItem(KEYS.session, JSON.stringify(user));
  } catch (err) {
    console.error('Session write error:', err);
  }
};

export const clearSession = () => {
  try {
    localStorage.removeItem(KEYS.session);
    sessionStorage.removeItem(KEYS.session);
  } catch (err) {
    console.error('Session clear error:', err);
  }
};

/**
 * Compresses an uploaded image via HTML5 Canvas into a Base64 string.
 * This guarantees the image persists in LocalStorage without exceeding browser quota (~5MB).
 */
export const compressImage = (file, maxDimension = 300) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Corrupt or unsupported image format.'));
      img.onload = () => {
        // Compute scaled dimensions preserving aspect ratio
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        // Fill white background so transparent PNGs don't turn black in JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Export as optimized JPEG Base64
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
};

/**
 * Generates uppercase 2-letter initials from a name (e.g. "Aarav Sharma" -> "AS")
 */
export const initials = (name = '') => {
  return name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
};
