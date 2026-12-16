import type {
  ComplaintCategory,
  ComplaintStatus,
  LocalServiceCategory,
  LocalizedText,
  NoticeCategory,
  NotificationCategory,
  ProjectStatus,
  SchemeCategory,
} from '@/types';

export const COMPLAINT_CATEGORY_LABELS: Record<ComplaintCategory, LocalizedText> = {
  WATER: { hi: 'पेयजल / हैंडपंप', en: 'Drinking Water / Handpump' },
  ROADS: { hi: 'सड़क / गड्ढे', en: 'Roads / Potholes' },
  DRAINAGE: { hi: 'नाली / जलभराव', en: 'Drainage / Waterlogging' },
  STREET_LIGHT: { hi: 'स्ट्रीट लाइट', en: 'Street Light' },
  SANITATION: { hi: 'सफाई / कचरा', en: 'Sanitation / Waste' },
  ELECTRICITY: { hi: 'बिजली', en: 'Electricity' },
  RATION: { hi: 'राशन', en: 'Ration / PDS' },
  CONSTRUCTION_OTHER: { hi: 'निर्माण / अन्य', en: 'Construction / Other' },
};

export const COMPLAINT_STATUS_LABELS: Record<
  ComplaintStatus,
  { label: LocalizedText; semantic: 'success' | 'warning' | 'error' | 'info' | 'neutral' }
> = {
  SUBMITTED: { label: { hi: 'दर्ज की गई', en: 'Submitted' }, semantic: 'info' },
  PENDING: { label: { hi: 'समीक्षाधीन', en: 'Under Review' }, semantic: 'warning' },
  ASSIGNED: { label: { hi: 'आवंटित', en: 'Assigned' }, semantic: 'info' },
  IN_PROGRESS: { label: { hi: 'कार्य प्रगति पर', en: 'In Progress' }, semantic: 'warning' },
  RESOLVED: { label: { hi: 'निराकृत', en: 'Resolved' }, semantic: 'success' },
  CLOSED: { label: { hi: 'बंद', en: 'Closed' }, semantic: 'neutral' },
  REOPENED: { label: { hi: 'पुनः खोली गई', en: 'Reopened' }, semantic: 'error' },
  REJECTED: { label: { hi: 'अस्वीकृत', en: 'Rejected' }, semantic: 'error' },
};

export const NOTICE_CATEGORY_LABELS: Record<NoticeCategory, LocalizedText> = {
  GENERAL: { hi: 'सामान्य', en: 'General' },
  AGRICULTURE: { hi: 'कृषि', en: 'Agriculture' },
  EDUCATION: { hi: 'शिक्षा', en: 'Education' },
  WATER_SUPPLY: { hi: 'पेयजल आपूर्ति', en: 'Water Supply' },
  ANNOUNCEMENT: { hi: 'सार्वजनिक घोषणा', en: 'Public Announcement' },
  GRAM_SABHA: { hi: 'ग्राम सभा', en: 'Gram Sabha' },
  SCHEME: { hi: 'सरकारी योजनाएं', en: 'Government Schemes' },
};

export const SCHEME_CATEGORY_LABELS: Record<SchemeCategory, LocalizedText> = {
  FARMER: { hi: 'किसान', en: 'Farmer' },
  STUDENT: { hi: 'छात्र', en: 'Student' },
  WOMEN: { hi: 'महिला', en: 'Women' },
  SENIOR_CITIZEN: { hi: 'वरिष्ठ नागरिक', en: 'Senior Citizen' },
  HOUSING: { hi: 'आवास', en: 'Housing' },
  PENSION: { hi: 'पेंशन', en: 'Pension' },
  EMPLOYMENT: { hi: 'रोजगार', en: 'Employment' },
};

export const PROJECT_STATUS_LABELS: Record<
  ProjectStatus,
  { label: LocalizedText; semantic: 'success' | 'warning' | 'error' | 'info' | 'neutral' }
> = {
  PLANNED: { label: { hi: 'प्रस्तावित', en: 'Planned' }, semantic: 'neutral' },
  APPROVED: { label: { hi: 'स्वीकृत', en: 'Approved' }, semantic: 'info' },
  ONGOING: { label: { hi: 'प्रगति पर', en: 'Ongoing' }, semantic: 'warning' },
  COMPLETED: { label: { hi: 'पूर्ण', en: 'Completed' }, semantic: 'success' },
  DELAYED: { label: { hi: 'विलंबित', en: 'Delayed' }, semantic: 'error' },
};

export const LOCAL_SERVICE_CATEGORY_LABELS: Record<LocalServiceCategory, LocalizedText> = {
  ELECTRICIAN: { hi: 'इलेक्ट्रीशियन', en: 'Electrician' },
  PLUMBER: { hi: 'प्लंबर', en: 'Plumber' },
  MECHANIC: { hi: 'मैकेनिक', en: 'Mechanic' },
  CARPENTER: { hi: 'बढ़ई', en: 'Carpenter' },
  PAINTER: { hi: 'पेंटर', en: 'Painter' },
  MASON: { hi: 'राजमिस्त्री', en: 'Mason' },
  GROCERY: { hi: 'किराना दुकान', en: 'Grocery Shop' },
  MEDICAL: { hi: 'मेडिकल स्टोर', en: 'Medical Store' },
  AGRI_SERVICES: { hi: 'कृषि सेवाएं', en: 'Agriculture Services' },
  TRACTOR: { hi: 'ट्रैक्टर सेवा', en: 'Tractor Services' },
  REPAIR: { hi: 'मरम्मत सेवा', en: 'Repair Services' },
  OTHER: { hi: 'अन्य स्थानीय सेवा', en: 'Other Local Services' },
};

export const NOTIFICATION_CATEGORY_LABELS: Record<NotificationCategory, LocalizedText> = {
  IMPORTANT: { hi: 'महत्वपूर्ण सूचना', en: 'Important Announcement' },
  NOTICE: { hi: 'डिजिटल सूचना', en: 'Digital Notice' },
  SCHEME: { hi: 'सरकारी योजना', en: 'Government Scheme' },
  COMPLAINT: { hi: 'शिकायत अपडेट', en: 'Complaint Update' },
  MEETING: { hi: 'ग्राम सभा बैठक', en: 'Gram Sabha Meeting' },
  PROJECT: { hi: 'विकास कार्य', en: 'Development Project' },
  GENERAL: { hi: 'सामान्य अपडेट', en: 'General Update' },
};
