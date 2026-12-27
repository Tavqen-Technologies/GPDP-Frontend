export const PERMISSIONS = {
  // Citizen & Village Operational Permissions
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
  LABOUR_VIEW: 'labour:view',
  LABOUR_MANAGE: 'labour:manage',
  LABOUR_DOCUMENT_UPLOAD: 'labour-doc:upload',
  LABOUR_DOCUMENT_VERIFY: 'labour-doc:verify',
  WORK_REPORT_CREATE: 'work-report:create',
  WORK_REPORT_VIEW: 'work-report:view',

  BUSINESS_REGISTER: 'business:register',
  BUSINESS_MANAGE: 'business:manage',
  BUSINESS_VERIFY: 'business:verify',
  BUSINESS_REJECT: 'business:reject',

  REPORT_VIEW: 'report:view',
  REPORT_EXPORT: 'report:export',

  PROFILE_MANAGE_OWN: 'profile:manage-own',
  APPROVAL_DECIDE: 'approval:decide',

  // Hierarchical User & Governance Permissions
  USER_MANAGE: 'user:manage',
  USERS_VIEW: 'users.view',
  USERS_CREATE_SARPANCH: 'users.create.sarpanch',
  USERS_CREATE_UP_SARPANCH: 'users.create.up_sarpanch',
  USERS_CREATE_SACHIV: 'users.create.sachiv',
  USERS_CREATE_SAHAYAK_SACHIV: 'users.create.sahayak_sachiv',
  USERS_CREATE_PANCH: 'users.create.panch',
  USERS_CREATE_KOTWAR: 'users.create.kotwar',
  USERS_CREATE_GRS: 'users.create.grs',
  USERS_CREATE_MATE: 'users.create.mate',
  USERS_ACTIVATE: 'users.activate',
  USERS_DEACTIVATE: 'users.deactivate',
  USERS_UPDATE: 'users.update',
  USERS_RESET_PASSWORD: 'users.reset_password',
  USERS_RESEND_INVITE: 'users.resend_invite',
  USERS_VIEW_LOGS: 'users.view_logs',

  // Platform & Multi-Tenant Permissions
  PANCHAYAT_VIEW: 'panchayat.view',
  PANCHAYAT_ONBOARD: 'panchayat.onboard',
  ROLE_MANAGE: 'role:manage',
  SETTINGS_MANAGE: 'settings:manage',
  AUDIT_VIEW: 'audit.view',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
