import { authHandlers } from './auth.handlers';
import { citizenHandlers } from './citizen.handlers';
import { complaintHandlers } from './complaint.handlers';
import { gramSabhaHandlers } from './gram-sabha.handlers';
import { healthHandlers } from './health.handlers';
import { memberHandlers } from './member.handlers';
import { noticeHandlers } from './notice.handlers';
import { notificationHandlers } from './notification.handlers';
import { profileHandlers } from './profile.handlers';
import { portalsHandlers } from './portals.handlers';
import { projectHandlers } from './project.handlers';
import { sarpanchHandlers } from './sarpanch.handlers';
import { schemeHandlers } from './scheme.handlers';
import { serviceHandlers } from './service.handlers';

export const handlers = [
  ...healthHandlers,
  ...authHandlers,
  ...citizenHandlers,
  ...complaintHandlers,
  ...noticeHandlers,
  ...schemeHandlers,
  ...gramSabhaHandlers,
  ...memberHandlers,
  ...projectHandlers,
  ...serviceHandlers,
  ...notificationHandlers,
  ...profileHandlers,
  ...sarpanchHandlers,
  ...portalsHandlers,
];
