import { DEFAULT_VILLAGE } from '@/config/app.config';
import { ROLE_PERMISSIONS } from '@/config/permissions.config';
import { MOCK_ROLE_ACCOUNTS, getMockDb } from '@/mocks/data/mock-db';
import {
  loadOperationalState,
  OPERATIONAL_KEYS,
  saveOperationalState,
} from '@/mocks/persistence/operational-persistence';
import { getSarpanchMockDb } from '@/features/sarpanch/data/sarpanch-mock-db';
import { PERMISSIONS, USER_ROLES, type Permission, type UserRole } from '@/types';
import { PORTAL_ROLE_METADATA } from '../role-metadata';
import type {
  AdminAuditLogEntry,
  AdminModuleToggleItem,
  AdminRolePermissionRow,
  AdminVillageConfigState,
  AttendanceSheetEntry,
  KotwarRouteStopItem,
  PortalActivityEntry,
  PortalModuleRecord,
  PortalNotificationItem,
  PortalProfileState,
  PortalRoleSlug,
  PortalSettingsState,
} from '../types';

export interface CrossRolePortalDatabase {
  recordsByRole: Record<PortalRoleSlug, PortalModuleRecord[]>;
  attendanceEntries: AttendanceSheetEntry[];
  kotwarRouteStops: KotwarRouteStopItem[];
  adminPermissions: AdminRolePermissionRow[];
  adminModules: AdminModuleToggleItem[];
  villageConfig: AdminVillageConfigState;
  auditLogs: AdminAuditLogEntry[];
  notifications: PortalNotificationItem[];
  activities: PortalActivityEntry[];
  profiles: Record<PortalRoleSlug, PortalProfileState>;
  settings: Record<PortalRoleSlug, PortalSettingsState>;
}

const DEFAULT_META_TIMELINE = {
  hi: 'प्रारंभिक डिजिटल प्रविष्टि',
  en: 'Initial digital entry',
};

function makeRecord(
  params: Omit<PortalModuleRecord, 'timeline'> & {
    timeline?: PortalModuleRecord['timeline'];
  },
): PortalModuleRecord {
  return {
    ...params,
    timeline: params.timeline ?? [
      {
        id: `tl-${params.id}-1`,
        actor: params.assigneeOrOwner,
        roleLabel: { hi: 'पंचायत अभिलेख', en: 'Panchayat Desk' },
        note: DEFAULT_META_TIMELINE,
        timestamp: params.updatedAt,
      },
    ],
  };
}

function createInitialRecords(): Record<PortalRoleSlug, PortalModuleRecord[]> {
  return {
    sachiv: [
      makeRecord({
        id: 'sc-not-01',
        code: 'NTC-2026-041',
        roleSlug: 'sachiv',
        moduleSlug: 'notices',
        title: { hi: 'ग्रीष्मकालीन पेयजल टैंकर समय-सारणी', en: 'Summer Water Tanker Schedule' },
        subtitle: { hi: 'सार्वजनिक वितरण एवं हैंडपंप मरम्मत आदेश', en: 'Public water distribution & handpump repair order' },
        statusKey: 'PUBLISHED',
        statusLabel: { hi: 'प्रकाशित', en: 'Published' },
        statusTone: 'completed',
        wardNumber: 'ALL',
        category: { hi: 'पेयजल', en: 'Water Supply' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-12T10:15:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'समस्त 15 वार्डों में सुबह 7 से 11 बजे तक टैंकर आपूर्ति जारी।', en: 'Daily tanker schedule active across all 15 wards from 7 AM to 11 AM.' },
        details: { category: 'WATER_SUPPLY', audience: 'All 15 Wards', publishedRef: 'not-203' },
      }),
      makeRecord({
        id: 'sc-not-02',
        code: 'NTC-2026-042',
        roleSlug: 'sachiv',
        moduleSlug: 'notices',
        title: { hi: 'खरीफ बीज वितरण पंजीयन सूचना (ड्राफ्ट)', en: 'Kharif Seed Registration Notice (Draft)' },
        subtitle: { hi: 'सहायक सचिव से प्राप्त ड्राफ्ट प्रकाशन हेतु', en: 'Draft submitted by Sahayak Sachiv for publishing' },
        statusKey: 'PENDING_PUBLISH',
        statusLabel: { hi: 'प्रकाशन लंबित', en: 'Pending Publish' },
        statusTone: 'pending',
        wardNumber: 'ALL',
        category: { hi: 'कृषि', en: 'Agriculture' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-14T11:30:00.000Z',
        priority: 'MEDIUM',
        summary: { hi: 'किसान भाइयों से सोयाबीन व धान बीज टोकन पंजीयन हेतु सूचना।', en: 'Notice inviting farmers for Kharif seed distribution token registration.' },
        details: { category: 'AGRICULTURE', audience: 'Farmers / Ward 01-15' },
      }),
      makeRecord({
        id: 'sc-gs-01',
        code: 'GS-2026-014',
        roleSlug: 'sachiv',
        moduleSlug: 'gram-sabha',
        title: { hi: 'विशेष ग्राम सभा बैठक — 20 अप्रैल 2026', en: 'Special Gram Sabha Meeting — 20 April 2026' },
        subtitle: { hi: 'पेंशन सत्यापन, नाली सफाई एवं वार्षिक बजट कार्यसूची', en: 'Pension verification, drainage cleanup & annual budget agenda' },
        statusKey: 'UPCOMING',
        statusLabel: { hi: 'आगामी बैठक', en: 'Upcoming' },
        statusTone: 'info',
        wardNumber: 'ALL',
        category: { hi: 'विशेष बैठक', en: 'Special Meeting' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-13T09:00:00.000Z',
        dueDate: '2026-04-20',
        summary: { hi: 'पंचायत भवन प्रांगण में प्रातः 11 बजे सभी नागरिकों की उपस्थिति अपेक्षित।', en: 'Meeting scheduled at 11:00 AM at Panchayat Bhavan courtyard.' },
        details: { meetingId: 'mtg-401', venue: 'Panchayat Bhavan', date: '2026-04-20', quorumTarget: '240' },
      }),
      makeRecord({
        id: 'sc-gs-02',
        code: 'GS-2026-011',
        roleSlug: 'sachiv',
        moduleSlug: 'gram-sabha',
        title: { hi: 'जनवरी ग्राम सभा कार्यवृत्त अभिलेख', en: 'January Gram Sabha Minutes Record' },
        subtitle: { hi: 'सड़क लाइट व विद्यालय बाउंड्री वॉल प्रस्ताव पारित', en: 'Resolutions passed for street lights & school boundary wall' },
        statusKey: 'MINUTES_READY',
        statusLabel: { hi: 'कार्यवृत्त तैयार', en: 'Minutes Ready' },
        statusTone: 'approved',
        wardNumber: 'ALL',
        category: { hi: 'कार्यवृत्त', en: 'Minutes' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-02T14:20:00.000Z',
        summary: { hi: 'नागरिक सुझावों सहित 4 मुख्य प्रस्ताव सर्वसम्मति से स्वीकृत।', en: 'Four key civic resolutions approved unanimously including citizen suggestions.' },
        details: { attendees: '312', proposalsApproved: '4', documentRef: '/documents/sample-gram-sabha-minutes.pdf' },
      }),
      makeRecord({
        id: 'sc-cit-01',
        code: 'CIT-04-0891',
        roleSlug: 'sachiv',
        moduleSlug: 'citizens',
        title: { hi: 'रमेश कुमार उइके — राशन पात्रता अद्यतन', en: 'Ramesh Kumar Uike — Ration Eligibility Update' },
        subtitle: { hi: 'वार्ड 04 परिवार सदस्य सत्यापन अनुरोध', en: 'Ward 04 household member verification request' },
        statusKey: 'VERIFICATION_DUE',
        statusLabel: { hi: 'सत्यापन लंबित', en: 'Pending Verify' },
        statusTone: 'pending',
        wardNumber: '04',
        category: { hi: 'नागरिक अभिलेख', en: 'Citizen Record' },
        assigneeOrOwner: 'रमेश कुमार उइके',
        updatedAt: '2026-04-14T08:40:00.000Z',
        summary: { hi: 'सहायक सचिव द्वारा प्रविष्ट डेटा की अंतिम जांच हेतु लंबित।', en: 'Data entered by Sahayak Sachiv awaiting final document confirmation.' },
        details: { householdId: 'HH-04-219', familySize: '5', docStatus: 'Uploaded' },
      }),
      makeRecord({
        id: 'sc-cit-02',
        code: 'CIT-07-0452',
        roleSlug: 'sachiv',
        moduleSlug: 'citizens',
        title: { hi: 'शांति बाई पटेल — वृद्धावस्था पेंशन केवाईसी', en: 'Shanti Bai Patel — Old Age Pension KYC' },
        subtitle: { hi: 'वार्ड 07 जीवन प्रमाण एवं बैंक खाता मिलान', en: 'Ward 07 life certificate & bank account verification' },
        statusKey: 'VERIFIED',
        statusLabel: { hi: 'सत्यापित', en: 'Verified' },
        statusTone: 'completed',
        wardNumber: '07',
        category: { hi: 'पेंशन अभिलेख', en: 'Pension Record' },
        assigneeOrOwner: 'शांति बाई पटेल',
        updatedAt: '2026-04-11T12:00:00.000Z',
        summary: { hi: 'समग्र पोर्टल एवं पंचायत रजिस्टर में पूर्ण सत्यापित।', en: 'Verified in Samagra directory and Panchayat register.' },
        details: { householdId: 'HH-07-108', pensionType: 'Indira Gandhi Old Age', status: 'Active' },
      }),
      makeRecord({
        id: 'sc-prj-01',
        code: 'PRJ-2026-07',
        roleSlug: 'sachiv',
        moduleSlug: 'projects',
        title: { hi: 'वार्ड 07 सीसी रोड व साइड ड्रेन निर्माण', en: 'Ward 07 CC Road & Side Drain Work' },
        subtitle: { hi: 'चरण 2 कंक्रीट बिछाई कार्य (68% पूर्ण)', en: 'Phase 2 concrete laying (68% complete)' },
        statusKey: 'ONGOING',
        statusLabel: { hi: 'प्रगति पर', en: 'Ongoing' },
        statusTone: 'inProgress',
        wardNumber: '07',
        category: { hi: 'सड़क व नाली', en: 'Road & Drain' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-13T16:10:00.000Z',
        summary: { hi: 'उप-सरपंच द्वारा स्थल निरीक्षण और गुणवत्ता जांच दर्ज।', en: 'Site inspection and quality observation logged by Up-Sarpanch.' },
        details: { projectId: 'prj-501', budget: '₹6.50 लाख', progress: '68%' },
      }),
      makeRecord({
        id: 'sc-sch-01',
        code: 'SCH-PM-AWAS',
        roleSlug: 'sachiv',
        moduleSlug: 'schemes',
        title: { hi: 'प्रधानमंत्री आवास योजना (ग्रामीण) — 2026 सूची', en: 'PM Awas Yojana (Gramin) — 2026 Priority List' },
        subtitle: { hi: 'नवीन पात्रता शिविर आवेदन खिड़की सक्रिय', en: 'New eligibility camp window active' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'सक्रिय', en: 'Active' },
        statusTone: 'completed',
        wardNumber: 'ALL',
        category: { hi: 'आवास योजना', en: 'Housing' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-10T10:00:00.000Z',
        summary: { hi: 'नागरिक पोर्टल पर पात्रता विवरण व आवश्यक दस्तावेज सूची प्रकाशित।', en: 'Eligibility criteria and checklist published on Citizen portal.' },
        details: { department: 'Panchayat & Rural Dev', benefit: '₹1,20,000', window: 'Until 30 May 2026' },
      }),
      makeRecord({
        id: 'sc-srv-605',
        code: 'BIZ-REQ-605',
        roleSlug: 'sachiv',
        moduleSlug: 'services',
        title: { hi: 'किसान ट्रैक्टर एवं थ्रेशर सेवा — सत्यापन अनुरोध', en: 'Kisan Tractor & Thresher Service — Verification' },
        subtitle: { hi: 'हेमंत चौधरी • वार्ड 07 (नागरिक निर्देशिका हेतु लंबित)', en: 'Hemant Choudhary • Ward 07 (Pending Citizen directory approval)' },
        statusKey: 'PENDING_VERIFICATION',
        statusLabel: { hi: 'सत्यापन लंबित', en: 'Pending Verification' },
        statusTone: 'pending',
        wardNumber: '07',
        category: { hi: 'ट्रैक्टर सेवा', en: 'Tractor Services' },
        assigneeOrOwner: 'हेमंत चौधरी',
        updatedAt: '2026-04-14T09:15:00.000Z',
        summary: { hi: 'व्यवसाय स्वामी ने सार्वजनिक संपर्क व कार्य समय प्रेषित किए हैं।', en: 'Business owner submitted contact & service hours for local directory listing.' },
        details: { serviceId: 'srv-605', hours: '06:00 AM - 06:00 PM', mobileMasked: '******0205' },
      }),
      makeRecord({
        id: 'sc-rep-01',
        code: 'REP-2026-APR',
        roleSlug: 'sachiv',
        moduleSlug: 'reports',
        title: { hi: 'अप्रैल मासिक प्रशासनिक एवं शिकायत रिपोर्ट', en: 'April Monthly Administrative & Grievance Report' },
        subtitle: { hi: 'नागरिक शिकायत SLA, सूचना वितरण व योजना प्रगति संकलन', en: 'Grievance SLA, notice delivery & scheme progress summary' },
        statusKey: 'READY',
        statusLabel: { hi: 'निर्यात हेतु तैयार', en: 'Ready to Export' },
        statusTone: 'info',
        wardNumber: 'ALL',
        category: { hi: 'मासिक रिपोर्ट', en: 'Monthly Report' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-15T08:00:00.000Z',
        summary: { hi: 'कुल 92% शिकायतें निर्धारित 7 कार्यदिवस सीमा के भीतर प्रगति या निराकरण में।', en: '92% complaints addressed or in active action within 7-day SLA.' },
        details: { resolutionRate: '92%', publishedNotices: '8', pendingBusinesses: '1' },
      }),
    ],

    'up-sarpanch': [
      makeRecord({
        id: 'us-tsk-01',
        code: 'TSK-2026-101',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'tasks',
        title: { hi: 'वार्ड 05 व 06 हैंडपंप जल परीक्षण समन्वय', en: 'Ward 05 & 06 Handpump Water Inspection' },
        subtitle: { hi: 'सरपंच द्वारा सौंपा गया प्राथमिकता कार्य', en: 'Priority task delegated by Sarpanch' },
        statusKey: 'DELEGATED',
        statusLabel: { hi: 'सौंपा गया', en: 'Assigned' },
        statusTone: 'pending',
        wardNumber: '05',
        category: { hi: 'पेयजल निरीक्षण', en: 'Water Inspection' },
        assigneeOrOwner: 'महेश वर्मा',
        updatedAt: '2026-04-14T10:30:00.000Z',
        dueDate: '2026-04-18',
        priority: 'HIGH',
        summary: { hi: 'गर्मी को देखते हुए दोनों वार्डों के 4 मुख्य हैंडपंप का स्थल निरीक्षण करें।', en: 'Inspect 4 primary handpumps across wards 05 & 06 ahead of peak summer.' },
        details: { delegatedBy: 'कमला देवी उइके (सरपंच)', wardScope: '05, 06' },
      }),
      makeRecord({
        id: 'us-vis-01',
        code: 'VIS-2026-021',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'visits',
        title: { hi: 'वार्ड 07 सीसी रोड गुणवत्ता स्थल भ्रमण', en: 'Ward 07 CC Road Quality Site Visit' },
        subtitle: { hi: 'निर्माणाधीन नाली ढलान व क्योरिंग जांच', en: 'Under-construction drain gradient & curing inspection' },
        statusKey: 'SCHEDULED',
        statusLabel: { hi: 'निर्धारित भ्रमण', en: 'Scheduled Visit' },
        statusTone: 'info',
        wardNumber: '07',
        category: { hi: 'स्थल भ्रमण', en: 'Site Visit' },
        assigneeOrOwner: 'महेश वर्मा',
        updatedAt: '2026-04-13T15:00:00.000Z',
        dueDate: '2026-04-16',
        summary: { hi: 'दिलीप बिसेन (वार्ड पंच) के साथ संयुक्त स्थल अवलोकन।', en: 'Joint site check alongside Ward 07 Panch Dilip Bisen.' },
        details: { projectRef: 'prj-501', visitTime: '11:00 AM', companion: 'दिलीप बिसेन' },
      }),
      makeRecord({
        id: 'us-wrd-01',
        code: 'WRD-ISS-05',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'ward-issues',
        title: { hi: 'वार्ड 05 मुख्य चौक स्ट्रीट लाइट मरम्मत', en: 'Ward 05 Main Chowk Street Light Repair' },
        subtitle: { hi: 'वार्ड पंच समन्वय व तकनीकी टीम फॉलो-अप', en: 'Ward Panch coordination & electrician follow-up' },
        statusKey: 'COORDINATING',
        statusLabel: { hi: 'समन्वय प्रगति पर', en: 'Coordinating' },
        statusTone: 'inProgress',
        wardNumber: '05',
        category: { hi: 'स्ट्रीट लाइट', en: 'Street Light' },
        assigneeOrOwner: 'वार्ड पंच 05',
        updatedAt: '2026-04-14T09:10:00.000Z',
        priority: 'HIGH',
        summary: { hi: '6 एलईडी पोल में से 4 चालू, शेष 2 हेतु सामग्री मांग भेजी गई।', en: '4 of 6 LED poles restored; material indent raised for remaining 2.' },
        details: { affectedHomes: '34', escalatedTo: 'Sarpanch & Sachiv' },
      }),
      makeRecord({
        id: 'us-gs-01',
        code: 'GS-SUG-04',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'gram-sabha',
        title: { hi: 'ग्राम सभा सुझाव समीक्षा — तालाब गहरीकरण', en: 'Gram Sabha Suggestion Review — Pond Desilting' },
        subtitle: { hi: 'नागरिक प्रस्ताव पर समिति सिफारिश तैयार करना', en: 'Drafting committee recommendation on citizen proposal' },
        statusKey: 'REVIEW_DUE',
        statusLabel: { hi: 'समीक्षा लंबित', en: 'Review Due' },
        statusTone: 'pending',
        wardNumber: '02',
        category: { hi: 'जल संरक्षण', en: 'Water Conservation' },
        assigneeOrOwner: 'महेश वर्मा',
        updatedAt: '2026-04-12T13:00:00.000Z',
        summary: { hi: 'मई माह के मानसून-पूर्व कार्य में शामिल करने हेतु सुझाव तैयार।', en: 'Proposal evaluated for inclusion in pre-monsoon May works.' },
        details: { meetingRef: 'mtg-401', committee: 'Nirman Samiti' },
      }),
      makeRecord({
        id: 'us-doc-01',
        code: 'DOC-REV-19',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'documents',
        title: { hi: 'नल-जल पंप हाउस मटेरियल बिल वाउचर #19', en: 'Nal-Jal Pump House Material Voucher #19' },
        subtitle: { hi: 'स्पष्टीकरण टिप्पणी व सरपंच अनुमोदन अनुशंसा', en: 'Clarification note & Sarpanch approval recommendation' },
        statusKey: 'PENDING_REVIEW',
        statusLabel: { hi: 'जांच लंबित', en: 'Pending Review' },
        statusTone: 'pending',
        wardNumber: '01',
        category: { hi: 'वाउचर दस्तावेज़', en: 'Financial Doc' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-14T14:15:00.000Z',
        summary: { hi: '₹42,800 के मोटर वाइंडिंग बिल का मिलान एवं टिप्पणी दर्ज करें।', en: 'Cross-check motor winding voucher of ₹42,800 and log recommendation.' },
        details: { amount: '₹42,800', vendor: 'बालाघाट पंप वर्क्स' },
      }),
      makeRecord({
        id: 'us-flw-01',
        code: 'FLW-STF-08',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'follow-ups',
        title: { hi: 'सफाई कर्मी दैनिक रोस्टर एवं ट्रैक्टर कचरा संग्रहण', en: 'Sanitation Crew Roster & Tractor Collection' },
        subtitle: { hi: 'साप्ताहिक स्टाफ अनुवर्ती अनुस्मारक', en: 'Weekly staff follow-up reminder' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'निगरानी सक्रिय', en: 'Active Follow-Up' },
        statusTone: 'info',
        wardNumber: 'ALL',
        category: { hi: 'स्वच्छता स्टाफ', en: 'Sanitation Staff' },
        assigneeOrOwner: 'सहायक सचिव',
        updatedAt: '2026-04-15T07:45:00.000Z',
        summary: { hi: 'वार्ड 01–08 में प्रातः कालीन डोर-टू-डोर संग्रहण 94% नियमित।', en: 'Morning door-to-door collection running at 94% regularity in Wards 01-08.' },
        details: { reminderCount: '2', targetStaff: 'सुनीता बघेल' },
      }),
      makeRecord({
        id: 'us-rep-01',
        code: 'US-WK-15',
        roleSlug: 'up-sarpanch',
        moduleSlug: 'reports',
        title: { hi: 'साप्ताहिक उप-सरपंच निरीक्षण संकलन', en: 'Weekly Up-Sarpanch Field Compilation' },
        subtitle: { hi: 'सरपंच कार्यालय को प्रेषित करने हेतु तैयार रिपोर्ट', en: 'Report compiled for Sarpanch office review' },
        statusKey: 'READY',
        statusLabel: { hi: 'तैयार', en: 'Ready' },
        statusTone: 'approved',
        wardNumber: 'ALL',
        category: { hi: 'साप्ताहिक रिपोर्ट', en: 'Weekly Report' },
        assigneeOrOwner: 'महेश वर्मा',
        updatedAt: '2026-04-15T09:00:00.000Z',
        summary: { hi: 'इस सप्ताह 5 स्थल भ्रमण, 3 वार्ड मुद्दे समाधान एवं 2 दस्तावेज़ जांच पूर्ण।', en: '5 site visits, 3 ward issues resolved and 2 document checks completed this week.' },
        details: { visitsDone: '5', issuesResolved: '3', docsRecommended: '2' },
      }),
    ],

    'sahayak-sachiv': [
      makeRecord({
        id: 'ss-ent-01',
        code: 'ENT-2026-301',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'data-entry',
        title: { hi: 'समग्र परिवार सर्वेक्षण — वार्ड 03 नवीन प्रविष्टि', en: 'Samagra Household Survey — Ward 03 Entry' },
        subtitle: { hi: 'डुप्लीकेट जांच सहित परिवार डेटा पंजीयन', en: 'Household registration with duplicate verification' },
        statusKey: 'DRAFT',
        statusLabel: { hi: 'ड्राफ्ट सुरक्षित', en: 'Draft Saved' },
        statusTone: 'info',
        wardNumber: '03',
        category: { hi: 'परिवार डेटा', en: 'Household Data' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-14T11:20:00.000Z',
        summary: { hi: '4 परिवार सदस्यों की प्रविष्टि पूर्ण; आधार मिलान प्रगति पर।', en: '4 family member entries completed; ID cross-check in progress.' },
        details: { duplicateCheck: 'PASSED', familyCode: 'FAM-03-882' },
      }),
      makeRecord({
        id: 'ss-app-01',
        code: 'APP-SCH-409',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'applications',
        title: { hi: 'कविता मारवी — लाड़ली बहना सहायता आवेदन', en: 'Kavita Maravi — Women Welfare Application' },
        subtitle: { hi: 'वार्ड 06 • दस्तावेज़ पूर्णता जांच', en: 'Ward 06 • Document completeness screening' },
        statusKey: 'SCREENING',
        statusLabel: { hi: 'जांच अधीन', en: 'Screening' },
        statusTone: 'pending',
        wardNumber: '06',
        category: { hi: 'योजना आवेदन', en: 'Scheme App' },
        assigneeOrOwner: 'कविता मारवी',
        updatedAt: '2026-04-14T13:45:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'आवास प्रमाण पत्र स्पष्ट है, बैंक पासबुक पृष्ठ की जांच आवश्यक।', en: 'Residency proof clear; check bank passbook page before forwarding to Sachiv.' },
        details: { missingDocs: 'None', readyForSachiv: 'Yes' },
      }),
      makeRecord({
        id: 'ss-doc-01',
        code: 'DOC-UP-71',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'documents',
        title: { hi: 'आंगनवाड़ी मरम्मत प्राक्कलन पीडीएफ अपलोड', en: 'Anganwadi Repair Estimate PDF Upload' },
        subtitle: { hi: 'आधिकारिक अभिलेख टैगिंग एवं पूर्वावलोकन', en: 'Official record tagging & preview' },
        statusKey: 'UPLOADED',
        statusLabel: { hi: 'अपलोड पूर्ण', en: 'Uploaded' },
        statusTone: 'completed',
        wardNumber: '02',
        category: { hi: 'प्राक्कलन अभिलेख', en: 'Estimate File' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-12T10:00:00.000Z',
        evidenceLabel: 'sample-project-brief.pdf',
        summary: { hi: 'मुख्य परियोजना फ़ोल्डर से सफलतापूर्वक संबद्ध।', en: 'Successfully attached to main project folder for inspection.' },
        details: { fileName: 'sample-project-brief.pdf', size: '420 KB' },
      }),
      makeRecord({
        id: 'ss-not-01',
        code: 'DRF-NTC-09',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'notices',
        title: { hi: 'पशु टीकाकरण शिविर सूचना ड्राफ्ट', en: 'Livestock Vaccination Camp Notice Draft' },
        subtitle: { hi: 'सचिव प्रकाशन स्वीकृति हेतु प्रेषित करने योग्य', en: 'Ready to send to Sachiv for publishing' },
        statusKey: 'DRAFT',
        statusLabel: { hi: 'ड्राफ्ट', en: 'Draft' },
        statusTone: 'pending',
        wardNumber: 'ALL',
        category: { hi: 'पशुपालन शिविर', en: 'Veterinary Camp' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-15T09:15:00.000Z',
        summary: { hi: '22 अप्रैल को पशु चिकित्सालय परिसर में निःशुल्क टीकाकरण शिविर।', en: 'Free cattle vaccination camp scheduled on 22 April at Veterinary Center.' },
        details: { targetRole: 'SACHIV', campDate: '2026-04-22' },
      }),
      makeRecord({
        id: 'ss-mtg-01',
        code: 'MTG-SUP-401',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'meetings',
        title: { hi: '20 अप्रैल ग्राम सभा उपस्थिति एवं ड्राफ्ट बिंदु', en: '20 April Gram Sabha Attendance & Draft Notes' },
        subtitle: { hi: 'वार्डवार पंजीकरण सूची व प्रारंभिक बिंदु संकलन', en: 'Ward-wise sign-in sheet & draft agenda notes' },
        statusKey: 'PREPARING',
        statusLabel: { hi: 'तैयारी जारी', en: 'Preparing' },
        statusTone: 'info',
        wardNumber: 'ALL',
        category: { hi: 'बैठक सहायता', en: 'Meeting Support' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-14T16:20:00.000Z',
        summary: { hi: 'वार्ड 01–15 उपस्थिति पत्रक व माइक्रोफोन व्यवस्था सत्यापित।', en: 'Attendance register and hall setup verified for Wards 01-15.' },
        details: { registeredParticipants: '148', meetingId: 'mtg-401' },
      }),
      makeRecord({
        id: 'ss-prj-01',
        code: 'PRJ-LOG-12',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'projects',
        title: { hi: 'नल-जल पाइपलाइन विस्तार — फोटो एवं आंकड़ा प्रविष्टि', en: 'Water Pipeline Extension — Photo & Quantity Log' },
        subtitle: { hi: 'वार्ड 04 — 420 मीटर पाइप बिछाई अद्यतन', en: 'Ward 04 — 420m pipe laying figures updated' },
        statusKey: 'UPDATED',
        statusLabel: { hi: 'अद्यतन', en: 'Updated' },
        statusTone: 'inProgress',
        wardNumber: '04',
        category: { hi: 'पेयजल कार्य', en: 'Water Work' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-13T17:10:00.000Z',
        evidenceLabel: 'sample-work-after.svg',
        summary: { hi: 'प्रारंभिक भौतिक प्रगति 60% पोर्टल पर अद्यतन।', en: 'Initial physical progress updated to 60% with geotagged photo.' },
        details: { pipeMeters: '420m', targetMeters: '700m' },
      }),
      makeRecord({
        id: 'ss-rev-01',
        code: 'REV-APP-04',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'revisions',
        title: { hi: 'बीपीएल आवास सर्वे प्रपत्र #22 — सचिव वापसी टिप्पणी', en: 'BPL Housing Survey Form #22 — Returned by Sachiv' },
        subtitle: { hi: 'संशोधन तुलना (पुराना बनाम नया) एवं पुनः प्रेषण', en: 'Version compare (Old vs New) & Resubmit' },
        statusKey: 'RETURNED_FOR_REVISION',
        statusLabel: { hi: 'संशोधन आवश्यक', en: 'Revision Needed' },
        statusTone: 'returned',
        wardNumber: '08',
        category: { hi: 'संशोधन कतार', en: 'Revision Queue' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-14T15:40:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'पुरानी प्रविष्टि: खसरा नं. 114/2 (अपूर्ण) | नई प्रविष्टि: खसरा नं. 114/2-ब रकबा 0.04 हे.', en: 'Previous: Plot 114/2 (incomplete) | Revised: Plot 114/2-B area 0.04 Ha.' },
        details: { returnedBy: 'राजेश शर्मा (सचिव)', oldValue: 'खसरा 114/2 (अधूरा)', proposedValue: 'खसरा 114/2-ब (सत्यापित रकबा)' },
      }),
      makeRecord({
        id: 'ss-sum-01',
        code: 'DAY-SUM-0415',
        roleSlug: 'sahayak-sachiv',
        moduleSlug: 'summary',
        title: { hi: 'दैनिक कार्य मिलान एवं सचिव साझा सारांश', en: 'Daily Work Reconciliation & Summary' },
        subtitle: { hi: 'आज कुल 14 प्रविष्टियां, 6 आवेदन जांच और 2 दस्तावेज़ अपलोड', en: '14 entries, 6 application checks & 2 uploads completed today' },
        statusKey: 'RECONCILED',
        statusLabel: { hi: 'संकलित', en: 'Compiled' },
        statusTone: 'approved',
        wardNumber: 'ALL',
        category: { hi: 'दैनिक सारांश', en: 'Daily Summary' },
        assigneeOrOwner: 'सुनीता बघेल',
        updatedAt: '2026-04-15T10:30:00.000Z',
        summary: { hi: 'आज का सभी डिजिटल कार्य मिलान कर सचिव को साझा करने हेतु तैयार।', en: 'Today data work reconciled and ready to share with Sachiv.' },
        details: { entriesCount: '14', appsChecked: '6', draftsSent: '1' },
      }),
    ],

    panch: [
      makeRecord({
        id: 'pn-wrd-07',
        code: 'WRD-07-INFO',
        roleSlug: 'panch',
        moduleSlug: 'ward',
        title: { hi: 'वार्ड 07 (अंबेडकर नगर) — नागरिक एवं सुविधा सारांश', en: 'Ward 07 (Ambedkar Nagar) — Overview & Contacts' },
        subtitle: { hi: '310 परिवार • 1,420 जनसंख्या • 4 सक्रिय हैंडपंप', en: '310 households • 1,420 residents • 4 active handpumps' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'सक्रिय वार्ड', en: 'Active Ward' },
        statusTone: 'info',
        wardNumber: '07',
        category: { hi: 'वार्ड परिचय', en: 'Ward Overview' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-14T08:00:00.000Z',
        summary: { hi: 'वार्ड पंच दिलीप बिसेन (प्रातः 9:30 - दोपहर 1:00) वार्ड जनसंपर्क केंद्र।', en: 'Ward 07 desk hours 9:30 AM - 1:00 PM at Ward Kendra.' },
        details: { households: '310', emergencyContact: '07632-000105', supervisor: 'महेश वर्मा (उप-सरपंच)' },
      }),
      makeRecord({
        id: 'pn-cmp-01',
        code: 'CMP-W07-109',
        roleSlug: 'panch',
        moduleSlug: 'complaints',
        title: { hi: 'वार्ड 07 कब्रिस्तान मार्ग जलभराव व नाली जाम', en: 'Ward 07 Approach Road Waterlogging & Drain Block' },
        subtitle: { hi: 'नागरिक द्वारा दर्ज — वार्ड 07 फील्ड निरीक्षण आवश्यक', en: 'Citizen complaint — Ward 07 field check needed' },
        statusKey: 'PENDING',
        statusLabel: { hi: 'फील्ड जांच लंबित', en: 'Field Check Due' },
        statusTone: 'pending',
        wardNumber: '07',
        category: { hi: 'नाली व जलभराव', en: 'Drainage' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-14T12:15:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'कल्वर्ट के पास सिल्ट जमा होने से सड़क पर पानी भर रहा है।', en: 'Silt accumulation near culvert causing street overflow.' },
        details: { linkedComplaint: 'cmp-109', citizenName: 'मुकेश यादव (वार्ड 07)' },
      }),
      makeRecord({
        id: 'pn-prp-01',
        code: 'PRP-W07-01',
        roleSlug: 'panch',
        moduleSlug: 'proposals',
        title: { hi: 'वार्ड 07 प्राथमिक शाला के पास सोलर स्ट्रीट लाइट प्रस्ताव', en: 'Ward 07 Solar Street Lights near Primary School' },
        subtitle: { hi: '5 सोलर लाइट खंभे स्थापना — ग्राम सभा कार्यसूची हेतु', en: '5 solar poles installation — for Gram Sabha agenda' },
        statusKey: 'DRAFT',
        statusLabel: { hi: 'प्रस्ताव ड्राफ्ट', en: 'Proposal Draft' },
        statusTone: 'info',
        wardNumber: '07',
        category: { hi: 'विकास प्रस्ताव', en: 'Ward Proposal' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-13T11:30:00.000Z',
        summary: { hi: 'शाम के समय छात्रों व बुजुर्गों की सुरक्षा हेतु 5 एलईडी सोलर लाइट आवश्यक।', en: '5 LED solar lights requested for student & elder safety after dusk.' },
        details: { estimatedCost: '₹85,000', residentsSupport: '42 signatures' },
      }),
      makeRecord({
        id: 'pn-gs-01',
        code: 'GS-W07-FB',
        roleSlug: 'panch',
        moduleSlug: 'gram-sabha',
        title: { hi: '20 अप्रैल ग्राम सभा — वार्ड 07 फीडबैक एवं एजेंडा', en: '20 April Gram Sabha — Ward 07 Feedback & Decisions' },
        subtitle: { hi: 'वार्ड 07 के 2 प्राथमिक बिंदु बैठक में रखे जाने हेतु', en: '2 priority Ward 07 items queued for upcoming meeting' },
        statusKey: 'UPCOMING',
        statusLabel: { hi: 'आगामी', en: 'Upcoming' },
        statusTone: 'info',
        wardNumber: '07',
        category: { hi: 'ग्राम सभा', en: 'Gram Sabha' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-14T09:00:00.000Z',
        summary: { hi: 'वार्ड के 68 परिवारों को बैठक सूचना समय एवं स्थान की जानकारी दी जा रही है।', en: '68 Ward 07 households being informed of meeting time and venue.' },
        details: { meetingId: 'mtg-401', targetFamilies: '68' },
      }),
      makeRecord({
        id: 'pn-prj-01',
        code: 'PRJ-W07-501',
        roleSlug: 'panch',
        moduleSlug: 'projects',
        title: { hi: 'वार्ड 07 सीसी रोड निर्माण — स्थानीय निगरानी', en: 'Ward 07 CC Road Construction — Local Monitoring' },
        subtitle: { hi: 'सामग्री गुणवत्ता एवं क्योरिंग अवधि जांच', en: 'Material ratio & curing schedule verification' },
        statusKey: 'ONGOING',
        statusLabel: { hi: 'निगरानी सक्रिय', en: 'Monitoring Active' },
        statusTone: 'inProgress',
        wardNumber: '07',
        category: { hi: 'विकास कार्य', en: 'Project Monitor' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-14T16:00:00.000Z',
        summary: { hi: 'आज तक 210 मीटर सड़क का कार्य संतोषजनक पाया गया।', en: '210m road stretch verified satisfactory as of today.' },
        details: { projectId: 'prj-501', discrepancyCount: '0' },
      }),
      makeRecord({
        id: 'pn-not-01',
        code: 'NTC-OUT-07',
        roleSlug: 'panch',
        moduleSlug: 'notices',
        title: { hi: 'पेयजल समय-सारणी — वार्ड 07 जन-जागरूकता लॉग', en: 'Water Tanker Schedule — Ward 07 Citizen Outreach' },
        subtitle: { hi: 'वार्ड चौपाल एवं मोहल्ला सूचना पट्ट पर चस्पा', en: 'Displayed at Ward Chaupal notice board' },
        statusKey: 'SHARED',
        statusLabel: { hi: 'सूचित किया गया', en: 'Shared' },
        statusTone: 'completed',
        wardNumber: '07',
        category: { hi: 'वार्ड सूचना', en: 'Ward Notice' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-12T18:00:00.000Z',
        summary: { hi: 'वार्ड 07 में प्रातः 9:30 बजे टैंकर पॉइंट तय किया गया।', en: 'Tanker point fixed for 9:30 AM near Ward 07 Chaupal.' },
        details: { noticeRef: 'not-203', householdsInformed: '95%' },
      }),
      makeRecord({
        id: 'pn-tsk-01',
        code: 'TSK-P07-02',
        roleSlug: 'panch',
        moduleSlug: 'tasks',
        title: { hi: 'वरिष्ठ नागरिक राशन कार्ड E-KYC सूची सत्यापन', en: 'Senior Citizen Ration Card E-KYC Verification' },
        subtitle: { hi: 'वार्ड 07 के 12 शेष लाभार्थियों का संपर्क पूर्ण करें', en: 'Complete outreach for 12 remaining Ward 07 beneficiaries' },
        statusKey: 'IN_PROGRESS',
        statusLabel: { hi: 'प्रगति पर', en: 'In Progress' },
        statusTone: 'inProgress',
        wardNumber: '07',
        category: { hi: 'सौंपा गया कार्य', en: 'Assigned Task' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-15T08:40:00.000Z',
        dueDate: '2026-04-19',
        summary: { hi: '12 में से 8 लाभार्थियों का ई-केवाईसी पूर्ण; 4 शेष।', en: '8 of 12 beneficiaries verified; 4 remaining.' },
        details: { assignedBy: 'राजेश शर्मा (सचिव)', remainingCount: '4' },
      }),
      makeRecord({
        id: 'pn-flw-01',
        code: 'FLW-P07-01',
        roleSlug: 'panch',
        moduleSlug: 'follow-ups',
        title: { hi: 'हैंडपंप मैकेनिक विजिट अनुवर्ती — वार्ड 07 बस्ती', en: 'Handpump Mechanic Visit Follow-up — Ward 07' },
        subtitle: { hi: 'बोरवेल सिलिंडर बदलाव का फॉलो-अप', en: 'Cylinder replacement follow-up with technician' },
        statusKey: 'FOLLOWING_UP',
        statusLabel: { hi: 'फॉलो-अप जारी', en: 'Following Up' },
        statusTone: 'inProgress',
        wardNumber: '07',
        category: { hi: 'फॉलो-अप', en: 'Follow-Up' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-14T14:50:00.000Z',
        summary: { hi: 'तकनीकी मिस्त्री कल सुबह 10 बजे स्थल पर पहुंचेंगे।', en: 'Technician scheduled to reach handpump #3 tomorrow at 10 AM.' },
        details: { followUpTarget: 'PHED Mechanic Desk', nextCheck: '2026-04-16' },
      }),
    ],

    kotwar: [
      makeRecord({
        id: 'kt-asg-01',
        code: 'KOT-ASG-01',
        roleSlug: 'kotwar',
        moduleSlug: 'assignments',
        title: { hi: 'विशेष ग्राम सभा आमंत्रण पर्चा वितरण (वार्ड 01–08)', en: 'Special Gram Sabha Invitation Distribution (Wards 01–08)' },
        subtitle: { hi: 'उच्च प्राथमिकता • आज शाम 6 बजे तक पूर्ण करें', en: 'High priority • Complete by 6 PM today' },
        statusKey: 'ASSIGNED',
        statusLabel: { hi: 'आवंटित', en: 'Assigned' },
        statusTone: 'pending',
        wardNumber: '01-08',
        category: { hi: 'सूचना पर्चा', en: 'Notice Slip' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-15T07:30:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'प्रत्येक मोहल्ले के मुख्य घरों एवं चौपालों पर पर्चा वितरण करें।', en: 'Distribute meeting invitation notices to main lanes and chaupals.' },
        details: { totalTarget: '85 households', issuedBy: 'राजेश शर्मा (सचिव)' },
      }),
      makeRecord({
        id: 'kt-del-01',
        code: 'DEL-2026-203',
        roleSlug: 'kotwar',
        moduleSlug: 'deliveries',
        title: { hi: 'वार्ड 04 & 05 पेयजल समय-सारणी प्रतियां', en: 'Wards 04 & 05 Water Schedule Notice Copies' },
        subtitle: { hi: 'प्रत्यक्ष वितरण और पावती हस्ताक्षर', en: 'Doorstep delivery & acknowledgement check' },
        statusKey: 'IN_PROGRESS',
        statusLabel: { hi: 'वितरण जारी', en: 'Delivering' },
        statusTone: 'inProgress',
        wardNumber: '04',
        category: { hi: 'सूचना वितरण', en: 'Delivery' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-15T09:40:00.000Z',
        summary: { hi: '32 में से 24 घरों में वितरण पूर्ण; 3 घर बंद मिले।', en: '24 of 32 delivered; 3 houses found locked.' },
        details: { noticeRef: 'not-203', deliveredCount: '24', totalHouses: '32' },
      }),
      makeRecord({
        id: 'kt-ann-01',
        code: 'MUN-2026-14',
        roleSlug: 'kotwar',
        moduleSlug: 'announcements',
        title: { hi: 'मुनादी — 20 अप्रैल विशेष ग्राम सभा व ई-केवाईसी शिविर', en: 'Public Announcement — 20 April Gram Sabha & E-KYC Camp' },
        subtitle: { hi: 'सचिव द्वारा अनुमोदित ध्वनि घोषणा पाठ', en: 'Approved loudspeaker announcement script from Sachiv' },
        statusKey: 'APPROVED_FOR_ANNOUNCE',
        statusLabel: { hi: 'मुनादी स्वीकृत', en: 'Approved' },
        statusTone: 'approved',
        wardNumber: 'ALL',
        category: { hi: 'सार्वजनिक मुनादी', en: 'Announcement' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-15T08:15:00.000Z',
        summary: { hi: 'शाम 5 से 7 बजे के बीच बाजार चौक, मंदिर मार्ग व बस्ती क्षेत्रों में मुनादी करें।', en: 'Announce between 5 PM–7 PM at Market Chowk, Temple Road & Bastis.' },
        details: { coverageZones: '4 Zones', scriptApprovedBy: 'राजेश शर्मा' },
      }),
      makeRecord({
        id: 'kt-rem-01',
        code: 'REM-GS-401',
        roleSlug: 'kotwar',
        moduleSlug: 'reminders',
        title: { hi: 'वार्ड पंच व महिला स्व-सहायता समूह बैठक अनुस्मारक', en: 'Ward Panch & SHG Meeting Reminders' },
        subtitle: { hi: 'ग्राम सभा सहभागिता बढ़ाने हेतु व्यक्तिगत सूचना', en: 'Targeted reminders to boost Gram Sabha turnout' },
        statusKey: 'PENDING',
        statusLabel: { hi: 'अनुस्मारक शेष', en: 'Pending' },
        statusTone: 'pending',
        wardNumber: '06',
        category: { hi: 'बैठक अनुस्मारक', en: 'Meeting Reminder' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-14T16:30:00.000Z',
        summary: { hi: 'समूह अध्यक्षों को शाम की बैठक का अंतिम समय स्मरण कराएं।', en: 'Remind SHG leaders regarding venue & seating arrangement.' },
        details: { groupCount: '6 SHGs', meetingDate: '2026-04-20' },
      }),
      makeRecord({
        id: 'kt-evd-01',
        code: 'EVD-2026-08',
        roleSlug: 'kotwar',
        moduleSlug: 'evidence',
        title: { hi: 'वार्ड 02 चौपाल सूचना पट्ट चस्पा फोटो प्रमाण', en: 'Ward 02 Chaupal Notice Board Photo Proof' },
        subtitle: { hi: 'सुबह 10:15 बजे अपलोड किया गया वितरण साक्ष्य', en: 'Delivery proof uploaded at 10:15 AM' },
        statusKey: 'UPLOADED',
        statusLabel: { hi: 'साक्ष्य अपलोड', en: 'Uploaded' },
        statusTone: 'completed',
        wardNumber: '02',
        category: { hi: 'वितरण प्रमाण', en: 'Evidence' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-15T10:15:00.000Z',
        evidenceLabel: 'sample-notice-banner.svg',
        summary: { hi: 'वार्ड 02 सार्वजनिक चौपाल पर सूचना चस्पा कर 12 ग्रामीणों की उपस्थिति दर्ज।', en: 'Notice pasted at Ward 02 Chaupal with 12 witnesses.' },
        details: { noticeRef: 'not-203', geoPoint: 'Ward 02 Chowk' },
      }),
      makeRecord({
        id: 'kt-mis-01',
        code: 'MIS-W05-03',
        roleSlug: 'kotwar',
        moduleSlug: 'missed-visits',
        title: { hi: 'वार्ड 05 पश्चिमी टोला — 3 बंद आवास पुनः भेंट', en: 'Ward 05 West Tola — 3 Locked Houses Revisit' },
        subtitle: { hi: 'सुबह खेत पर जाने के कारण परिवार अनुपस्थित मिले', en: 'Residents away on farm work during morning round' },
        statusKey: 'MISSED',
        statusLabel: { hi: 'पुनः भ्रमण लंबित', en: 'Revisit Needed' },
        statusTone: 'returned',
        wardNumber: '05',
        category: { hi: 'छूटा भ्रमण', en: 'Missed Visit' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-15T11:00:00.000Z',
        summary: { hi: 'शाम 5:30 बजे पुनः वितरण हेतु मार्ग में जोड़ें।', en: 'Rescheduled for 5:30 PM evening route pass.' },
        details: { reason: 'House Locked / Farm Work', retrySlot: '05:30 PM' },
      }),
      makeRecord({
        id: 'kt-rep-01',
        code: 'KOT-DAY-0415',
        roleSlug: 'kotwar',
        moduleSlug: 'reports',
        title: { hi: 'दैनिक कोटवार कवरेज रिपोर्ट — 15 अप्रैल', en: 'Daily Kotwar Coverage Report — 15 April' },
        subtitle: { hi: '56 परिवार आच्छादित • 2 मुनादी क्षेत्र पूर्ण • 3 पुनः भेंट', en: '56 families covered • 2 announcements • 3 revisits' },
        statusKey: 'READY_FOR_SACHIV',
        statusLabel: { hi: 'संकलित', en: 'Ready' },
        statusTone: 'info',
        wardNumber: 'ALL',
        category: { hi: 'दैनिक रिपोर्ट', en: 'Daily Report' },
        assigneeOrOwner: 'श्यामलाल',
        updatedAt: '2026-04-15T12:00:00.000Z',
        summary: { hi: 'सचिव पोर्टल को दैनिक वितरण रिपोर्ट भेजने हेतु तैयार।', en: 'Compiled daily notice delivery log ready to submit to Sachiv.' },
        details: { coveredFamilies: '56', missedCount: '3', completionRate: '88%' },
      }),
    ],

    grs: [
      makeRecord({
        id: 'gr-req-01',
        code: 'MGN-REQ-112',
        roleSlug: 'grs',
        moduleSlug: 'requests',
        title: { hi: 'रमेश धुर्वे व 14 श्रमिक — तालाब गहरीकरण मांग पत्र', en: 'Ramesh Dhurve & 14 Workers — Pond Desilting Demand' },
        subtitle: { hi: 'वार्ड 09 व 10 • 14 कार्य दिवस रोजगार मांग आवेदन', en: 'Wards 09 & 10 • 14-day work demand request' },
        statusKey: 'DEMAND_OPEN',
        statusLabel: { hi: 'मांग प्राप्त', en: 'Demand Received' },
        statusTone: 'pending',
        wardNumber: '09',
        category: { hi: 'रोजगार मांग', en: 'Employment Demand' },
        assigneeOrOwner: 'विनोद राहंगडाले',
        updatedAt: '2026-04-14T10:20:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'जॉब कार्ड सक्रिय एवं बैंक खाता सत्यापित; कार्य आवंटन हेतु तैयार।', en: 'Active job cards verified; ready for MGNREGA work allocation.' },
        details: { applicantCount: '15', preferredSite: 'ग्राम तालाब वार्ड 09' },
      }),
      makeRecord({
        id: 'gr-wrk-01',
        code: 'JC-MP42-0091',
        roleSlug: 'grs',
        moduleSlug: 'workers',
        title: { hi: 'कविता मसराम — जॉब कार्ड सत्यापित श्रमिक', en: 'Kavita Masram — Verified Job Card Worker' },
        subtitle: { hi: 'वार्ड 09 • चालू वित्त वर्ष 38 कार्यदिवस पूर्ण', en: 'Ward 09 • 38 person-days completed in FY 2026-27' },
        statusKey: 'VERIFIED',
        statusLabel: { hi: 'सत्यापित', en: 'Verified' },
        statusTone: 'completed',
        wardNumber: '09',
        category: { hi: 'श्रमिक अभिलेख', en: 'Worker Record' },
        assigneeOrOwner: 'कविता मसराम',
        updatedAt: '2026-04-12T12:15:00.000Z',
        summary: { hi: 'आधार व डीबीटी बैंक लिंकेज सक्रिय।', en: 'Aadhaar-DBT bank seeding verified active.' },
        details: { jobCard: 'MP-42-008-091', bankStatus: 'DBT Ready', daysWorked: '38' },
      }),
      makeRecord({
        id: 'gr-wrk-02',
        code: 'JC-MP42-0104',
        roleSlug: 'grs',
        moduleSlug: 'workers',
        title: { hi: 'हरिओम गोंड — बैंक खाता आईएफएससी मिलान लंबित', en: 'Hariom Gond — Bank IFSC Verification Pending' },
        subtitle: { hi: 'वार्ड 10 • मेट अनीता मरकाम द्वारा रोस्टर में चिह्नित', en: 'Ward 10 • Flagged on roster check by Mate Anita Markam' },
        statusKey: 'PENDING_UPDATE',
        statusLabel: { hi: 'अद्यतन आवश्यक', en: 'Update Needed' },
        statusTone: 'returned',
        wardNumber: '10',
        category: { hi: 'श्रमिक अभिलेख', en: 'Worker Record' },
        assigneeOrOwner: 'हरिओम गोंड',
        updatedAt: '2026-04-14T14:00:00.000Z',
        summary: { hi: 'बैंक शाखा विलय के बाद नवीनतम पासबुक अद्यतन करें।', en: 'Update IFSC code after bank branch merger before next muster cycle.' },
        details: { jobCard: 'MP-42-008-104', bankStatus: 'IFSC Update Required', daysWorked: '22' },
      }),
      makeRecord({
        id: 'gr-alc-01',
        code: 'MUSTER-2026-44',
        roleSlug: 'grs',
        moduleSlug: 'allocation',
        title: { hi: 'वार्ड 09 नहर मेड़ बंधान कार्य — मस्टर #44 आवंटन', en: 'Ward 09 Canal Bunding Work — Muster #44 Allocation' },
        subtitle: { hi: 'मेट: अनीता मरकाम • 18 श्रमिक आवंटित', en: 'Mate: Anita Markam • 18 workers assigned' },
        statusKey: 'ALLOCATED',
        statusLabel: { hi: 'मेट को आवंटित', en: 'Allocated to Mate' },
        statusTone: 'approved',
        wardNumber: '09',
        category: { hi: 'कार्य आवंटन', en: 'Work Allocation' },
        assigneeOrOwner: 'अनीता मरकाम (मेट)',
        updatedAt: '2026-04-14T08:30:00.000Z',
        summary: { hi: '15–28 अप्रैल पखवाड़े हेतु ई-मस्टर जारी।', en: 'E-Muster issued for fortnight cycle 15–28 April 2026.' },
        details: { targetMate: 'अनीता मरकाम', workersCount: '18', duration: '14 days' },
      }),
      makeRecord({
        id: 'gr-prg-01',
        code: 'PRG-MGN-09',
        roleSlug: 'grs',
        moduleSlug: 'progress',
        title: { hi: 'तालाब मेड़ निर्माण — माप पुस्तिका एवं मेट प्रगति', en: 'Pond Bunding — Measurement & Mate Progress Review' },
        subtitle: { hi: 'मिट्टी खुदाई 185 घन मीटर पूर्ण (लक्ष्य 300 घन मीटर)', en: 'Earthwork 185 cum completed against 300 cum target' },
        statusKey: 'UNDER_REVIEW',
        statusLabel: { hi: 'समीक्षाधीन', en: 'Under Review' },
        statusTone: 'info',
        wardNumber: '09',
        category: { hi: 'प्रगति रिपोर्ट', en: 'Progress Report' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-15T09:50:00.000Z',
        summary: { hi: 'मेट द्वारा अपलोड स्थल फोटो व माप विवरण संतोषजनक।', en: 'Site photos and daily earthwork output logged by Mate.' },
        details: { outputCum: '185 cum', completionPct: '62%' },
      }),
      makeRecord({
        id: 'gr-iss-01',
        code: 'SITE-ISS-03',
        roleSlug: 'grs',
        moduleSlug: 'issues',
        title: { hi: 'कार्यस्थल छाया एवं प्राथमिक चिकित्सा पेटी अनुरोध', en: 'Worksite Shade & First-Aid Kit Replenishment' },
        subtitle: { hi: 'मेट अनीता मरकाम द्वारा वार्ड 09 स्थल से दर्ज', en: 'Reported by Mate Anita Markam from Ward 09 site' },
        statusKey: 'OPEN',
        statusLabel: { hi: 'खुली समस्या', en: 'Open Issue' },
        statusTone: 'pending',
        wardNumber: '09',
        category: { hi: 'कार्यस्थल समस्या', en: 'Site Issue' },
        assigneeOrOwner: 'विनोद राहंगडाले',
        updatedAt: '2026-04-14T15:10:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'तेज धूप के कारण तिरपाल व ओआरएस पैकेट की तत्काल आवश्यकता।', en: 'Tarpaulin shade and ORS replenishment needed urgently for afternoon heat.' },
        details: { reportedBy: 'अनीता मरकाम (मेट)', siteCode: 'MUSTER-2026-44' },
      }),
      makeRecord({
        id: 'gr-cor-01',
        code: 'COR-ATT-02',
        roleSlug: 'grs',
        moduleSlug: 'corrections',
        title: { hi: 'मस्टर #44 श्रमिक उपस्थिति पिन सत्यापन सुधार', en: 'Muster #44 Worker Attendance Discrepancy Check' },
        subtitle: { hi: '2 श्रमिकों की दोहरी प्रविष्टि जांच एवं मेट पुष्टि', en: 'Verify 2 duplicate entry flags with Mate Anita Markam' },
        statusKey: 'WAITING_MATE',
        statusLabel: { hi: 'सुधार लंबित', en: 'Correction Open' },
        statusTone: 'returned',
        wardNumber: '09',
        category: { hi: 'सुधार अनुरोध', en: 'Correction' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-14T17:00:00.000Z',
        summary: { hi: 'रोस्टर नाम मिलान के बाद पुनः सत्यापित मस्टर अपलोड करें।', en: 'Resubmit muster after verifying job card suffix numbers.' },
        details: { linkedMateItem: 'mt-cor-01', affectedWorkers: '2' },
      }),
      makeRecord({
        id: 'gr-rep-01',
        code: 'GRS-EXP-APR',
        roleSlug: 'grs',
        moduleSlug: 'reports',
        title: { hi: 'अप्रैल पखवाड़ा सत्यापित मस्टर एवं रोजगार रिपोर्ट', en: 'April Fortnight Verified Muster & Wage Summary' },
        subtitle: { hi: 'सीएसवी निर्यात हेतु तैयार सत्यापित मानव दिवस विवरण', en: 'Verified person-days table ready for CSV export' },
        statusKey: 'READY',
        statusLabel: { hi: 'सत्यापित सारांश', en: 'Verified Ready' },
        statusTone: 'completed',
        wardNumber: 'ALL',
        category: { hi: 'मनरेगा रिपोर्ट', en: 'MGNREGA Report' },
        assigneeOrOwner: 'विनोद राहंगडाले',
        updatedAt: '2026-04-15T10:40:00.000Z',
        summary: { hi: 'कुल 312 सत्यापित मानव दिवस, औसत उपस्थिति 89%।', en: '312 verified person-days with 89% attendance average.' },
        details: { personDays: '312', verifiedSheets: '6', avgAttendance: '89%' },
      }),
    ],

    mate: [
      makeRecord({
        id: 'mt-asg-01',
        code: 'SITE-W09-44',
        roleSlug: 'mate',
        moduleSlug: 'assignments',
        title: { hi: 'वार्ड 09 नहर मेड़ बंधान कार्य — आज की कार्ययोजना', en: 'Ward 09 Canal Bunding Work — Today Assignment' },
        subtitle: { hi: 'GRS द्वारा मस्टर #44 आवंटित • 18 श्रमिक निर्धारित', en: 'Assigned via Muster #44 by GRS • 18 workers allocated' },
        statusKey: 'CONFIRMED',
        statusLabel: { hi: 'कार्य पुष्टि', en: 'Confirmed' },
        statusTone: 'approved',
        wardNumber: '09',
        category: { hi: 'दैनिक आवंटन', en: 'Daily Assignment' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-15T07:00:00.000Z',
        summary: { hi: 'प्रातः 7:30 बजे स्थल पर मापन चिह्न व श्रमिक उपस्थिति दर्ज करें।', en: 'Mark morning attendance at 7:30 AM and measure earthwork bays.' },
        details: { musterNo: 'MUSTER-2026-44', supervisor: 'विनोद राहंगडाले (GRS)' },
      }),
      makeRecord({
        id: 'mt-wrk-01',
        code: 'ROS-W09-18',
        roleSlug: 'mate',
        moduleSlug: 'workers',
        title: { hi: 'मस्टर #44 श्रमिक रोस्टर (18 सक्रिय जॉब कार्ड)', en: 'Muster #44 Worker Roster (18 Active Job Cards)' },
        subtitle: { hi: 'उपस्थिति से पूर्व नाम व जॉब कार्ड नंबर मिलान करें', en: 'Verify worker identity & missing job card remarks' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'सक्रिय रोस्टर', en: 'Active Roster' },
        statusTone: 'info',
        wardNumber: '09',
        category: { hi: 'श्रमिक रोस्टर', en: 'Worker Roster' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-15T07:15:00.000Z',
        summary: { hi: '17 श्रमिकों के नाम रोस्टर में सही; 1 अनुपस्थित जॉब कार्ड GRS को सूचित।', en: '17 matched on muster; 1 missing card flagged to GRS.' },
        details: { rosterCount: '18', flaggedCount: '1' },
      }),
      makeRecord({
        id: 'mt-prg-01',
        code: 'PRG-W09-01',
        roleSlug: 'mate',
        moduleSlug: 'progress',
        title: { hi: 'आज का मिट्टी कार्य प्रगति लॉग — 28 घन मीटर', en: 'Today Earthwork Progress Log — 28 Cum' },
        subtitle: { hi: 'चेन नंबर 140 से 185 मीटर खंड पूर्ण', en: 'Chainage 140m to 185m section compacted' },
        statusKey: 'SUBMITTED',
        statusLabel: { hi: 'GRS को प्रेषित', en: 'Sent to GRS' },
        statusTone: 'completed',
        wardNumber: '09',
        category: { hi: 'कार्य प्रगति', en: 'Work Progress' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-15T12:10:00.000Z',
        summary: { hi: 'मेड़ की ऊँचाई 1.2 मीटर और चौड़ाई मानक के अनुरूप तैयार।', en: 'Bund height compacted to 1.2m specification.' },
        details: { completedToday: '28 cum', cumulative: '185 cum' },
      }),
      makeRecord({
        id: 'mt-evd-01',
        code: 'EVD-SITE-09',
        roleSlug: 'mate',
        moduleSlug: 'evidence',
        title: { hi: 'सुबह की रोल-कॉल एवं मापन टैप स्थल फोटो', en: 'Morning Roll-Call & Measuring Tape Site Photo' },
        subtitle: { hi: 'वार्ड 09 मेड़ स्थल • 07:45 AM टाइमस्टैम्प', en: 'Ward 09 Bund Site • 07:45 AM timestamp' },
        statusKey: 'UPLOADED',
        statusLabel: { hi: 'अपलोड पूर्ण', en: 'Uploaded' },
        statusTone: 'completed',
        wardNumber: '09',
        category: { hi: 'स्थल साक्ष्य', en: 'Site Evidence' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-15T07:50:00.000Z',
        evidenceLabel: 'sample-work-before.svg',
        summary: { hi: 'सभी उपस्थित श्रमिकों का सामूहिक कार्यस्थल प्रमाण संलग्न।', en: 'Worksite group photo attached for GRS verification.' },
        details: { musterRef: 'MUSTER-2026-44', deviceTag: 'GPDP-Field' },
      }),
      makeRecord({
        id: 'mt-iss-01',
        code: 'ISS-W09-01',
        roleSlug: 'mate',
        moduleSlug: 'issues',
        title: { hi: 'पेयजल घड़ा एवं छाया तिरपाल आवश्यकता', en: 'Worksite Drinking Water & Shade Tarpaulin Request' },
        subtitle: { hi: 'GRS को त्वरित सहायता हेतु सूचित', en: 'Escalated to GRS for same-day replenishment' },
        statusKey: 'REPORTED',
        statusLabel: { hi: 'GRS को सूचित', en: 'Reported to GRS' },
        statusTone: 'pending',
        wardNumber: '09',
        category: { hi: 'कार्यस्थल समस्या', en: 'Site Issue' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-14T15:05:00.000Z',
        summary: { hi: 'दोपहर में कार्य हेतु पीने का ठंडा पानी व टेंट छाया आवश्यक।', en: 'Shaded rest spot and drinking water pot needed for afternoon shift.' },
        details: { linkedGrsIssue: 'gr-iss-01' },
      }),
      makeRecord({
        id: 'mt-cor-01',
        code: 'COR-MT-02',
        roleSlug: 'mate',
        moduleSlug: 'corrections',
        title: { hi: 'हरिओम गोंड एवं सुमित्रा बाई जॉब कार्ड सुधार', en: 'Hariom Gond & Sumitra Bai Job Card Suffix Correction' },
        subtitle: { hi: 'GRS द्वारा वापस भेजी गई उपस्थिति प्रविष्टि', en: 'Attendance row returned by GRS for verification' },
        statusKey: 'NEEDS_CORRECTION',
        statusLabel: { hi: 'सुधार शेष', en: 'Needs Fix' },
        statusTone: 'returned',
        wardNumber: '09',
        category: { hi: 'सुधार कतार', en: 'Corrections' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-14T17:10:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'जॉब कार्ड अंतिम अंक 104 व 118 की पुष्टि कर पुनः सबमिट करें।', en: 'Verify job card suffixes 104 & 118 and resubmit attendance row.' },
        details: { linkedGrsCorrection: 'gr-cor-01', targetStatus: 'Resubmit to GRS' },
      }),
      makeRecord({
        id: 'mt-sum-01',
        code: 'MT-SUM-0415',
        roleSlug: 'mate',
        moduleSlug: 'summary',
        title: { hi: 'मेट दैनिक कार्य सारांश — 15 अप्रैल', en: 'Mate Daily Site Summary — 15 April' },
        subtitle: { hi: 'उपस्थिति + माप + स्थल समस्या मिलान पूर्ण', en: 'Attendance + measurement + site checks reconciled' },
        statusKey: 'READY',
        statusLabel: { hi: 'प्रेषित करने योग्य', en: 'Ready' },
        statusTone: 'info',
        wardNumber: '09',
        category: { hi: 'दैनिक सारांश', en: 'Daily Summary' },
        assigneeOrOwner: 'अनीता मरकाम',
        updatedAt: '2026-04-15T12:30:00.000Z',
        summary: { hi: '16/18 श्रमिक उपस्थित, 28 घन मीटर कार्य, 1 सुधार अनुरोध सक्रिय।', en: '16/18 present, 28 cum earthwork logged, 1 correction open.' },
        details: { presentCount: '16', absentCount: '2', outputCum: '28' },
      }),
    ],

    business: [
      makeRecord({
        id: 'bz-reg-01',
        code: 'BIZ-SANJAY-01',
        roleSlug: 'business',
        moduleSlug: 'register',
        title: { hi: 'संजय कृषि एवं बीज सेवा केंद्र — पंजीकृत प्रोफ़ाइल', en: 'Sanjay Krishi & Beej Seva Kendra — Registered Profile' },
        subtitle: { hi: 'श्रेणी: कृषि सेवाएं • वार्ड 03 मुख्य बाजार रोड', en: 'Category: Agriculture Services • Ward 03 Market Road' },
        statusKey: 'REGISTERED',
        statusLabel: { hi: 'पंजीकृत', en: 'Registered' },
        statusTone: 'approved',
        wardNumber: '03',
        category: { hi: 'कृषि सेवाएं', en: 'Agri Services' },
        assigneeOrOwner: 'संजय साहू',
        updatedAt: '2026-04-01T10:00:00.000Z',
        summary: { hi: 'खाद, प्रमाणित बीज, स्प्रेयर मरम्मत एवं मृदा परीक्षण मार्गदर्शन।', en: 'Fertilizers, certified seeds, sprayer repair and soil testing support.' },
        details: { linkedServiceId: 'srv-601', mobileMasked: '******3219', consentGiven: 'true' },
      }),
      makeRecord({
        id: 'bz-lst-601',
        code: 'SRV-601',
        roleSlug: 'business',
        moduleSlug: 'listings',
        title: { hi: 'संजय कृषि सेवा केंद्र (सक्रिय सार्वजनिक सूची)', en: 'Sanjay Krishi Seva Kendra (Active Public Listing)' },
        subtitle: { hi: 'नागरिक पोर्टल /local-services पर दृश्यमान', en: 'Visible on Citizen Portal /local-services' },
        statusKey: 'VERIFIED',
        statusLabel: { hi: 'सत्यापित एवं सक्रिय', en: 'Verified & Live' },
        statusTone: 'completed',
        wardNumber: '03',
        category: { hi: 'कृषि सेवाएं', en: 'AGRI_SERVICES' },
        assigneeOrOwner: 'संजय साहू',
        updatedAt: '2026-04-12T10:00:00.000Z',
        summary: { hi: 'प्रातः 08:00 AM से रात्रि 07:30 PM तक नागरिक संपर्क हेतु उपलब्ध।', en: 'Available daily 08:00 AM – 07:30 PM for village farmers.' },
        details: { serviceId: 'srv-601', hours: '08:00 AM - 07:30 PM', isAvailable: 'true' },
      }),
      makeRecord({
        id: 'bz-lst-605',
        code: 'SRV-605',
        roleSlug: 'business',
        moduleSlug: 'listings',
        title: { hi: 'किसान ट्रैक्टर एवं थ्रेशर बुकिंग सूची', en: 'Kisan Tractor & Thresher Booking Listing' },
        subtitle: { hi: 'सचिव द्वारा सत्यापन प्रक्रियाधीन', en: 'Verification in progress with Sachiv' },
        statusKey: 'PENDING_VERIFICATION',
        statusLabel: { hi: 'सत्यापन लंबित', en: 'Pending Verification' },
        statusTone: 'pending',
        wardNumber: '07',
        category: { hi: 'ट्रैक्टर सेवा', en: 'TRACTOR' },
        assigneeOrOwner: 'हेमंत चौधरी',
        updatedAt: '2026-04-14T09:15:00.000Z',
        summary: { hi: 'जुताई व बुवाई कार्य हेतु सीजनल ट्रैक्टर किराया सूची।', en: 'Seasonal tractor booking listing for tilling and sowing.' },
        details: { serviceId: 'srv-605', hours: '06:00 AM - 06:00 PM', isAvailable: 'false' },
      }),
      makeRecord({
        id: 'bz-hrs-01',
        code: 'HRS-601',
        roleSlug: 'business',
        moduleSlug: 'hours',
        title: { hi: 'कार्य समय एवं साप्ताहिक अवकाश अनुसूची', en: 'Working Hours & Holiday Schedule' },
        subtitle: { hi: 'सोम–शनि: 08:00 AM – 07:30 PM | रविवार: प्रातः 09:00 – 01:00', en: 'Mon–Sat: 08:00 AM – 07:30 PM | Sun: 09:00 AM – 01:00 PM' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'अद्यतन', en: 'Active' },
        statusTone: 'info',
        wardNumber: '03',
        category: { hi: 'कार्य समय', en: 'Business Hours' },
        assigneeOrOwner: 'संजय साहू',
        updatedAt: '2026-04-10T11:00:00.000Z',
        summary: { hi: 'अमावस्या एवं राष्ट्रीय अवकाश पर दुकान बंद सूचना स्वचालित दिखेगी।', en: 'Public holiday closure notes appear automatically on Citizen card.' },
        details: { weekdayHours: '08:00 AM - 07:30 PM', holidayNote: 'रामनवमी व रविवार दोपहर बंद' },
      }),
      makeRecord({
        id: 'bz-ver-01',
        code: 'VER-601',
        roleSlug: 'business',
        moduleSlug: 'verification',
        title: { hi: 'दुकान गुमास्ता / जीएसटी एवं पहचान सत्यापन', en: 'Shop License & Identity Verification Status' },
        subtitle: { hi: 'सचिव कार्यालय द्वारा अनुमोदित एवं प्रमाणित', en: 'Approved and verified by Sachiv desk' },
        statusKey: 'VERIFIED',
        statusLabel: { hi: 'पूर्ण सत्यापित', en: 'Verified' },
        statusTone: 'completed',
        wardNumber: '03',
        category: { hi: 'सत्यापन प्रमाण', en: 'Verification' },
        assigneeOrOwner: 'राजेश शर्मा (सचिव)',
        updatedAt: '2026-04-05T15:30:00.000Z',
        evidenceLabel: 'sample-project-brief.pdf',
        summary: { hi: 'आपका व्यवसाय नागरिक स्थानीय सेवा निर्देशिका में सत्यापित बैज सहित दिख रहा है।', en: 'Verified badge live on the public Citizen Local Services directory.' },
        details: { verifiedBy: 'राजेश शर्मा', certificateNo: 'GP-BIZ-2026-014' },
      }),
      makeRecord({
        id: 'bz-upd-01',
        code: 'UPD-605',
        roleSlug: 'business',
        moduleSlug: 'updates',
        title: { hi: 'दुकान पता एवं दर-सूची अद्यतन अनुरोध', en: 'Address & Service Fee Update Submission' },
        subtitle: { hi: 'संशोधित विवरण पुनः सत्यापन हेतु सचिव को भेजें', en: 'Edit details and resubmit for verification' },
        statusKey: 'EDITABLE',
        statusLabel: { hi: 'अद्यतन योग्य', en: 'Ready to Update' },
        statusTone: 'info',
        wardNumber: '03',
        category: { hi: 'विवरण सुधार', en: 'Updates' },
        assigneeOrOwner: 'संजय साहू',
        updatedAt: '2026-04-14T11:45:00.000Z',
        summary: { hi: 'खरीफ सीजन हेतु नवीन स्प्रे पंप मरम्मत शुल्क अद्यतन करें।', en: 'Update seasonal sprayer repair rates & alternate mobile display.' },
        details: { serviceId: 'srv-601', changeSummary: 'खरीफ बीज स्टॉक उपलब्ध जोड़ा गया' },
      }),
    ],

    admin: [
      makeRecord({
        id: 'ad-usr-01',
        code: 'USR-SACHIV-001',
        roleSlug: 'admin',
        moduleSlug: 'users',
        title: { hi: 'राजेश शर्मा (ग्राम पंचायत सचिव)', en: 'Rajesh Sharma (Gram Panchayat Sachiv)' },
        subtitle: { hi: 'आमंत्रण कोड INV-SACHIV-2026 • अंतिम लॉगिन आज', en: 'Code INV-SACHIV-2026 • Last login today' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'सक्रिय', en: 'Active' },
        statusTone: 'completed',
        wardNumber: 'ALL',
        category: { hi: 'अधिकारी खाता', en: 'Official Account' },
        assigneeOrOwner: 'राजेश शर्मा',
        updatedAt: '2026-04-15T09:00:00.000Z',
        summary: { hi: 'आधिकारिक अभिलेख, शिकायत व व्यवसाय सत्यापन भूमिका सक्रिय।', en: 'Official records, grievance routing & business verify privileges active.' },
        details: { role: USER_ROLES.SACHIV, activeSessions: '1', accountStatus: 'ACTIVE' },
      }),
      makeRecord({
        id: 'ad-usr-02',
        code: 'USR-PANCH-07',
        roleSlug: 'admin',
        moduleSlug: 'users',
        title: { hi: 'दिलीप बिसेन (वार्ड पंच 07)', en: 'Dilip Bisen (Ward Panch 07)' },
        subtitle: { hi: 'वार्ड 07 सीमित कार्यक्षेत्र • सत्र सक्रिय', en: 'Ward 07 scoped workspace • Session active' },
        statusKey: 'ACTIVE',
        statusLabel: { hi: 'सक्रिय', en: 'Active' },
        statusTone: 'completed',
        wardNumber: '07',
        category: { hi: 'वार्ड प्रतिनिधि', en: 'Ward Rep' },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: '2026-04-14T18:20:00.000Z',
        summary: { hi: 'केवल वार्ड 07 शिकायत व प्रस्ताव पहुँच सक्षम।', en: 'Ward 07 scoped complaint & proposal access enabled.' },
        details: { role: USER_ROLES.PANCH, activeSessions: '1', accountStatus: 'ACTIVE' },
      }),
      makeRecord({
        id: 'ad-usr-03',
        code: 'USR-BIZ-005',
        roleSlug: 'admin',
        moduleSlug: 'users',
        title: { hi: 'गीता ठाकरे (सत्यापन लंबित खाता)', en: 'Geeta Thakre (Pending Invitation Account)' },
        subtitle: { hi: 'कोड INV-PENDING-2026 • दस्तावेज़ अनुमोदन शेष', en: 'Code INV-PENDING-2026 • Awaiting verification' },
        statusKey: 'PENDING',
        statusLabel: { hi: 'लंबित', en: 'Pending' },
        statusTone: 'pending',
        wardNumber: '08',
        category: { hi: 'लंबित खाता', en: 'Pending Account' },
        assigneeOrOwner: 'गीता ठाकरे',
        updatedAt: '2026-04-13T10:15:00.000Z',
        summary: { hi: 'नियुक्ति प्रमाण पत्र सत्यापन के पश्चात सक्रिय किया जाएगा।', en: 'Awaiting appointment letter verification before portal activation.' },
        details: { role: USER_ROLES.PANCH, activeSessions: '0', accountStatus: 'PENDING' },
      }),
      makeRecord({
        id: 'ad-ntf-01',
        code: 'TPL-OTP-01',
        roleSlug: 'admin',
        moduleSlug: 'notifications',
        title: { hi: 'शिकायत अद्यतन एवं ग्राम सभा टेम्पलेट नियम', en: 'Complaint SLA & Gram Sabha Notification Templates' },
        subtitle: { hi: 'हिंदी-प्रथम एवं अंग्रेजी द्विभाषी टेम्पलेट सक्रिय', en: 'Hindi-first & English bilingual alert templates active' },
        statusKey: 'ENABLED',
        statusLabel: { hi: 'टेम्पलेट सक्रिय', en: 'Enabled' },
        statusTone: 'approved',
        wardNumber: 'ALL',
        category: { hi: 'सूचना टेम्पलेट', en: 'Alert Template' },
        assigneeOrOwner: 'TAVQEN Platform Admin',
        updatedAt: '2026-04-11T12:00:00.000Z',
        summary: { hi: 'डमी मोड में सुरक्षित इन-ऐप एवं वेब सूचना पूर्वावलोकन।', en: 'Mock-safe in-app notification template dispatch enabled.' },
        details: { channel: 'In-App Banner', deliveryRate: '100% Mock' },
      }),
      makeRecord({
        id: 'ad-sup-01',
        code: 'SUP-2026-08',
        roleSlug: 'admin',
        moduleSlug: 'support',
        title: { hi: 'टिकट #08 — मेट मोबाइल स्क्रीन ऑफलाइन सिंक सहायता', en: 'Ticket #08 — Mate Mobile Low-Bandwidth Assist' },
        subtitle: { hi: 'अनीता मरकाम (मेट) द्वारा दर्ज सहायता अनुरोध', en: 'Submitted by Anita Markam (Mate)' },
        statusKey: 'IN_PROGRESS',
        statusLabel: { hi: 'सहायता जारी', en: 'In Progress' },
        statusTone: 'inProgress',
        wardNumber: '09',
        category: { hi: 'सहायता टिकट', en: 'Support Ticket' },
        assigneeOrOwner: 'TAVQEN Support L1',
        updatedAt: '2026-04-14T16:10:00.000Z',
        priority: 'HIGH',
        summary: { hi: 'कम इंटरनेट गति वाले 2G/3G क्षेत्र में मस्टर शीट ड्राफ्ट सेविंग मार्गदर्शन।', en: 'Guidance on low-bandwidth draft retention for Muster sheet marking.' },
        details: { requesterRole: 'MATE', slaRemaining: '18h' },
      }),
      makeRecord({
        id: 'ad-acc-01',
        code: 'REV-Q2-01',
        roleSlug: 'admin',
        moduleSlug: 'access-review',
        title: { hi: 'निष्क्रिय सत्र समीक्षा — पूर्व सहायक प्रविष्टि खाता (45 दिन निष्क्रिय)', en: 'Stale Session Review — Legacy Data Entry Account (45d inactive)' },
        subtitle: { hi: 'तिमाही सुरक्षा एवं न्यूनतम विशेषाधिकार जांच', en: 'Quarterly least-privilege security access review' },
        statusKey: 'REVIEW_DUE',
        statusLabel: { hi: 'समीक्षा आवश्यक', en: 'Review Due' },
        statusTone: 'returned',
        wardNumber: 'ALL',
        category: { hi: 'पहुंच समीक्षा', en: 'Access Review' },
        assigneeOrOwner: 'TAVQEN Security Desk',
        updatedAt: '2026-04-14T11:00:00.000Z',
        priority: 'HIGH',
        summary: { hi: '45 दिनों से निष्क्रिय आमंत्रण टोकन को निरस्त या नवीनीकृत करें।', en: 'Revoke or renew unused invitation access token inactive for 45 days.' },
        details: { staleDays: '45', lastIpMasked: 'Mock-Local' },
      }),
    ],
  };
}

function createInitialAttendance(): AttendanceSheetEntry[] {
  return [
    {
      id: 'att-01',
      workerId: 'gr-wrk-01',
      workerName: 'कविता मसराम',
      jobCardNo: 'MP-42-008-091',
      wardNumber: '09',
      workName: { hi: 'वार्ड 09 नहर मेड़ बंधान', en: 'Ward 09 Canal Bunding' },
      date: '2026-04-15',
      present: true,
      flaggedMissing: false,
      verificationStatus: 'SUBMITTED',
      mateNote: 'सुबह 07:35 बजे उपस्थित',
    },
    {
      id: 'att-02',
      workerId: 'wrk-02',
      workerName: 'रमेश धुर्वे',
      jobCardNo: 'MP-42-008-094',
      wardNumber: '09',
      workName: { hi: 'वार्ड 09 नहर मेड़ बंधान', en: 'Ward 09 Canal Bunding' },
      date: '2026-04-15',
      present: true,
      flaggedMissing: false,
      verificationStatus: 'SUBMITTED',
      mateNote: 'मापन कार्य पूर्ण',
    },
    {
      id: 'att-03',
      workerId: 'gr-wrk-02',
      workerName: 'हरिओम गोंड',
      jobCardNo: 'MP-42-008-104',
      wardNumber: '10',
      workName: { hi: 'वार्ड 09 नहर मेड़ बंधान', en: 'Ward 09 Canal Bunding' },
      date: '2026-04-15',
      present: false,
      flaggedMissing: true,
      verificationStatus: 'RETURNED',
      mateNote: 'जॉब कार्ड कॉपी अद्यतन हेतु चिह्नित',
      grsRemark: 'बैंक IFSC एवं जॉब कार्ड अंतिम अंक सत्यापित कर पुनः भेजें।',
    },
    {
      id: 'att-04',
      workerId: 'wrk-04',
      workerName: 'सुमित्रा बाई धुर्वे',
      jobCardNo: 'MP-42-008-118',
      wardNumber: '09',
      workName: { hi: 'वार्ड 09 नहर मेड़ बंधान', en: 'Ward 09 Canal Bunding' },
      date: '2026-04-15',
      present: true,
      flaggedMissing: false,
      verificationStatus: 'VERIFIED',
      mateNote: 'पूर्ण दिवस कार्य',
      grsRemark: 'GRS द्वारा सत्यापित',
    },
  ];
}

function createInitialRouteStops(): KotwarRouteStopItem[] {
  return [
    {
      id: 'stop-1',
      order: 1,
      wardNumber: '01',
      locationName: { hi: 'पंचायत चौक व मुख्य बाजार', en: 'Panchayat Chowk & Main Market' },
      deliveryCount: 18,
      status: 'COMPLETED',
      note: 'मुनादी व 18 सूचना पर्चे पूर्ण',
    },
    {
      id: 'stop-2',
      order: 2,
      wardNumber: '02',
      locationName: { hi: 'चौपाल मार्ग व प्राथमिक शाला बस्ती', en: 'Chaupal Road & School Basti' },
      deliveryCount: 14,
      status: 'COMPLETED',
      note: 'सूचना पट्ट फोटो प्रमाण अपलोड',
    },
    {
      id: 'stop-3',
      order: 3,
      wardNumber: '04',
      locationName: { hi: 'नल-जल टंकी मोहल्ला (वार्ड 04)', en: 'Water Tank Mohalla (Ward 04)' },
      deliveryCount: 24,
      status: 'IN_PROGRESS',
      note: 'वितरण प्रगति पर',
    },
    {
      id: 'stop-4',
      order: 4,
      wardNumber: '05',
      locationName: { hi: 'पश्चिमी टोला (वार्ड 05 पुनः भ्रमण)', en: 'West Tola (Ward 05 Revisit)' },
      deliveryCount: 12,
      status: 'PENDING',
      note: 'शाम 5:30 बजे निर्धारित',
    },
  ];
}

function createInitialAdminPermissions(): AdminRolePermissionRow[] {
  const allPerms = Object.values(PERMISSIONS);
  return Object.values(USER_ROLES).map((role) => {
    const allowed = new Set<Permission>(ROLE_PERMISSIONS[role] ?? []);
    const permMap: Record<string, boolean> = {};
    for (const perm of allPerms) {
      permMap[perm] = allowed.has(perm);
    }
    const meta = PORTAL_ROLE_METADATA[
      Object.keys(PORTAL_ROLE_METADATA).find(
        (key) => PORTAL_ROLE_METADATA[key as PortalRoleSlug].role === role,
      ) as PortalRoleSlug
    ];
    return {
      role,
      roleLabel:
        role === USER_ROLES.CITIZEN
          ? { hi: 'नागरिक', en: 'Citizen' }
          : role === USER_ROLES.SARPANCH
            ? { hi: 'सरपंच', en: 'Sarpanch' }
            : meta?.title ?? { hi: role, en: role },
      permissions: permMap,
    };
  });
}

function createInitialAdminModules(): AdminModuleToggleItem[] {
  return [
    { id: 'mod-complaints', moduleKey: 'complaints', label: { hi: 'शिकायत निवारण प्रणाली', en: 'Grievance Redressal' }, enabledForCitizen: true, enabledForOfficials: true },
    { id: 'mod-notices', moduleKey: 'notices', label: { hi: 'डिजिटल सूचना पटल', en: 'Digital Notice Board' }, enabledForCitizen: true, enabledForOfficials: true },
    { id: 'mod-gram-sabha', moduleKey: 'gramSabha', label: { hi: 'ग्राम सभा एवं सुझाव', en: 'Gram Sabha & Suggestions' }, dependsOn: 'notices', enabledForCitizen: true, enabledForOfficials: true },
    { id: 'mod-schemes', moduleKey: 'schemes', label: { hi: 'सरकारी योजना निर्देशिका', en: 'Government Schemes' }, enabledForCitizen: true, enabledForOfficials: true },
    { id: 'mod-services', moduleKey: 'localServices', label: { hi: 'स्थानीय व्यवसाय सेवाएं', en: 'Local Business Directory' }, dependsOn: 'complaints', enabledForCitizen: true, enabledForOfficials: true },
    { id: 'mod-mgnrega', moduleKey: 'mgnrega', label: { hi: 'मनरेगा (GRS + मेट) समन्वय', en: 'MGNREGA (GRS + Mate)' }, enabledForCitizen: false, enabledForOfficials: true },
  ];
}

function createInitialNotifications(): PortalNotificationItem[] {
  return [
    {
      id: 'p-ntf-1',
      roleSlug: 'sachiv',
      title: { hi: 'नवीन व्यवसाय सत्यापन अनुरोध', en: 'New Business Verification Request' },
      message: { hi: 'हेमंत चौधरी (किसान ट्रैक्टर सेवा) नागरिक निर्देशिका अनुमोदन हेतु प्रतीक्षारत।', en: 'Hemant Choudhary submitted Kisan Tractor listing for Citizen directory approval.' },
      category: 'ACTION',
      createdAt: '2026-04-15T08:40:00.000Z',
      isRead: false,
      targetHref: '/sachiv/services',
    },
    {
      id: 'p-ntf-2',
      roleSlug: 'sachiv',
      title: { hi: 'सहायक सचिव से ड्राफ्ट सूचना प्राप्त', en: 'Notice Draft Received from Sahayak Sachiv' },
      message: { hi: 'खरीफ बीज वितरण सूचना प्रकाशन अनुमोदन के लिए कतार में है।', en: 'Kharif Seed Registration Notice draft is queued for publishing.' },
      category: 'WORKFLOW',
      createdAt: '2026-04-14T14:20:00.000Z',
      isRead: false,
      targetHref: '/sachiv/notices',
    },
    {
      id: 'p-ntf-3',
      roleSlug: 'up-sarpanch',
      title: { hi: 'सरपंच द्वारा कार्य सौंपा गया', en: 'Task Delegated by Sarpanch' },
      message: { hi: 'वार्ड 05 व 06 पेयजल हैंडपंप स्थल निरीक्षण 18 अप्रैल तक पूर्ण करें।', en: 'Complete Ward 05 & 06 handpump inspection by 18 April.' },
      category: 'ACTION',
      createdAt: '2026-04-14T11:00:00.000Z',
      isRead: false,
      targetHref: '/up-sarpanch/tasks',
    },
    {
      id: 'p-ntf-4',
      roleSlug: 'sahayak-sachiv',
      title: { hi: 'संशोधन कतार में 1 प्रपत्र वापस', en: '1 Form Returned in Revision Queue' },
      message: { hi: 'बीपीएल आवास सर्वे प्रपत्र #22 खसरा विवरण सुधार कर पुनः भेजें।', en: 'Update plot survey details on Form #22 and resubmit to Sachiv.' },
      category: 'ALERT',
      createdAt: '2026-04-14T15:45:00.000Z',
      isRead: false,
      targetHref: '/sahayak-sachiv/revisions',
    },
    {
      id: 'p-ntf-5',
      roleSlug: 'panch',
      title: { hi: 'वार्ड 07 नई नागरिक शिकायत दर्ज', en: 'New Ward 07 Citizen Complaint' },
      message: { hi: 'कब्रिस्तान मार्ग जलभराव शिकायत पर प्रारंभिक फील्ड अवलोकन दर्ज करें।', en: 'Log initial field observation on Ward 07 waterlogging complaint.' },
      category: 'ACTION',
      createdAt: '2026-04-14T12:30:00.000Z',
      isRead: false,
      targetHref: '/panch/complaints',
    },
    {
      id: 'p-ntf-6',
      roleSlug: 'kotwar',
      title: { hi: '20 अप्रैल विशेष ग्राम सभा मुनादी अनुमोदित', en: '20 April Gram Sabha Announcement Approved' },
      message: { hi: 'सचिव द्वारा मुनादी पाठ स्वीकृत; आज शाम 4 क्षेत्रों में मुनादी करें।', en: 'Announcement text approved by Sachiv; schedule evening rounds.' },
      category: 'WORKFLOW',
      createdAt: '2026-04-15T08:15:00.000Z',
      isRead: false,
      targetHref: '/kotwar/announcements',
    },
    {
      id: 'p-ntf-7',
      roleSlug: 'grs',
      title: { hi: 'मेट अनीता मरकाम द्वारा मस्टर #44 उपस्थिति प्रेषित', en: 'Mate Submitted Muster #44 Attendance' },
      message: { hi: 'वार्ड 09 नहर मेड़ बंधान उपस्थिति शीट सत्यापन हेतु प्रतीक्षारत।', en: 'Ward 09 Canal Bunding attendance sheet awaits GRS verification.' },
      category: 'WORKFLOW',
      createdAt: '2026-04-15T08:50:00.000Z',
      isRead: false,
      targetHref: '/grs/attendance',
    },
    {
      id: 'p-ntf-8',
      roleSlug: 'mate',
      title: { hi: 'मस्टर #44 में 1 सुधार टिप्पणी प्राप्त', en: '1 Correction Note on Muster #44' },
      message: { hi: 'GRS ने हरिओम गोंड के जॉब कार्ड अंतिम अंक सत्यापन हेतु लौटाया है।', en: 'GRS returned Hariom Gond attendance entry for job card check.' },
      category: 'ALERT',
      createdAt: '2026-04-14T17:15:00.000Z',
      isRead: false,
      targetHref: '/mate/corrections',
    },
    {
      id: 'p-ntf-9',
      roleSlug: 'business',
      title: { hi: 'आपकी कृषि सेवा सूची नागरिक पोर्टल पर सक्रिय है', en: 'Your Agri Service Listing is Live on Citizen Portal' },
      message: { hi: 'संजय कृषि सेवा केंद्र सत्यापित बैज के साथ नागरिक देख सकते हैं।', en: 'Citizens can now view Sanjay Krishi Seva Kendra with verified badge.' },
      category: 'WORKFLOW',
      createdAt: '2026-04-12T10:15:00.000Z',
      isRead: false,
      targetHref: '/business/public-profile',
    },
    {
      id: 'p-ntf-10',
      roleSlug: 'admin',
      title: { hi: 'समीक्षा लंबित: 45 दिन निष्क्रिय खाता', en: 'Access Review Due: 45d Inactive Account' },
      message: { hi: 'त्रैमासिक सुरक्षा समीक्षा में 1 निष्क्रिय आमंत्रण चिह्नित।', en: '1 dormant invitation token flagged in quarterly security check.' },
      category: 'ALERT',
      createdAt: '2026-04-14T11:10:00.000Z',
      isRead: false,
      targetHref: '/admin/access-review',
    },
  ];
}

function createInitialProfiles(): Record<PortalRoleSlug, PortalProfileState> {
  const result = {} as Record<PortalRoleSlug, PortalProfileState>;
  (Object.keys(PORTAL_ROLE_METADATA) as PortalRoleSlug[]).forEach((slug) => {
    const meta = PORTAL_ROLE_METADATA[slug];
    const account = MOCK_ROLE_ACCOUNTS[meta.role];
    result[slug] = {
      roleSlug: slug,
      fullName: account.fullName,
      designation: meta.title,
      wardScope: meta.defaultScopeWard ?? account.wardNumber,
      mobileMasked: account.maskedMobile,
      email: `${slug}@gp-umarwada.demo`,
      officeHours: slug === 'kotwar' || slug === 'mate' ? '07:00 AM - 02:00 PM' : '10:30 AM - 05:00 PM',
      villageName: DEFAULT_VILLAGE.name,
      districtName: DEFAULT_VILLAGE.district,
      employeeOrRefCode: meta.demoInvitationCode ?? meta.demoAdminId ?? 'BIZ-SANJAY-2026',
      lastUpdatedAt: '2026-04-12T10:00:00.000Z',
    };
  });
  return result;
}

function createInitialSettings(): Record<PortalRoleSlug, PortalSettingsState> {
  const result = {} as Record<PortalRoleSlug, PortalSettingsState>;
  (Object.keys(PORTAL_ROLE_METADATA) as PortalRoleSlug[]).forEach((slug) => {
    result[slug] = {
      roleSlug: slug,
      defaultLocale: slug === 'admin' ? 'en' : 'hi',
      compactDensity: false,
      emailAlerts: true,
      smsAlerts: false,
      autoRefreshMinutes: 5,
    };
  });
  return result;
}

function createInitialCrossRoleDb(): CrossRolePortalDatabase {
  return {
    recordsByRole: createInitialRecords(),
    attendanceEntries: createInitialAttendance(),
    kotwarRouteStops: createInitialRouteStops(),
    adminPermissions: createInitialAdminPermissions(),
    adminModules: createInitialAdminModules(),
    villageConfig: {
      villageId: DEFAULT_VILLAGE.id,
      villageName: DEFAULT_VILLAGE.name,
      districtName: DEFAULT_VILLAGE.district,
      stateName: DEFAULT_VILLAGE.state,
      blockName: DEFAULT_VILLAGE.district,
      pincode: '481115',
      totalWards: 15,
      futureMultiVillageReady: true,
      activeTenantCode: 'MP-BLG-KIR-001',
    },
    auditLogs: [
      {
        id: 'aud-101',
        timestamp: '2026-04-15T09:10:00.000Z',
        actorName: 'राजेश शर्मा',
        actorRole: USER_ROLES.SACHIV,
        action: 'PUBLISH_NOTICE',
        target: 'NTC-2026-041',
        module: 'notices',
        result: 'SUCCESS',
      },
      {
        id: 'aud-102',
        timestamp: '2026-04-14T17:15:00.000Z',
        actorName: 'विनोद राहंगडाले',
        actorRole: USER_ROLES.GRS,
        action: 'RETURN_ATTENDANCE_ROW',
        target: 'att-03',
        module: 'attendance',
        result: 'SUCCESS',
      },
      {
        id: 'aud-103',
        timestamp: '2026-04-14T11:30:00.000Z',
        actorName: 'श्याम प्रसाद (Citizen)',
        actorRole: USER_ROLES.CITIZEN,
        action: 'ACCESS_ADMIN_ROUTE',
        target: '/admin/roles',
        module: 'security',
        result: 'DENIED',
      },
    ],
    notifications: createInitialNotifications(),
    activities: [
      {
        id: 'act-c1',
        roleSlug: 'sachiv',
        title: { hi: 'पेयजल समय-सारणी नागरिक पोर्टल पर प्रकाशित', en: 'Water schedule published to Citizen portal' },
        description: { hi: 'कोटवार श्यामलाल को 15 वार्डों में वितरण कार्य सौंपा गया।', en: 'Delivery assigned to Kotwar Shyamlal across 15 wards.' },
        actorName: 'राजेश शर्मा',
        timestamp: '2026-04-15T08:10:00.000Z',
        tone: 'completed',
      },
      {
        id: 'act-c2',
        roleSlug: 'mate',
        title: { hi: 'मस्टर #44 उपस्थिति GRS समीक्षा हेतु भेजी गई', en: 'Muster #44 attendance submitted for GRS review' },
        description: { hi: '18 में से 16 श्रमिक उपस्थित दर्ज।', en: '16 of 18 workers marked present on site.' },
        actorName: 'अनीता मरकाम',
        timestamp: '2026-04-15T08:50:00.000Z',
        tone: 'inProgress',
      },
      {
        id: 'act-c3',
        roleSlug: 'panch',
        title: { hi: 'वार्ड 07 सोलर लाइट प्रस्ताव तैयार', en: 'Ward 07 solar street light proposal drafted' },
        description: { hi: '20 अप्रैल ग्राम सभा कार्यसूची में जोड़ने हेतु तैयार।', en: 'Ready to include in 20 April Gram Sabha agenda.' },
        actorName: 'दिलीप बिसेन',
        timestamp: '2026-04-14T16:40:00.000Z',
        tone: 'info',
      },
    ],
    profiles: createInitialProfiles(),
    settings: createInitialSettings(),
  };
}

function stripDummyOperationalCrossRoleDb(
  state: CrossRolePortalDatabase,
): CrossRolePortalDatabase {
  const emptyRecords = Object.keys(state.recordsByRole).reduce(
    (acc, key) => {
      acc[key as PortalRoleSlug] = [];
      return acc;
    },
    {} as Record<PortalRoleSlug, PortalModuleRecord[]>,
  );

  return {
    ...state,
    recordsByRole: emptyRecords,
    attendanceEntries: [],
    kotwarRouteStops: [],
    auditLogs: [],
    notifications: [],
    activities: [],
  };
}

let currentCrossRoleDb: CrossRolePortalDatabase = stripDummyOperationalCrossRoleDb(
  createInitialCrossRoleDb(),
);

export async function hydrateCrossRoleMockDb(): Promise<CrossRolePortalDatabase> {
  const saved = await loadOperationalState<CrossRolePortalDatabase>(OPERATIONAL_KEYS.CROSS_ROLE_DB);
  if (saved && saved.recordsByRole && saved.settings) {
    currentCrossRoleDb = saved;
  } else {
    currentCrossRoleDb = stripDummyOperationalCrossRoleDb(createInitialCrossRoleDb());
    await saveOperationalState(OPERATIONAL_KEYS.CROSS_ROLE_DB, currentCrossRoleDb);
  }
  return currentCrossRoleDb;
}

export function persistCrossRoleMockDb(): void {
  void saveOperationalState(OPERATIONAL_KEYS.CROSS_ROLE_DB, currentCrossRoleDb);
}

export function getCrossRoleMockDb(): CrossRolePortalDatabase {
  return currentCrossRoleDb;
}

export function resetCrossRoleMockDb(includeTestFixtures = false): CrossRolePortalDatabase {
  currentCrossRoleDb = includeTestFixtures
    ? createInitialCrossRoleDb()
    : stripDummyOperationalCrossRoleDb(createInitialCrossRoleDb());
  return currentCrossRoleDb;
}

export function getCombinedRecordsForRoleModule(
  roleSlug: PortalRoleSlug,
  moduleSlug: string,
): PortalModuleRecord[] {
  const db = getCrossRoleMockDb();
  const citizenDb = getMockDb();

  if (roleSlug === 'sachiv' && moduleSlug === 'complaints') {
    const syncedFromCitizen: PortalModuleRecord[] = citizenDb.complaints.map((c) => ({
      id: c.id,
      code: c.ticketNumber,
      roleSlug: 'sachiv',
      moduleSlug: 'complaints',
      title: { hi: `${c.ticketNumber} — ${c.title}`, en: `${c.ticketNumber} — ${c.title}` },
      subtitle: { hi: `${c.citizenName} • वार्ड ${c.wardNumber}`, en: `${c.citizenName} • Ward ${c.wardNumber}` },
      statusKey: c.status,
      statusLabel:
        c.status === 'RESOLVED' || c.status === 'CLOSED'
          ? { hi: 'निराकृत', en: 'Resolved' }
          : c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS'
            ? { hi: 'प्रगति पर', en: 'In Progress' }
            : { hi: 'कार्रवाई लंबित', en: 'Pending Action' },
      statusTone:
        c.status === 'RESOLVED' || c.status === 'CLOSED'
          ? 'completed'
          : c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS'
            ? 'inProgress'
            : 'pending',
      wardNumber: c.wardNumber,
      category: { hi: c.category, en: c.category },
      assigneeOrOwner: c.assignedDepartment?.hi ?? 'राजेश शर्मा (सचिव)',
      updatedAt: c.updatedAt,
      priority: c.status === 'REOPENED' || c.status === 'SUBMITTED' ? 'HIGH' : 'MEDIUM',
      summary: { hi: c.description, en: c.description },
      details: {
        ticketNumber: c.ticketNumber,
        citizenName: c.citizenName,
        wardNumber: c.wardNumber,
        location: c.locality ?? 'ग्राम पंचायत क्षेत्र',
        assignedTo: c.assignedDepartment?.hi ?? 'अनआवंटित',
      },
      timeline: c.statusTimeline.map((step, index) => ({
        id: `cmp-tl-${index}`,
        actor: c.citizenName,
        roleLabel: { hi: step.status, en: step.status },
        note: step.note ?? { hi: step.status, en: step.status },
        timestamp: step.timestamp,
      })),
    }));
    return syncedFromCitizen;
  }

  if (roleSlug === 'panch' && moduleSlug === 'complaints') {
    const ward07Citizens: PortalModuleRecord[] = citizenDb.complaints
      .filter((c) => c.wardNumber === '07')
      .map((c) => ({
        id: c.id,
        code: c.ticketNumber,
        roleSlug: 'panch',
        moduleSlug: 'complaints',
        title: { hi: `${c.ticketNumber} — ${c.title}`, en: `${c.ticketNumber} — ${c.title}` },
        subtitle: { hi: `${c.citizenName} • वार्ड 07`, en: `${c.citizenName} • Ward 07` },
        statusKey: c.status,
        statusLabel: { hi: c.status === 'RESOLVED' ? 'निराकृत' : 'वार्ड जांच', en: c.status === 'RESOLVED' ? 'Resolved' : 'Ward Check' },
        statusTone: c.status === 'RESOLVED' ? 'completed' : 'pending',
        wardNumber: '07',
        category: { hi: c.category, en: c.category },
        assigneeOrOwner: 'दिलीप बिसेन',
        updatedAt: c.updatedAt,
        summary: { hi: c.description, en: c.description },
        details: { ticketNumber: c.ticketNumber, citizenName: c.citizenName, location: c.locality ?? 'वार्ड 07' },
        timeline: [],
      }));
    const localPanch = db.recordsByRole.panch.filter((r) => r.moduleSlug === 'complaints');
    return [...localPanch, ...ward07Citizens];
  }

  return db.recordsByRole[roleSlug].filter((item) => item.moduleSlug === moduleSlug);
}

export function findRecordForRole(
  roleSlug: PortalRoleSlug,
  id: string,
): PortalModuleRecord | null {
  const db = getCrossRoleMockDb();
  const direct = db.recordsByRole[roleSlug].find((r) => r.id === id);
  if (direct) return direct;

  if (roleSlug === 'sachiv' || roleSlug === 'panch') {
    const fromComplaints = getCombinedRecordsForRoleModule(roleSlug, 'complaints').find(
      (r) => r.id === id,
    );
    if (fromComplaints) return fromComplaints;
  }
  return null;
}

export function syncCitizenAndSarpanchOnAction(action: {
  type:
    | 'ASSIGN_COMPLAINT'
    | 'RESOLVE_COMPLAINT'
    | 'PUBLISH_NOTICE'
    | 'APPROVE_BUSINESS'
    | 'RETURN_BUSINESS'
    | 'TOGGLE_BUSINESS_AVAILABILITY'
    | 'FORWARD_PROPOSAL'
    | 'LOG_FIELD_OBSERVATION'
    | 'ADD_PROJECT_PROGRESS';
  recordId: string;
  actorName: string;
  note: string;
  targetAssignee?: string;
}): void {
  const citizenDb = getMockDb();
  const sarpanchDb = getSarpanchMockDb();
  const nowIso = new Date().toISOString();

  if (action.type === 'ASSIGN_COMPLAINT' || action.type === 'RESOLVE_COMPLAINT') {
    const target = citizenDb.complaints.find((c) => c.id === action.recordId);
    if (target) {
      target.status = action.type === 'RESOLVE_COMPLAINT' ? 'RESOLVED' : 'ASSIGNED';
      target.assignedDepartment = {
        hi: action.targetAssignee ?? target.assignedDepartment?.hi ?? 'ग्राम पंचायत सचिव',
        en: action.targetAssignee ?? target.assignedDepartment?.en ?? 'Gram Panchayat Sachiv',
      };
      target.updatedAt = nowIso;
      target.statusTimeline.push({
        status: target.status,
        timestamp: nowIso,
        note: { hi: action.note, en: action.note },
      });
      citizenDb.notifications.unshift({
        id: `ntf-${Date.now()}`,
        userId: target.citizenId,
        title: {
          hi: `शिकायत ${target.ticketNumber} अद्यतन`,
          en: `Complaint ${target.ticketNumber} Updated`,
        },
        message: { hi: action.note, en: action.note },
        category: 'COMPLAINT',
        isRead: false,
        createdAt: nowIso,
        targetRoute: `/complaints/${target.id}`,
      });
    }
    const sarCmp = sarpanchDb.complaints.find((c) => c.id === action.recordId);
    if (sarCmp) {
      sarCmp.state = action.type === 'RESOLVE_COMPLAINT' ? 'RESOLVED' : 'IN_PROGRESS';
      sarCmp.slaDeadlineNote = { hi: action.note, en: action.note };
    }
  }

  if (action.type === 'PUBLISH_NOTICE') {
    const noticeId = `not-${Date.now()}`;
    citizenDb.notices.unshift({
      id: noticeId,
      title: { hi: action.note || 'नया ग्राम पंचायत आदेश', en: action.note || 'New Panchayat Notice' },
      summary: {
        hi: `${action.actorName} द्वारा डिजिटल सूचना पटल पर प्रकाशित।`,
        en: `Published to Digital Notice Board by ${action.actorName}.`,
      },
      body: {
        hi: `${action.note || 'पंचायत प्रशासन सूचना'} — ग्राम पंचायत उमरवाड़ा।`,
        en: `${action.note || 'Official Panchayat notice'} — Gram Panchayat Umarwada.`,
      },
      category: 'ANNOUNCEMENT',
      publishedAt: nowIso,
      issuedBy: { hi: action.actorName, en: action.actorName },
      isPinned: true,
      attachmentType: 'PDF',
      attachmentUrl: '/documents/sample-notice.pdf',
      attachmentName: 'official-notice.pdf',
    });
  }

  if (action.type === 'APPROVE_BUSINESS' || action.type === 'RETURN_BUSINESS') {
    const svc = citizenDb.services.find(
      (s) => s.id === action.recordId || action.recordId.includes(s.id.replace('srv-', '')),
    );
    if (svc) {
      svc.verificationStatus = action.type === 'APPROVE_BUSINESS' ? 'VERIFIED' : 'REJECTED';
      svc.isAvailable = action.type === 'APPROVE_BUSINESS';
    }
  }

  if (action.type === 'TOGGLE_BUSINESS_AVAILABILITY') {
    const svc = citizenDb.services.find((s) => s.id === action.recordId || action.recordId === 'bz-lst-601');
    if (svc) {
      svc.isAvailable = !svc.isAvailable;
    }
  }

  if (action.type === 'FORWARD_PROPOSAL') {
    sarpanchDb.approvals.unshift({
      id: `apv-${Date.now()}`,
      code: `PRP-W07-${Math.floor(10 + Math.random() * 89)}`,
      title: { hi: action.note || 'वार्ड 07 विकास प्रस्ताव', en: action.note || 'Ward 07 Development Proposal' },
      submittedBy: { hi: action.actorName, en: action.actorName },
      submittedDateLabel: { hi: 'आज', en: 'Today' },
      wardNumber: '07',
      amountLakhs: 0.85,
      amountFormatted: '₹85,000',
      durationDays: 21,
      category: 'INFRASTRUCTURE',
      priority: 'MEDIUM',
      status: 'PENDING',
      summary: {
        hi: 'वार्ड पंच दिलीप बिसेन द्वारा ग्राम सभा कार्यसूची हेतु प्रेषित।',
        en: 'Submitted by Ward 07 Panch for Gram Sabha agenda & Sarpanch review.',
      },
      assignedNote: { hi: 'सरपंच अनुमोदन कतार में', en: 'Queued for Sarpanch review' },
      documents: [],
      history: [],
    });
  }

  if (action.type === 'LOG_FIELD_OBSERVATION' || action.type === 'ADD_PROJECT_PROGRESS') {
    const prj = citizenDb.projects[0];
    if (prj && action.type === 'ADD_PROJECT_PROGRESS') {
      prj.progressPercent = Math.min(100, prj.progressPercent + 8);
    }
    const sarPrj = sarpanchDb.projects[0];
    if (sarPrj) {
      sarPrj.remarks.push({
        id: `rmk-${Date.now()}`,
        text: `${action.actorName}: ${action.note}`,
        createdAt: nowIso,
        kind: 'UPDATE_REQUEST',
      });
    }
  }
}

export function isPermissionActiveInAdminMatrix(role: UserRole, permission: Permission): boolean {
  const row = getCrossRoleMockDb().adminPermissions.find((item) => item.role === role);
  if (!row || row.permissions[permission] === undefined) {
    return (ROLE_PERMISSIONS[role] ?? []).includes(permission);
  }
  return Boolean(row.permissions[permission]);
}
