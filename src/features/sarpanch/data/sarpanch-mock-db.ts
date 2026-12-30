import {
  loadOperationalState,
  OPERATIONAL_KEYS,
  saveOperationalBackup,
  saveOperationalState,
} from '@/mocks/persistence/operational-persistence';
import type {
  SarpanchApprovalProposal,
  SarpanchBudgetAllocation,
  SarpanchBudgetHead,
  SarpanchComplaintItem,
  SarpanchExpenditureRecord,
  SarpanchGramSabhaMeeting,
  SarpanchMonthlyComplaintPoint,
  SarpanchNoticeReviewItem,
  SarpanchNotificationItem,
  SarpanchProfileState,
  SarpanchProjectItem,
  SarpanchReconciliationItem,
  SarpanchStaffUpdateItem,
  SarpanchTenderRecord,
  SarpanchWardSummary,
} from '../types';

export interface SarpanchMockDatabase {
  villageStats: {
    totalPopulation: number;
    openComplaints: number;
    pendingApprovals: number;
    activeWorks: number;
    overdueComplaints: number;
    totalBudgetLakhs: number;
    spentBudgetLakhs: number;
    remainingBudgetLakhs: number;
    utilizationPercent: number;
  };
  monthlyComplaints: SarpanchMonthlyComplaintPoint[];
  wards: SarpanchWardSummary[];
  staffUpdates: SarpanchStaffUpdateItem[];
  approvals: SarpanchApprovalProposal[];
  complaints: SarpanchComplaintItem[];
  projects: SarpanchProjectItem[];
  budgetHeads: SarpanchBudgetHead[];
  budgetAllocations: SarpanchBudgetAllocation[];
  tenders: SarpanchTenderRecord[];
  expenditures: SarpanchExpenditureRecord[];
  reconciliations: SarpanchReconciliationItem[];
  gramSabhaMeetings: SarpanchGramSabhaMeeting[];
  notices: SarpanchNoticeReviewItem[];
  notifications: SarpanchNotificationItem[];
  profile: SarpanchProfileState;
}

function createInitialSarpanchDb(): SarpanchMockDatabase {
  return {
    villageStats: {
      totalPopulation: 1,
      openComplaints: 24,
      pendingApprovals: 0,
      activeWorks: 6,
      overdueComplaints: 5,
      totalBudgetLakhs: 50,
      spentBudgetLakhs: 32.5,
      remainingBudgetLakhs: 17.5,
      utilizationPercent: 65,
    },
    monthlyComplaints: [
      {
        monthKey: 'jul',
        label: { hi: 'जुल', en: 'Jul' },
        open: 12,
        inProgress: 7,
        resolved: 18,
        overdue: 2,
      },
      {
        monthKey: 'aug',
        label: { hi: 'अग', en: 'Aug' },
        open: 19,
        inProgress: 9,
        resolved: 21,
        overdue: 3,
      },
      {
        monthKey: 'sep',
        label: { hi: 'सित', en: 'Sep' },
        open: 14,
        inProgress: 6,
        resolved: 24,
        overdue: 2,
      },
      {
        monthKey: 'oct',
        label: { hi: 'अक्तू', en: 'Oct' },
        open: 22,
        inProgress: 11,
        resolved: 26,
        overdue: 4,
      },
      {
        monthKey: 'nov',
        label: { hi: 'नव', en: 'Nov' },
        open: 17,
        inProgress: 8,
        resolved: 29,
        overdue: 3,
      },
      {
        monthKey: 'dec',
        label: { hi: 'दिस', en: 'Dec' },
        open: 24,
        inProgress: 10,
        resolved: 32,
        overdue: 5,
      },
    ],
    wards: [
      {
        wardNumber: '01',
        population: 540,
        representativeName: { hi: 'रामलाल पटेल (पंच)', en: 'Ramlal Patel (Panch)' },
        openComplaints: 2,
        overdueComplaints: 0,
        activeWorks: 1,
      },
      {
        wardNumber: '02',
        population: 520,
        representativeName: { hi: 'सविता बाई मरकाम (पंच)', en: 'Savita Bai Markam (Panch)' },
        openComplaints: 3,
        overdueComplaints: 1,
        activeWorks: 1,
      },
      {
        wardNumber: '03',
        population: 495,
        representativeName: { hi: 'मोहनलाल साहू (पंच)', en: 'Mohanlal Sahu (Panch)' },
        openComplaints: 2,
        overdueComplaints: 0,
        activeWorks: 1,
      },
      {
        wardNumber: '04',
        population: 610,
        representativeName: { hi: 'गीता देवी बघेल (पंच)', en: 'Geeta Devi Baghel (Panch)' },
        openComplaints: 4,
        overdueComplaints: 2,
        activeWorks: 2,
      },
      {
        wardNumber: '05',
        population: 530,
        representativeName: { hi: 'महेश वर्मा (उप-सरपंच)', en: 'Mahesh Verma (Up-Sarpanch)' },
        openComplaints: 3,
        overdueComplaints: 1,
        activeWorks: 1,
      },
      {
        wardNumber: '06',
        population: 515,
        representativeName: { hi: 'कविता उइके (पंच)', en: 'Kavita Uikey (Panch)' },
        openComplaints: 2,
        overdueComplaints: 0,
        activeWorks: 0,
      },
      {
        wardNumber: '07',
        population: 525,
        representativeName: { hi: 'दिलीप बिसेन (पंच)', en: 'Dilip Bisen (Panch)' },
        openComplaints: 3,
        overdueComplaints: 1,
        activeWorks: 1,
      },
      {
        wardNumber: '08',
        population: 515,
        representativeName: { hi: 'अशोक धुर्वे (पंच)', en: 'Ashok Dhurve (Panch)' },
        openComplaints: 2,
        overdueComplaints: 0,
        activeWorks: 1,
      },
    ],
    staffUpdates: [
      {
        id: 'upd-1',
        wardNumber: '04',
        title: { hi: 'निरीक्षण पूरा हुआ', en: 'Inspection Completed' },
        subtitle: { hi: 'नाली की सफाई · 16 दिसंबर', en: 'Drain cleaning · 16 Dec' },
        statusLabel: { hi: 'दर्ज', en: 'Logged' },
        tone: 'approved',
      },
      {
        id: 'upd-2',
        wardNumber: '04',
        title: { hi: 'मरम्मत दल को सूचना भेजी', en: 'Repair team notified' },
        subtitle: { hi: 'हैंडपंप · 15 दिसंबर', en: 'Handpump · 15 Dec' },
        statusLabel: { hi: 'उत्तर बाकी', en: 'Reply Pending' },
        tone: 'pending',
      },
    ],
    approvals: [
      {
        id: 'PR-026',
        code: 'PR-026',
        title: { hi: 'वार्ड 04 में नाली निर्माण', en: 'Drain Construction in Ward 04' },
        submittedBy: { hi: 'सचिव', en: 'Sachiv' },
        submittedDateLabel: { hi: '15 दिसंबर 2026', en: '15 Dec 2026' },
        wardNumber: '04',
        amountLakhs: 2.4,
        amountFormatted: '₹2,40,000',
        durationDays: 30,
        category: 'DRAINAGE',
        priority: 'HIGH',
        status: 'PENDING',
        summary: {
          hi: 'बारिश में जलभराव रोकने के लिए स्कूल से मुख्य सड़क तक 120 मीटर पक्की नाली का प्रस्ताव है।',
          en: 'Proposal for 120m paved drainage line from school to main road to prevent monsoon waterlogging.',
        },
        assignedNote: {
          hi: 'निर्णय से पहले लागत अनुमान और अधिकार पत्र जाँचें।',
          en: 'Verify cost estimate and authorization letter before approval.',
        },
        documents: [
          {
            id: 'doc-1',
            title: { hi: 'लागत अनुमान', en: 'Cost Estimate' },
            fileType: 'PDF',
            sizeLabel: 'PDF · 320 KB',
            url: '/documents/sample-notice.pdf',
          },
          {
            id: 'doc-2',
            title: { hi: 'स्थल का नक्शा', en: 'Site Map' },
            fileType: 'PDF',
            sizeLabel: 'PDF · 185 KB',
            url: '/documents/sample-notice.pdf',
          },
          {
            id: 'doc-3',
            title: { hi: 'निर्णय का अधिकार पत्र', en: 'Decision Authorization' },
            fileType: 'PDF',
            sizeLabel: 'PDF · 94 KB',
            url: '/documents/sample-notice.pdf',
          },
        ],
        history: [
          {
            id: 'h-1',
            title: { hi: 'सचिव ने प्रस्ताव भेजा', en: 'Submitted by Sachiv' },
            timestampLabel: { hi: '15 दिसंबर · दोपहर 2 बजे', en: '15 Dec · 2:00 PM' },
            statusLabel: { hi: 'प्राप्त', en: 'Received' },
            tone: 'info',
          },
        ],
      },
      {
        id: 'PR-025',
        code: 'PR-025',
        title: { hi: 'विद्यालय की छत की मरम्मत', en: 'School Roof Repair' },
        submittedBy: { hi: 'सचिव', en: 'Sachiv' },
        submittedDateLabel: { hi: '14 दिसंबर 2026', en: '14 Dec 2026' },
        wardNumber: '02',
        amountLakhs: 0.85,
        amountFormatted: '₹85,000',
        durationDays: 18,
        category: 'INFRASTRUCTURE',
        priority: 'HIGH',
        status: 'PENDING',
        summary: {
          hi: 'प्राथमिक विद्यालय के दो कक्षों की छत वाटरप्रूफिंग एवं प्लास्टर मरम्मत कार्य।',
          en: 'Roof waterproofing and plaster repair work for two primary school classrooms.',
        },
        assignedNote: {
          hi: 'शाला प्रबंधन समिति की पुष्टि संलग्न है।',
          en: 'School Management Committee endorsement attached.',
        },
        documents: [
          {
            id: 'doc-25-1',
            title: { hi: 'तकनीकी प्राक्कलन', en: 'Technical Estimate' },
            fileType: 'PDF',
            sizeLabel: 'PDF · 240 KB',
            url: '/documents/sample-notice.pdf',
          },
        ],
        history: [
          {
            id: 'h-25-1',
            title: { hi: 'सचिव ने प्रस्ताव भेजा', en: 'Submitted by Sachiv' },
            timestampLabel: { hi: '14 दिसंबर · सुबह 11 बजे', en: '14 Dec · 11:00 AM' },
            statusLabel: { hi: 'प्राप्त', en: 'Received' },
            tone: 'info',
          },
        ],
      },
      {
        id: 'PR-024',
        code: 'PR-024',
        title: { hi: 'सौर लाइट की खरीद', en: 'Solar Street Light Procurement' },
        submittedBy: { hi: 'सचिव', en: 'Sachiv' },
        submittedDateLabel: { hi: '12 दिसंबर 2026', en: '12 Dec 2026' },
        wardNumber: '07',
        amountLakhs: 1.2,
        amountFormatted: '₹1,20,000',
        durationDays: 20,
        category: 'LIGHTING',
        priority: 'MEDIUM',
        status: 'PENDING',
        summary: {
          hi: 'प्रमुख चौराहों पर 12 एलईडी सोलर स्ट्रीट लाइट स्थापना एवं 3-वर्षीय वारंटी।',
          en: 'Installation of 12 LED solar street lights at main junctions with 3-year warranty.',
        },
        assignedNote: {
          hi: 'निविदा तुलनात्मक पत्रक जाँच के लिए उपलब्ध है।',
          en: 'Quotation comparison sheet available for verification.',
        },
        documents: [
          {
            id: 'doc-24-1',
            title: { hi: 'कोटेशन तुलना', en: 'Quotation Comparison' },
            fileType: 'PDF',
            sizeLabel: 'PDF · 210 KB',
            url: '/documents/sample-notice.pdf',
          },
        ],
        history: [
          {
            id: 'h-24-1',
            title: { hi: 'सचिव ने प्रस्ताव भेजा', en: 'Submitted by Sachiv' },
            timestampLabel: { hi: '12 दिसंबर · शाम 4 बजे', en: '12 Dec · 4:00 PM' },
            statusLabel: { hi: 'प्राप्त', en: 'Received' },
            tone: 'info',
          },
        ],
      },
      {
        id: 'PR-023',
        code: 'PR-023',
        title: { hi: 'पुस्तकालय की अलमारी', en: 'Panchayat Library Almirahs' },
        submittedBy: { hi: 'सहायक सचिव', en: 'Sahayak Sachiv' },
        submittedDateLabel: { hi: '10 दिसंबर 2026', en: '10 Dec 2026' },
        wardNumber: '01',
        amountLakhs: 0.18,
        amountFormatted: '₹18,000',
        durationDays: 10,
        category: 'EQUIPMENT',
        priority: 'LOW',
        status: 'PENDING',
        summary: {
          hi: 'ग्राम पुस्तकालय कक्ष हेतु 2 स्टील पुस्तक अलमारियों का क्रय प्रस्ताव।',
          en: 'Procurement of 2 steel bookshelves for the village reading hall.',
        },
        assignedNote: {
          hi: 'वार्षिक कार्यालय मद से प्रस्तावित।',
          en: 'Proposed under annual office supplies head.',
        },
        documents: [],
        history: [],
      },
      {
        id: 'PR-022',
        code: 'PR-022',
        title: { hi: 'कचरा संग्रह गाड़ी', en: 'Door-to-Door Waste Collection Cart' },
        submittedBy: { hi: 'सचिव', en: 'Sachiv' },
        submittedDateLabel: { hi: '08 दिसंबर 2026', en: '08 Dec 2026' },
        wardNumber: '08',
        amountLakhs: 0.65,
        amountFormatted: '₹65,000',
        durationDays: 15,
        category: 'SANITATION',
        priority: 'MEDIUM',
        status: 'PENDING',
        summary: {
          hi: 'स्वच्छता अभियान अंतर्गत दो अतिरिक्त ई-रिक्शा ठेला मरम्मत व टायर क्रय।',
          en: 'Additional sanitation collection cart and battery maintenance under Swachhata drive.',
        },
        assignedNote: { hi: 'स्वच्छता समिति अनुशंसित।', en: 'Recommended by Sanitation Committee.' },
        documents: [],
        history: [],
      },
      {
        id: 'PR-021',
        code: 'PR-021',
        title: { hi: 'आंगनवाड़ी पेयजल टंकी', en: 'Anganwadi Drinking Water Tank' },
        submittedBy: { hi: 'सचिव', en: 'Sachiv' },
        submittedDateLabel: { hi: '04 दिसंबर 2026', en: '04 Dec 2026' },
        wardNumber: '04',
        amountLakhs: 0.42,
        amountFormatted: '₹42,000',
        durationDays: 12,
        category: 'INFRASTRUCTURE',
        priority: 'MEDIUM',
        status: 'APPROVED',
        summary: {
          hi: 'आंगनवाड़ी केंद्र क्रमांक 2 पर 1000 लीटर ओवरहेड टैंक स्थापना।',
          en: '1000L overhead water storage tank at Anganwadi Center 02.',
        },
        assignedNote: { hi: 'सरपंच द्वारा स्वीकृत।', en: 'Approved by Sarpanch.' },
        documents: [],
        history: [],
      },
      {
        id: 'PR-020',
        code: 'PR-020',
        title: { hi: 'बाजार चौक बेंच स्थापना', en: 'Market Chowk Benches' },
        submittedBy: { hi: 'सचिव', en: 'Sachiv' },
        submittedDateLabel: { hi: '01 दिसंबर 2026', en: '01 Dec 2026' },
        wardNumber: '01',
        amountLakhs: 0.35,
        amountFormatted: '₹35,000',
        durationDays: 14,
        category: 'INFRASTRUCTURE',
        priority: 'LOW',
        status: 'RETURNED',
        summary: {
          hi: 'वरिष्ठ नागरिकों हेतु सामुदायिक विश्राम बेंच प्रस्ताव।',
          en: 'Public seating benches for elderly visitors at market plaza.',
        },
        assignedNote: {
          hi: 'सही स्थान चिह्नित कर पुनः भेजें।',
          en: 'Mark exact locations and resubmit.',
        },
        documents: [],
        history: [],
        lastRemarks: 'कृपया स्थल मानचित्र संलग्न करें।',
      },
    ],
    complaints: [
      {
        id: 'CMP-105',
        ticketNumber: 'CMP-105',
        title: { hi: 'हैंडपंप से पानी नहीं आ रहा', en: 'Handpump Not Supplying Water' },
        wardNumber: '04',
        category: { hi: 'जल आपूर्ति', en: 'Water Supply' },
        daysOpen: 6,
        priority: 'HIGH',
        state: 'OVERDUE',
        isConfidential: true,
        slaDeadlineNote: {
          hi: 'समय सीमा 15 दिसंबर को समाप्त हुई। सचिव का जवाब बाकी है।',
          en: 'SLA deadline ended 15 Dec. Sachiv response pending.',
        },
        description: {
          hi: 'प्राथमिक विद्यालय के पास हैंडपंप छह दिन से बंद है। परिवारों को दूसरे वार्ड से पानी लाना पड़ रहा है।',
          en: 'Handpump near Primary School has been non-functional for six days; households are fetching water from another ward.',
        },
        attachments: [
          {
            id: 'att-105-1',
            title: { hi: 'स्थान का फोटो', en: 'Site Photo' },
            fileType: 'IMAGE',
            sizeLabel: 'JPG · 480 KB',
            url: '/images/sample-work-after.svg',
          },
          {
            id: 'att-105-2',
            title: { hi: 'निरीक्षण पर्ची', en: 'Inspection Slip' },
            fileType: 'PDF',
            sizeLabel: 'PDF · 142 KB',
            url: '/documents/sample-notice.pdf',
          },
        ],
        timeline: [
          {
            id: 'tl-1',
            title: { hi: '11 दिसंबर · शिकायत दर्ज', en: '11 Dec · Complaint Filed' },
            subtitle: { hi: 'टिकट CMP-105 बनाया गया', en: 'Ticket CMP-105 created' },
            statusLabel: { hi: 'दर्ज', en: 'Logged' },
            tone: 'info',
          },
          {
            id: 'tl-2',
            title: { hi: '12 दिसंबर · निरीक्षण', en: '12 Dec · Inspection' },
            subtitle: {
              hi: 'पंप का वाल्व बदलने की जरूरत मिली',
              en: 'Pump valve replacement identified',
            },
            statusLabel: { hi: 'जाँच पूरी', en: 'Inspected' },
            tone: 'inProgress',
          },
          {
            id: 'tl-3',
            title: { hi: '16 दिसंबर · सचिव से संपर्क', en: '16 Dec · Sachiv Follow-up' },
            subtitle: { hi: 'मरम्मत की तारीख माँगी गई', en: 'Repair date requested' },
            statusLabel: { hi: 'जवाब बाकी', en: 'Reply Pending' },
            tone: 'pending',
          },
        ],
      },
      {
        id: 'CMP-102',
        ticketNumber: 'CMP-102',
        title: { hi: 'गली की लाइट बंद है', en: 'Lane Street Light Non-Functional' },
        wardNumber: '02',
        category: { hi: 'स्ट्रीट लाइट', en: 'Street Light' },
        daysOpen: 4,
        priority: 'HIGH',
        state: 'PENDING_ACTION',
        isConfidential: false,
        slaDeadlineNote: {
          hi: 'विद्युत तकनीशियन को आवंटित, पुष्टि शेष।',
          en: 'Assigned to electrician; confirmation pending.',
        },
        description: {
          hi: 'मुख्य गली के खंभा नंबर 07 और 08 की एलईडी लाइट चार दिन से बंद है।',
          en: 'LED street lights on poles 07 and 08 have been out for four days.',
        },
        attachments: [],
        timeline: [],
      },
      {
        id: 'CMP-099',
        ticketNumber: 'CMP-099',
        title: { hi: 'मुख्य सड़क पर गड्ढा', en: 'Pothole on Main Road' },
        wardNumber: '07',
        category: { hi: 'सड़क', en: 'Roads' },
        daysOpen: 3,
        priority: 'MEDIUM',
        state: 'IN_PROGRESS',
        isConfidential: false,
        slaDeadlineNote: {
          hi: 'सड़क मरम्मत दल जांच कर रहा है।',
          en: 'Road maintenance team inspecting.',
        },
        description: {
          hi: 'बस स्टॉप मोड़ के पास पानी भरने से बड़ा गड्ढा हो गया है।',
          en: 'Deep pothole near bus stop turn causing commuter inconvenience.',
        },
        attachments: [],
        timeline: [],
      },
      {
        id: 'CMP-103',
        ticketNumber: 'CMP-103',
        title: { hi: 'विद्यालय के पास नाली बंद', en: 'Blocked Drain Near School' },
        wardNumber: '04',
        category: { hi: 'नाली', en: 'Drainage' },
        daysOpen: 5,
        priority: 'HIGH',
        state: 'OVERDUE',
        isConfidential: false,
        slaDeadlineNote: {
          hi: 'समय सीमा पूर्ण; त्वरित सफाई आवश्यक।',
          en: 'SLA overdue; urgent cleaning needed.',
        },
        description: {
          hi: 'गाद जमा होने से नाली का पानी स्कूल प्रवेश द्वार के पास फैल रहा है।',
          en: 'Silt blockage causing drain overflow near school gate.',
        },
        attachments: [],
        timeline: [],
      },
      {
        id: 'CMP-109',
        ticketNumber: 'CMP-109',
        title: { hi: 'कचरा संग्रह में देरी', en: 'Delay in Waste Collection' },
        wardNumber: '04',
        category: { hi: 'स्वच्छता', en: 'Sanitation' },
        daysOpen: 2,
        priority: 'MEDIUM',
        state: 'IN_PROGRESS',
        isConfidential: false,
        slaDeadlineNote: {
          hi: 'स्वच्छता रूट समय अपडेट किया जा रहा है।',
          en: 'Sanitation route timing under review.',
        },
        description: {
          hi: 'वार्ड 04 के पूर्वी हिस्से में कचरा गाड़ी दो दिन से नहीं आई।',
          en: 'Waste collection cart missed east lane of Ward 04 for 2 days.',
        },
        attachments: [],
        timeline: [],
      },
    ],
    projects: [
      {
        id: 'WK-014',
        code: 'WK-014',
        title: { hi: 'पानी की टंकी की मरम्मत', en: 'Overhead Water Tank Repair' },
        wardNumber: '04',
        category: { hi: 'जल आपूर्ति', en: 'Water Supply' },
        sanctionedLakhs: 4.0,
        spentLakhs: 2.6,
        plannedPercent: 80,
        actualPercent: 65,
        delayDays: 3,
        status: 'DELAYED',
        nextReviewLabel: { hi: 'अगली समीक्षा · 19 दिसंबर 2026', en: 'Next review · 19 Dec 2026' },
        milestones: [
          {
            id: 'ms-1',
            title: { hi: 'पुराना वाल्व निकालना', en: 'Old Valve Removal' },
            dateLabel: { hi: '10 दिसंबर', en: '10 Dec' },
            status: 'COMPLETED',
          },
          {
            id: 'ms-2',
            title: { hi: 'नया वाल्व लगाना', en: 'New Valve Installation' },
            dateLabel: { hi: '14 दिसंबर', en: '14 Dec' },
            status: 'DELAYED',
          },
          {
            id: 'ms-3',
            title: { hi: 'पानी का परीक्षण', en: 'Water Pressure Testing' },
            dateLabel: { hi: '20 दिसंबर', en: '20 Dec' },
            status: 'PENDING',
          },
        ],
        evidence: [
          {
            id: 'ev-1',
            title: { hi: 'स्थल निरीक्षण', en: 'Site Inspection' },
            fileType: 'PDF',
            sizeLabel: '16 दिसंबर · PDF',
            url: '/documents/sample-notice.pdf',
          },
          {
            id: 'ev-2',
            title: { hi: 'मरम्मत का फोटो', en: 'Repair Photo' },
            fileType: 'IMAGE',
            sizeLabel: '16 दिसंबर · JPG',
            url: '/images/sample-work-after.svg',
          },
        ],
        remarks: [],
      },
      {
        id: 'WK-015',
        code: 'WK-015',
        title: { hi: 'विद्यालय तक पक्की सड़क', en: 'Paved Road to School' },
        wardNumber: '02',
        category: { hi: 'सड़क निर्माण', en: 'Road Construction' },
        sanctionedLakhs: 12.0,
        spentLakhs: 9.6,
        plannedPercent: 80,
        actualPercent: 80,
        delayDays: 0,
        status: 'ACTIVE',
        nextReviewLabel: { hi: 'अगली समीक्षा · 22 दिसंबर 2026', en: 'Next review · 22 Dec 2026' },
        milestones: [],
        evidence: [
          {
            id: 'ev-15-1',
            title: { hi: 'सड़क की माप पुस्तिका', en: 'Road Measurement Book' },
            fileType: 'PDF',
            sizeLabel: '15 दिसंबर · PDF',
            url: '/documents/sample-notice.pdf',
          },
        ],
        remarks: [],
      },
      {
        id: 'WK-016',
        code: 'WK-016',
        title: { hi: 'आंगनवाड़ी भवन', en: 'Anganwadi Building Upgrade' },
        wardNumber: '08',
        category: { hi: 'भवन निर्माण', en: 'Building Works' },
        sanctionedLakhs: 8.5,
        spentLakhs: 3.8,
        plannedPercent: 55,
        actualPercent: 45,
        delayDays: 2,
        status: 'DELAYED',
        nextReviewLabel: { hi: 'अगली समीक्षा · 20 दिसंबर 2026', en: 'Next review · 20 Dec 2026' },
        milestones: [],
        evidence: [],
        remarks: [],
      },
      {
        id: 'WK-011',
        code: 'WK-011',
        title: { hi: 'सामुदायिक भवन की रंगाई', en: 'Community Hall Painting' },
        wardNumber: '01',
        category: { hi: 'रखरखाव', en: 'Maintenance' },
        sanctionedLakhs: 1.5,
        spentLakhs: 1.48,
        plannedPercent: 100,
        actualPercent: 100,
        delayDays: 0,
        status: 'COMPLETED',
        nextReviewLabel: { hi: 'कार्य पूर्ण एवं सत्यापित', en: 'Completed & Verified' },
        milestones: [],
        evidence: [],
        remarks: [],
      },
    ],
    budgetHeads: [
      {
        id: 'bh-water',
        name: { hi: 'जल आपूर्ति', en: 'Water Supply' },
        allocatedLakhs: 13,
        spentLakhs: 8.45,
        percent: 65,
      },
      {
        id: 'bh-roads',
        name: { hi: 'सड़कें', en: 'Roads' },
        allocatedLakhs: 20,
        spentLakhs: 15,
        percent: 75,
      },
      {
        id: 'bh-edu',
        name: { hi: 'शिक्षा', en: 'Education' },
        allocatedLakhs: 10,
        spentLakhs: 5,
        percent: 50,
      },
      {
        id: 'bh-san',
        name: { hi: 'स्वच्छता', en: 'Sanitation' },
        allocatedLakhs: 7,
        spentLakhs: 4.05,
        percent: 58,
      },
      {
        id: 'bh-drain',
        name: { hi: 'जल निकासी विकास', en: 'Drainage Development' },
        allocatedLakhs: 0,
        spentLakhs: 0,
        percent: 0,
      },
      {
        id: 'bh-light',
        name: { hi: 'स्ट्रीट लाइटिंग', en: 'Street Lighting' },
        allocatedLakhs: 0,
        spentLakhs: 0,
        percent: 0,
      },
      {
        id: 'bh-infra',
        name: { hi: 'ग्रामीण बुनियादी ढांचा', en: 'Rural Infrastructure' },
        allocatedLakhs: 0,
        spentLakhs: 0,
        percent: 0,
      },
      {
        id: 'bh-mgnrega',
        name: { hi: 'मनरेगा कार्य', en: 'MGNREGA Works' },
        allocatedLakhs: 0,
        spentLakhs: 0,
        percent: 0,
      },
      {
        id: 'bh-health',
        name: { hi: 'स्वास्थ्य सेवाएँ', en: 'Healthcare' },
        allocatedLakhs: 0,
        spentLakhs: 0,
        percent: 0,
      },
    ],
    budgetAllocations: [],
    tenders: [],
    expenditures: [],
    reconciliations: [
      {
        id: 'WB-04',
        code: 'WB-04',
        headName: { hi: 'जल आपूर्ति · WB-04', en: 'Water Supply · WB-04' },
        periodLabel: { hi: 'दिसंबर 2026', en: 'Dec 2026' },
        subtitle: {
          hi: 'बिल और दर्ज खर्च में ₹15,000 का अंतर',
          en: '₹15,000 mismatch between bill and ledger',
        },
        recordedRupees: 845000,
        billedRupees: 830000,
        differenceRupees: 15000,
        status: 'MISMATCH',
        requests: [],
      },
      {
        id: 'RD-02',
        code: 'RD-02',
        headName: { hi: 'सड़क निर्माण · RD-02', en: 'Road Construction · RD-02' },
        periodLabel: { hi: 'दिसंबर 2026', en: 'Dec 2026' },
        subtitle: { hi: 'दर्ज खर्च और बिल समान हैं', en: 'Recorded spend and bills match' },
        recordedRupees: 1500000,
        billedRupees: 1500000,
        differenceRupees: 0,
        status: 'MATCHED',
        requests: [],
      },
    ],
    gramSabhaMeetings: [
      {
        id: 'GS-13',
        code: 'GS-13',
        title: { hi: 'आगामी ग्राम सभा — 18 दिसंबर 2026', en: 'Upcoming Gram Sabha — 18 Dec 2026' },
        dateLabel: { hi: '18 दिसंबर 2026', en: '18 Dec 2026' },
        timeLabel: { hi: 'सुबह 11 बजे', en: '11:00 AM' },
        venue: {
          hi: 'पंचायत भवन प्रांगण · ग्राम पंचायत उमरवाड़ा',
          en: 'Panchayat Bhavan Courtyard · Umarwada',
        },
        status: 'UPCOMING',
        decisionsCount: 3,
        completedActionsCount: 0,
        pendingActionsCount: 3,
        ownersCount: 3,
        agendaItems: [
          {
            id: 'ag-1',
            order: '01',
            title: { hi: 'जल आपूर्ति', en: 'Drinking Water Supply' },
            subtitle: { hi: 'हैंडपंप और टंकी की स्थिति', en: 'Handpump & overhead tank status' },
            wardNumber: '04',
            durationMinutes: 15,
          },
          {
            id: 'ag-2',
            order: '02',
            title: { hi: 'नाली निर्माण पर चर्चा', en: 'Drain Construction Discussion' },
            subtitle: { hi: 'लागत और स्थल का प्रस्ताव', en: 'Budget & site proposal' },
            wardNumber: '04',
            durationMinutes: 20,
          },
          {
            id: 'ag-3',
            order: '03',
            title: { hi: 'विद्यालय की मरम्मत', en: 'School Repair' },
            subtitle: { hi: 'छत की मरम्मत का अनुमान', en: 'Roof repair cost estimate' },
            wardNumber: '02',
            durationMinutes: 10,
          },
        ],
        actionOwners: [],
        minutesRemarks: [],
      },
      {
        id: 'GS-12',
        code: 'GS-12',
        title: { hi: 'पिछली ग्राम सभा — 02 दिसंबर 2026', en: 'Past Gram Sabha — 02 Dec 2026' },
        dateLabel: { hi: '02 दिसंबर 2026', en: '02 Dec 2026' },
        timeLabel: { hi: 'सुबह 11 बजे', en: '11:00 AM' },
        venue: {
          hi: 'पंचायत भवन प्रांगण · ग्राम पंचायत उमरवाड़ा',
          en: 'Panchayat Bhavan Courtyard · Umarwada',
        },
        status: 'PAST',
        decisionsCount: 5,
        completedActionsCount: 3,
        pendingActionsCount: 2,
        ownersCount: 3,
        agendaItems: [],
        actionOwners: [
          {
            id: 'ao-1',
            title: { hi: 'जल परीक्षण रिपोर्ट', en: 'Water Quality Report' },
            owner: { hi: 'सचिव', en: 'Sachiv' },
            dueLabel: { hi: '20 दिसंबर', en: '20 Dec' },
            status: 'PENDING',
          },
          {
            id: 'ao-2',
            title: { hi: 'नाली की सफाई', en: 'Drain Cleaning' },
            owner: { hi: 'वार्ड पंच', en: 'Ward Panch' },
            dueLabel: { hi: '19 दिसंबर', en: '19 Dec' },
            status: 'IN_PROGRESS',
          },
          {
            id: 'ao-3',
            title: { hi: 'लाइट की सूची', en: 'Street Light Inventory' },
            owner: { hi: 'सहायक सचिव', en: 'Sahayak Sachiv' },
            dueLabel: { hi: '10 दिसंबर', en: '10 Dec' },
            status: 'COMPLETED',
          },
          {
            id: 'ao-4',
            title: { hi: 'विद्यालय निरीक्षण', en: 'School Inspection' },
            owner: { hi: 'सचिव', en: 'Sachiv' },
            dueLabel: { hi: '08 दिसंबर', en: '08 Dec' },
            status: 'COMPLETED',
          },
          {
            id: 'ao-5',
            title: { hi: 'कचरा उठाव का समय', en: 'Waste Pickup Schedule' },
            owner: { hi: 'वार्ड पंच', en: 'Ward Panch' },
            dueLabel: { hi: '06 दिसंबर', en: '06 Dec' },
            status: 'COMPLETED',
          },
        ],
        minutesRemarks: [],
      },
      {
        id: 'GS-11',
        code: 'GS-11',
        title: { hi: 'मासिक ग्राम सभा — 14 नवंबर 2026', en: 'Monthly Gram Sabha — 14 Nov 2026' },
        dateLabel: { hi: '14 नवंबर 2026', en: '14 Nov 2026' },
        timeLabel: { hi: 'सुबह 11 बजे', en: '11:00 AM' },
        venue: { hi: 'पंचायत भवन प्रांगण', en: 'Panchayat Bhavan Courtyard' },
        status: 'PAST',
        decisionsCount: 4,
        completedActionsCount: 4,
        pendingActionsCount: 0,
        ownersCount: 2,
        agendaItems: [],
        actionOwners: [],
        minutesRemarks: [],
      },
    ],
    notices: [
      {
        id: 'NT-024',
        code: 'NT-024',
        categoryLabel: { hi: 'जल आपूर्ति', en: 'Water Supply' },
        title: { hi: 'टंकी की सफाई के दौरान जल आपूर्ति', en: 'Water Supply During Tank Cleaning' },
        wardLabel: { hi: 'वार्ड 04', en: 'Ward 04' },
        dateLabel: { hi: '17 दिसंबर', en: '17 Dec' },
        citizenPreviewBody: {
          hi: '19 दिसंबर को वार्ड 04 में टंकी की सफाई के कारण सुबह 8 से दोपहर 12 बजे तक जल आपूर्ति बंद रहेगी। कृपया पहले से पानी भर लें।',
          en: 'On 19 Dec, water supply in Ward 04 will remain suspended from 8 AM to 12 PM due to tank cleaning. Residents are requested to store water in advance.',
        },
        issueDateLabel: { hi: '18 दिसंबर 2026', en: '18 Dec 2026' },
        durationLabel: { hi: '19 दिसंबर · दोपहर 12 बजे तक', en: '19 Dec · Till 12 PM' },
        affectedArea: { hi: 'वार्ड 04', en: 'Ward 04' },
        status: 'DRAFT',
        suggestions: [],
      },
      {
        id: 'NT-023',
        code: 'NT-023',
        categoryLabel: { hi: 'किसान', en: 'Agriculture' },
        title: { hi: 'खाद वितरण की तारीख', en: 'Fertilizer Distribution Date' },
        wardLabel: { hi: 'किसान', en: 'Farmers' },
        dateLabel: { hi: '16 दिसंबर', en: '16 Dec' },
        citizenPreviewBody: {
          hi: 'सहकारी समिति केंद्र में 20 दिसंबर से रबी खाद वितरण प्रारंभ होगा।',
          en: 'Rabi fertilizer distribution begins from 20 Dec at Cooperative Desk.',
        },
        issueDateLabel: { hi: '18 दिसंबर 2026', en: '18 Dec 2026' },
        durationLabel: { hi: '20 दिसंबर – 24 दिसंबर', en: '20 Dec – 24 Dec' },
        affectedArea: { hi: 'समस्त किसान परिवार', en: 'All Farming Households' },
        status: 'DRAFT',
        suggestions: [],
      },
      {
        id: 'NT-022',
        code: 'NT-022',
        categoryLabel: { hi: 'स्वास्थ्य', en: 'Health' },
        title: { hi: 'विद्यालय परिसर में स्वास्थ्य शिविर', en: 'Health Camp at School Campus' },
        wardLabel: { hi: 'सभी वार्ड', en: 'All Wards' },
        dateLabel: { hi: '16 दिसंबर', en: '16 Dec' },
        citizenPreviewBody: {
          hi: 'निःशुल्क सामान्य स्वास्थ्य व नेत्र जांच शिविर 21 दिसंबर को आयोजित है।',
          en: 'Free general & eye checkup camp scheduled on 21 Dec at School Campus.',
        },
        issueDateLabel: { hi: '19 दिसंबर 2026', en: '19 Dec 2026' },
        durationLabel: { hi: '21 दिसंबर · सुबह 10 से 3 बजे', en: '21 Dec · 10 AM – 3 PM' },
        affectedArea: { hi: 'सभी वार्ड', en: 'All Wards' },
        status: 'DRAFT',
        suggestions: [],
      },
      {
        id: 'NT-021',
        code: 'NT-021',
        categoryLabel: { hi: 'ग्राम सभा', en: 'Gram Sabha' },
        title: { hi: 'ग्राम सभा की सूचना', en: 'Gram Sabha Notice' },
        wardLabel: { hi: 'सभी वार्ड', en: 'All Wards' },
        dateLabel: { hi: '12 दिसंबर', en: '12 Dec' },
        citizenPreviewBody: {
          hi: '18 दिसंबर सुबह 11 बजे पंचायत भवन में आगामी ग्राम सभा बैठक आहूत है।',
          en: 'Upcoming Gram Sabha meeting scheduled on 18 Dec at 11 AM at Panchayat Bhavan.',
        },
        issueDateLabel: { hi: '12 दिसंबर 2026', en: '12 Dec 2026' },
        durationLabel: { hi: '18 दिसंबर तक', en: 'Till 18 Dec' },
        affectedArea: { hi: 'संपूर्ण ग्राम पंचायत', en: 'Entire Gram Panchayat' },
        status: 'PUBLISHED',
        suggestions: [],
      },
    ],
    notifications: [
      {
        id: 'sn-1',
        group: 'TODAY',
        category: 'BUDGET',
        title: { hi: 'जल आपूर्ति के बिल में अंतर मिला', en: 'Water Supply Billing Mismatch' },
        subtitle: { hi: 'सुबह 9:45 · WB-04', en: '9:45 AM · WB-04' },
        actionLabel: { hi: 'मिलान देखें', en: 'View Reconciliation' },
        href: '/sarpanch/budget/reconciliation',
        tone: 'red',
        isRead: false,
      },
      {
        id: 'sn-2',
        group: 'TODAY',
        category: 'APPROVALS',
        title: { hi: 'नाली निर्माण का प्रस्ताव मिला', en: 'Drain Proposal Received' },
        subtitle: { hi: 'सुबह 9:20 · PR-026', en: '9:20 AM · PR-026' },
        actionLabel: { hi: 'प्रस्ताव देखें', en: 'Review Proposal' },
        href: '/sarpanch/approvals/PR-026',
        tone: 'amber',
        isRead: false,
      },
      {
        id: 'sn-3',
        group: 'TODAY',
        category: 'COMPLAINTS',
        title: { hi: 'हैंडपंप की शिकायत पर जवाब बाकी', en: 'Handpump Complaint Awaiting Reply' },
        subtitle: { hi: 'सुबह 8:30 · CMP-105', en: '8:30 AM · CMP-105' },
        actionLabel: { hi: 'स्थिति देखें', en: 'Check Status' },
        href: '/sarpanch/complaints/CMP-105',
        tone: 'indigo',
        isRead: false,
      },
      {
        id: 'sn-4',
        group: 'YESTERDAY',
        category: 'GRAM_SABHA',
        title: { hi: 'ग्राम सभा का मसौदा मिला', en: 'Gram Sabha Draft Agenda Received' },
        subtitle: { hi: 'शाम 4:15 · GS-13', en: '4:15 PM · GS-13' },
        actionLabel: { hi: 'कार्यसूची →', en: 'Agenda →' },
        href: '/sarpanch/gram-sabha/GS-13/agenda',
        tone: 'blue',
        isRead: true,
      },
      {
        id: 'sn-5',
        group: 'YESTERDAY',
        category: 'WORKS',
        title: { hi: 'टंकी की मरम्मत के प्रमाण मिले', en: 'Tank Repair Field Evidence Received' },
        subtitle: { hi: 'दोपहर 2:10 · WK-014', en: '2:10 PM · WK-014' },
        actionLabel: { hi: 'कार्य देखें →', en: 'View Work →' },
        href: '/sarpanch/projects/WK-014',
        tone: 'purple',
        isRead: true,
      },
    ],
    profile: {
      fullName: 'कमला देवी उइके',
      designation: { hi: 'सरपंच', en: 'Sarpanch' },
      villageName: { hi: 'ग्राम पंचायत उमरवाड़ा', en: 'Umarwada Gram Panchayat' },
      districtState: { hi: 'बालाघाट, मध्य प्रदेश', en: 'Balaghat, Madhya Pradesh' },
      stateCode: 'MP',
      maskedMobile: '•••••• 2201',
      officerCode: 'GP-04-026',
      invitationCode: 'INV-SARPANCH-2026',
      notifications: {
        pendingApprovals: true,
        complaintsSla: true,
        gramSabhaReminder: true,
        weeklySummary: false,
      },
    },
  };
}

function stripDummyOperationalSarpanchDb(
  state: SarpanchMockDatabase,
  clearSeedPopulation = false,
): SarpanchMockDatabase {
  const zeroHeads = state.budgetHeads.map((h) => ({
    ...h,
    allocatedLakhs: 0,
    spentLakhs: 0,
    remainingLakhs: 0,
    percent: 0,
  }));
  const defaultHeads = createInitialSarpanchDb().budgetHeads.map((h) => ({
    ...h,
    allocatedLakhs: 0,
    spentLakhs: 0,
    remainingLakhs: 0,
    percent: 0,
  }));
  const mergedHeads = [...zeroHeads];
  for (const dh of defaultHeads) {
    if (!mergedHeads.some((h) => h.id === dh.id)) {
      mergedHeads.push(dh);
    }
  }

  return {
    ...state,
    villageStats: {
      ...state.villageStats,
      totalPopulation: clearSeedPopulation ? 0 : state.villageStats.totalPopulation,
      openComplaints: 0,
      pendingApprovals: 0,
      activeWorks: 0,
      overdueComplaints: 0,
      totalBudgetLakhs: 0,
      spentBudgetLakhs: 0,
      remainingBudgetLakhs: 0,
      utilizationPercent: 0,
    },
    wards: state.wards.map((w) => ({
      ...w,
      population: clearSeedPopulation ? 0 : w.population,
      openComplaints: 0,
      overdueComplaints: 0,
      activeWorks: 0,
    })),
    budgetHeads: mergedHeads,
    budgetAllocations: Array.isArray(state.budgetAllocations) ? state.budgetAllocations : [],
    tenders: Array.isArray(state.tenders) ? state.tenders : [],
    expenditures: Array.isArray(state.expenditures) ? state.expenditures : [],
    monthlyComplaints: [],
    staffUpdates: [],
    approvals: [],
    complaints: [],
    projects: [],
    reconciliations: [],
    gramSabhaMeetings: [],
    notices: [],
    notifications: [],
  };
}

// Match the complete known legacy demo population, not individual numbers.
const LEGACY_WARD_POPULATION: Readonly<Record<string, number>> = {
  '01': 540,
  '02': 520,
  '03': 495,
  '04': 610,
  '05': 530,
  '06': 515,
  '07': 525,
  '08': 515,
};

function hasLegacySeedPopulation(state: SarpanchMockDatabase): boolean {
  const keys = Object.keys(LEGACY_WARD_POPULATION);
  const numbers = new Set(state.wards.map((ward) => ward.wardNumber));
  return (
    state.wards.length === keys.length &&
    numbers.size === keys.length &&
    state.wards.every((ward) =>
      Object.prototype.hasOwnProperty.call(LEGACY_WARD_POPULATION, ward.wardNumber) &&
      ward.population === LEGACY_WARD_POPULATION[ward.wardNumber],
    )
  );
}

async function migrateLegacySeedPopulation(
  state: SarpanchMockDatabase,
): Promise<SarpanchMockDatabase> {
  const migrationKey = 'sarpanch_population_cleanup_v1';
  const done = await loadOperationalState<{ version: number }>(migrationKey);
  if (done) return state;

  let next = state;
  // The complete eight-ward demo snapshot has been identified as dummy data.
  // Do not modify partially changed or otherwise different population records.
  if (hasLegacySeedPopulation(state)) {
    await saveOperationalBackup('sarpanch_population_pre_cleanup_v1', state);
    next = {
      ...state,
      villageStats: { ...state.villageStats, totalPopulation: 0 },
      wards: state.wards.map((ward) => ({ ...ward, population: 0 })),
    };
    await saveOperationalState(OPERATIONAL_KEYS.SARPANCH_DB, next);
  }
  await saveOperationalState(migrationKey, {
    version: 1,
    completedAt: new Date().toISOString(),
  });
  return next;
}

let sarpanchDbInstance: SarpanchMockDatabase | null = null;

export async function hydrateSarpanchMockDb(): Promise<SarpanchMockDatabase> {
  const saved = await loadOperationalState<SarpanchMockDatabase>(OPERATIONAL_KEYS.SARPANCH_DB);
  if (saved && Array.isArray(saved.wards)) {
    const budgetCleanupDone = await loadOperationalState<{ version: number }>(
      'sarpanch_budget_cleanup_v1',
    );
    if (!budgetCleanupDone) {
      await saveOperationalBackup('sarpanch_budget_pre_cleanup_v1', saved);
      sarpanchDbInstance = stripDummyOperationalSarpanchDb(saved);
      await saveOperationalState(OPERATIONAL_KEYS.SARPANCH_DB, sarpanchDbInstance);
      await saveOperationalState('sarpanch_budget_cleanup_v1', {
        version: 1,
        completedAt: new Date().toISOString(),
      });
    } else {
      sarpanchDbInstance = {
        ...saved,
        budgetAllocations: Array.isArray(saved.budgetAllocations) ? saved.budgetAllocations : [],
        tenders: Array.isArray(saved.tenders) ? saved.tenders : [],
        expenditures: Array.isArray(saved.expenditures) ? saved.expenditures : [],
      };
    }
  } else {
    sarpanchDbInstance = stripDummyOperationalSarpanchDb(createInitialSarpanchDb(), true);
    await saveOperationalState(OPERATIONAL_KEYS.SARPANCH_DB, sarpanchDbInstance);
  }
  sarpanchDbInstance = await migrateLegacySeedPopulation(sarpanchDbInstance);
  return sarpanchDbInstance;
}

export function persistSarpanchMockDb(): void {
  if (sarpanchDbInstance) {
    void saveOperationalState(OPERATIONAL_KEYS.SARPANCH_DB, sarpanchDbInstance);
  }
}

export function getSarpanchMockDb(): SarpanchMockDatabase {
  if (!sarpanchDbInstance) {
    sarpanchDbInstance = stripDummyOperationalSarpanchDb(createInitialSarpanchDb(), true);
  }
  return sarpanchDbInstance;
}

export function resetSarpanchMockDb(includeTestFixtures = false): void {
  sarpanchDbInstance = includeTestFixtures
    ? createInitialSarpanchDb()
    : stripDummyOperationalSarpanchDb(createInitialSarpanchDb(), true);
}
