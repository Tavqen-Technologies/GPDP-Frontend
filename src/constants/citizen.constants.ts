import type {
  CitizenFeedbackKind,
  ComplaintCategory,
  ComplaintStatus,
  FinancialEntryType,
  LocalServiceCategory,
  LocalizedText,
  NoticeCategory,
  NotificationCategory,
  ProjectStatus,
  PublicDocumentCategory,
  PublicFacilityCategory,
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
  UNDER_REVIEW: { label: { hi: 'समीक्षाधीन', en: 'Under Review' }, semantic: 'warning' },
  PENDING: { label: { hi: 'समीक्षाधीन', en: 'Under Review' }, semantic: 'warning' },
  ASSIGNED: { label: { hi: 'आवंटित', en: 'Assigned' }, semantic: 'info' },
  IN_PROGRESS: { label: { hi: 'कार्य प्रगति पर', en: 'In Progress' }, semantic: 'warning' },
  RESOLVED: { label: { hi: 'निराकृत', en: 'Resolved' }, semantic: 'success' },
  CLOSED: { label: { hi: 'बंद', en: 'Closed' }, semantic: 'neutral' },
  REOPENED: { label: { hi: 'पुनः खोली गई', en: 'Reopened' }, semantic: 'error' },
  REJECTED: { label: { hi: 'अस्वीकृत', en: 'Rejected' }, semantic: 'error' },
};

export function getComplaintStatusMeta(status: string): {
  label: LocalizedText;
  semantic: 'success' | 'warning' | 'error' | 'info' | 'neutral';
} {
  if (status in COMPLAINT_STATUS_LABELS) {
    return COMPLAINT_STATUS_LABELS[status as ComplaintStatus];
  }
  return {
    label: { hi: status, en: status },
    semantic: 'neutral',
  };
}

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
  AGRICULTURE: { hi: 'कृषि / किसान', en: 'Agriculture' },
  EDUCATION: { hi: 'शिक्षा', en: 'Education' },
  EMPLOYMENT: { hi: 'रोजगार', en: 'Employment' },
  HOUSING: { hi: 'आवास', en: 'Housing' },
  HEALTHCARE: { hi: 'स्वास्थ्य सेवा', en: 'Healthcare' },
  WOMEN_AND_CHILD: { hi: 'महिला एवं बाल विकास', en: 'Women & Child Development' },
  PENSION: { hi: 'पेंशन', en: 'Pension' },
  RURAL_DEVELOPMENT: { hi: 'ग्रामीण विकास', en: 'Rural Development' },
  DIGITAL_SERVICES: { hi: 'डिजिटल सेवाएं', en: 'Digital Services' },
  MGNREGA: { hi: 'मनरेगा (MGNREGA)', en: 'MGNREGA' },
  FARMER: { hi: 'कृषि / किसान', en: 'Agriculture' },
  STUDENT: { hi: 'छात्र / शिक्षा', en: 'Education' },
  WOMEN: { hi: 'महिला कल्याण', en: 'Women & Child Development' },
  SENIOR_CITIZEN: { hi: 'वरिष्ठ नागरिक', en: 'Senior Citizen' },
};

export const PRIMARY_SCHEME_CATEGORIES: readonly SchemeCategory[] = [
  'AGRICULTURE',
  'EDUCATION',
  'EMPLOYMENT',
  'HOUSING',
  'HEALTHCARE',
  'WOMEN_AND_CHILD',
  'PENSION',
  'RURAL_DEVELOPMENT',
  'DIGITAL_SERVICES',
  'MGNREGA',
];

export const PROJECT_STATUS_LABELS: Record<
  ProjectStatus,
  { label: LocalizedText; semantic: 'success' | 'warning' | 'error' | 'info' | 'neutral' }
> = {
  PLANNED: { label: { hi: 'प्रस्तावित', en: 'Planned' }, semantic: 'neutral' },
  APPROVED: { label: { hi: 'स्वीकृत', en: 'Approved' }, semantic: 'info' },
  IN_PROGRESS: { label: { hi: 'कार्य प्रगति पर', en: 'In Progress' }, semantic: 'warning' },
  ON_HOLD: { label: { hi: 'स्थगित (रोक पर)', en: 'On Hold' }, semantic: 'error' },
  COMPLETED: { label: { hi: 'पूर्ण', en: 'Completed' }, semantic: 'success' },
  ARCHIVED: { label: { hi: 'अभिलेखित', en: 'Archived' }, semantic: 'neutral' },
  ONGOING: { label: { hi: 'कार्य प्रगति पर', en: 'In Progress' }, semantic: 'warning' },
  DELAYED: { label: { hi: 'स्थगित / विलंबित', en: 'On Hold' }, semantic: 'error' },
};

export const PRIMARY_PROJECT_STATUSES: readonly ProjectStatus[] = [
  'PLANNED',
  'APPROVED',
  'IN_PROGRESS',
  'ON_HOLD',
  'COMPLETED',
  'ARCHIVED',
];

export const FINANCIAL_ENTRY_TYPE_LABELS: Record<FinancialEntryType, LocalizedText> = {
  RECEIPT: { hi: 'प्राप्ति', en: 'Fund Receipt' },
  ALLOCATION: { hi: 'आवंटन', en: 'Allocation' },
  EXPENDITURE: { hi: 'व्यय', en: 'Expenditure' },
  REVERSAL: { hi: 'समायोजन / रिवर्सल', en: 'Reversal Entry' },
};

export const FEEDBACK_KIND_LABELS: Record<CitizenFeedbackKind, LocalizedText> = {
  FEEDBACK: { hi: 'फीडबैक / प्रतिक्रिया', en: 'Feedback' },
  SUGGESTION: { hi: 'सुझाव', en: 'Suggestion' },
  CONTACT: { hi: 'संपर्क संदेश', en: 'Contact Message' },
};

export const DOCUMENT_CATEGORY_LABELS: Record<PublicDocumentCategory, LocalizedText> = {
  APPLICATION_FORM: { hi: 'आवेदन प्रपत्र', en: 'Application Forms' },
  GOVERNMENT_ORDER: { hi: 'शासकीय आदेश', en: 'Government Orders' },
  PANCHAYAT_REPORT: { hi: 'पंचायत प्रतिवेदन', en: 'Panchayat Reports' },
  CIRCULAR: { hi: 'परिपत्र (सर्कुलर)', en: 'Circulars' },
  PUBLIC_DOCUMENT: { hi: 'सार्वजनिक अभिलेख', en: 'Public Documents' },
  OTHER: { hi: 'अन्य दस्तावेज़', en: 'Other Documents' },
};

export const FACILITY_CATEGORY_LABELS: Record<PublicFacilityCategory, LocalizedText> = {
  PANCHAYAT_OFFICE: { hi: 'ग्राम पंचायत कार्यालय', en: 'Panchayat Office' },
  GOVERNMENT_SCHOOL: { hi: 'शासकीय विद्यालय', en: 'Government School' },
  HEALTHCARE_CENTER: { hi: 'स्वास्थ्य केंद्र', en: 'Healthcare Center' },
  ANGANWADI: { hi: 'आंगनवाड़ी केंद्र', en: 'Anganwadi' },
  POLICE_STATION: { hi: 'पुलिस थाना / चौकी', en: 'Police Station' },
  DRINKING_WATER: { hi: 'पेयजल आपूर्ति', en: 'Drinking Water' },
  ELECTRICITY: { hi: 'विद्युत वितरण केंद्र', en: 'Electricity' },
  AGRICULTURE_CENTER: { hi: 'कृषि सेवा केंद्र', en: 'Agriculture Center' },
  EMERGENCY_CONTACTS: { hi: 'आपातकालीन संपर्क', en: 'Emergency Contacts' },
  PUBLIC_INTERNET: { hi: 'जन सेवा / इंटरनेट केंद्र', en: 'Public Internet' },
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
