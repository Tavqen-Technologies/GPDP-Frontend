import { authHandlers } from './auth.handlers';
import { citizenHandlers } from './citizen.handlers';
import { complaintHandlers } from './complaint.handlers';
import { feedbackHandlers } from './feedback.handlers';
import { gramSabhaHandlers } from './gram-sabha.handlers';
import { healthHandlers } from './health.handlers';
import { memberHandlers } from './member.handlers';
import { noticeHandlers } from './notice.handlers';
import { notificationHandlers } from './notification.handlers';
import { profileHandlers } from './profile.handlers';
import { portalsHandlers } from './portals.handlers';
import { projectHandlers } from './project.handlers';
import { publicHandlers } from './public.handlers';
import { sarpanchHandlers } from './sarpanch.handlers';
import { schemeHandlers } from './scheme.handlers';
import { serviceHandlers } from './service.handlers';
import { transparencyHandlers } from './transparency.handlers';
import { usersHandlers } from './users.handlers';
import { workforceHandlers } from './workforce.handlers';

export const handlers = [
  ...healthHandlers,
  ...authHandlers,
  ...publicHandlers,
  ...citizenHandlers,
  ...complaintHandlers,
  ...feedbackHandlers,
  ...noticeHandlers,
  ...schemeHandlers,
  ...gramSabhaHandlers,
  ...memberHandlers,
  ...projectHandlers,
  ...transparencyHandlers,
  ...serviceHandlers,
  ...notificationHandlers,
  ...profileHandlers,
  ...sarpanchHandlers,
  ...portalsHandlers,
  ...usersHandlers,
  ...workforceHandlers,
];
