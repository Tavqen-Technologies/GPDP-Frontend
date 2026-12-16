export const PERMISSIONS = {
  COMPLAINT_CREATE: 'complaint:create',
  COMPLAINT_VIEW_OWN: 'complaint:view-own',
  COMPLAINT_VIEW_ASSIGNED: 'complaint:view-assigned',
  COMPLAINT_ASSIGN: 'complaint:assign',
  COMPLAINT_REVIEW: 'complaint:review',
  COMPLAINT_RESOLVE: 'complaint:resolve',
  COMPLAINT_REOPEN: 'complaint:reopen',

  NOTICE_READ: 'notice:read',
  NOTICE_CREATE: 'notice:create',
  NOTICE_EDIT: 'notice:edit',
  NOTICE_PUBLISH: 'notice:publish',
  NOTICE_REVIEW: 'notice:review',

  MEETING_VIEW: 'meeting:view',
  MEETING_CREATE: 'meeting:create',
  MEETING_MANAGE: 'meeting:manage',
  MEETING_FEEDBACK: 'meeting:feedback',

  PROJECT_VIEW: 'project:view',
  PROJECT_CREATE: 'project:create',
  PROJECT_UPDATE: 'project:update',
  PROJECT_REVIEW: 'project:review',

  SCHEME_VIEW: 'scheme:view',
  SCHEME_MANAGE: 'scheme:manage',

  ATTENDANCE_VIEW: 'attendance:view',
  ATTENDANCE_MARK: 'attendance:mark',
  ATTENDANCE_VERIFY: 'attendance:verify',

  BUSINESS_REGISTER: 'business:register',
  BUSINESS_MANAGE: 'business:manage',
  BUSINESS_VERIFY: 'business:verify',

  REPORT_VIEW: 'report:view',
  REPORT_EXPORT: 'report:export',

  USER_MANAGE: 'user:manage',
  ROLE_MANAGE: 'role:manage',
  SETTINGS_MANAGE: 'settings:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
