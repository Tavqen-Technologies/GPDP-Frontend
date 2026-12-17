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
  SARPANCH: {
    DASHBOARD: '/sarpanch/dashboard',
    WARDS: '/sarpanch/wards',
    WARD_DETAIL: (id: string) => `/sarpanch/wards/${encodeSegment(id)}`,
    WARD_UPDATE_REQUEST: (id: string) => `/sarpanch/wards/${encodeSegment(id)}/update-request`,
    APPROVALS: '/sarpanch/approvals',
    APPROVAL_DETAIL: (id: string) => `/sarpanch/approvals/${encodeSegment(id)}`,
    APPROVAL_DECISION: (id: string) => `/sarpanch/approvals/${encodeSegment(id)}/decision`,
    COMPLAINTS: '/sarpanch/complaints',
    COMPLAINT_DETAIL: (id: string) => `/sarpanch/complaints/${encodeSegment(id)}`,
    COMPLAINT_FOLLOWUP: (id: string) => `/sarpanch/complaints/${encodeSegment(id)}/followup`,
    PROJECTS: '/sarpanch/projects',
    PROJECT_DETAIL: (id: string) => `/sarpanch/projects/${encodeSegment(id)}`,
    PROJECT_REMARK: (id: string) => `/sarpanch/projects/${encodeSegment(id)}/remark`,
    BUDGET: '/sarpanch/budget',
    BUDGET_RECONCILIATION: '/sarpanch/budget/reconciliation',
    GRAM_SABHA: '/sarpanch/gram-sabha',
    GRAM_SABHA_DETAIL: (id: string) => `/sarpanch/gram-sabha/${encodeSegment(id)}`,
    GRAM_SABHA_AGENDA: (id: string) => `/sarpanch/gram-sabha/${encodeSegment(id)}/agenda`,
    GRAM_SABHA_MINUTES: (id: string) => `/sarpanch/gram-sabha/${encodeSegment(id)}/minutes`,
    NOTICES: '/sarpanch/notices',
    NOTICE_DETAIL: (id: string) => `/sarpanch/notices/${encodeSegment(id)}`,
    NOTICE_REVIEW: (id: string) => `/sarpanch/notices/${encodeSegment(id)}/review`,
    REPORTS: '/sarpanch/reports',
    NOTIFICATIONS: '/sarpanch/notifications',
    NOTIFICATION_READ: (id: string) => `/sarpanch/notifications/${encodeSegment(id)}/read`,
    NOTIFICATIONS_READ_ALL: '/sarpanch/notifications/read-all',
    PROFILE: '/sarpanch/profile',
    SETTINGS: '/sarpanch/settings',
  },
  PORTALS: {
    DASHBOARD: (roleSlug: string) => `/portals/${encodeSegment(roleSlug)}/dashboard`,
    MODULE: (roleSlug: string, moduleSlug: string) =>
      `/portals/${encodeSegment(roleSlug)}/modules/${encodeSegment(moduleSlug)}`,
    RECORD_DETAIL: (roleSlug: string, moduleSlug: string, id: string) =>
      `/portals/${encodeSegment(roleSlug)}/modules/${encodeSegment(moduleSlug)}/${encodeSegment(id)}`,
    ACTION: (roleSlug: string, moduleSlug: string) =>
      `/portals/${encodeSegment(roleSlug)}/modules/${encodeSegment(moduleSlug)}/action`,
    NOTIFICATIONS: (roleSlug: string) => `/portals/${encodeSegment(roleSlug)}/notifications`,
    NOTIFICATION_READ: (roleSlug: string, id: string) =>
      `/portals/${encodeSegment(roleSlug)}/notifications/${encodeSegment(id)}/read`,
    NOTIFICATIONS_READ_ALL: (roleSlug: string) =>
      `/portals/${encodeSegment(roleSlug)}/notifications/read-all`,
    PROFILE: (roleSlug: string) => `/portals/${encodeSegment(roleSlug)}/profile`,
    SETTINGS: (roleSlug: string) => `/portals/${encodeSegment(roleSlug)}/settings`,
  },
} as const;
