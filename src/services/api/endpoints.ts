function encodeSegment(id: string): string {
  return encodeURIComponent(id.trim());
}

export const API_ENDPOINTS = {
  HEALTH: '/health',
  AUTH: {
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    COMPLETE_PROFILE: '/auth/complete-profile',
    VERIFY_INVITATION: '/auth/verify-invitation',
    ADMIN_LOGIN: '/auth/admin-login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  CITIZEN: {
    DASHBOARD: '/citizen/dashboard',
    SEARCH: '/citizen/search',
    VILLAGE: '/village',
    MEMBERS: '/members',
    MEMBER_DETAIL: (id: string) => `/members/${encodeSegment(id)}`,
  },
  COMPLAINTS: {
    LIST: '/complaints',
    CREATE: '/complaints',
    DETAIL: (id: string) => `/complaints/${encodeSegment(id)}`,
    REPLIES: (id: string) => `/complaints/${encodeSegment(id)}/replies`,
    REOPEN: (id: string) => `/complaints/${encodeSegment(id)}/reopen`,
    CLOSE: (id: string) => `/complaints/${encodeSegment(id)}/close`,
  },
  NOTICES: {
    LIST: '/notices',
    DETAIL: (id: string) => `/notices/${encodeSegment(id)}`,
    TOGGLE_SAVE: (id: string) => `/notices/${encodeSegment(id)}/save`,
  },
  SCHEMES: {
    LIST: '/schemes',
    DETAIL: (id: string) => `/schemes/${encodeSegment(id)}`,
  },
  MEETINGS: {
    LIST: '/meetings',
    DETAIL: (id: string) => `/meetings/${encodeSegment(id)}`,
    SUGGESTIONS: (id: string) => `/meetings/${encodeSegment(id)}/suggestions`,
  },
  PROJECTS: {
    LIST: '/projects',
    DETAIL: (id: string) => `/projects/${encodeSegment(id)}`,
  },
  SERVICES: {
    LIST: '/services',
    DETAIL: (id: string) => `/services/${encodeSegment(id)}`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    READ: (id: string) => `/notifications/${encodeSegment(id)}/read`,
    READ_ALL: '/notifications/read-all',
  },
  PROFILE: {
    GET: '/profile',
    UPDATE: '/profile',
  },
} as const;
