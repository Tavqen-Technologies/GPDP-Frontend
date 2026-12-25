import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { LuBell, LuBuilding2, LuCalendar, LuCircleCheck, LuClock, LuFileText, LuLandmark, LuMegaphone, LuRefreshCw, LuShieldCheck, LuUsers, LuCircleX } from 'react-icons/lu';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  AccessibilityToolbar,
  FontSizeControl,
  LanguageSwitcher,
  ReadAloudButton,
  SkipToContent,
  VoiceInputButton,
} from '@/components/accessibility';
import { ActionCard } from '@/components/cards/action-card';
import { BaseCard } from '@/components/cards/base-card';
import { InformationCard } from '@/components/cards/information-card';
import { ServiceCard } from '@/components/cards/service-card';
import { StatCard } from '@/components/cards/stat-card';
import { SummaryCard } from '@/components/cards/summary-card';
import { PageHeader } from '@/components/common/page-header';
import { ResponsiveContainer } from '@/components/common/responsive-container';
import { ResponsiveGrid } from '@/components/common/responsive-grid';
import { SectionHeader } from '@/components/common/section-header';
import { ContentStack, SectionWrapper } from '@/components/common/section-wrapper';
import { DataTable, type DataTableColumn } from '@/components/data-display/data-table';
import { FilterBar, type FilterValues } from '@/components/data-display/filter-bar';
import { KeyValueList } from '@/components/data-display/key-value-list';
import { Pagination } from '@/components/data-display/pagination';
import { ProgressBar } from '@/components/data-display/progress-bar';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { StepIndicator } from '@/components/data-display/step-indicator';
import { Timeline } from '@/components/data-display/timeline';
import { AppAlert } from '@/components/feedback/alert';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { AppDrawer } from '@/components/feedback/drawer';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { OfflineState } from '@/components/feedback/offline-state';
import { LoadingSpinner, PageLoader } from '@/components/feedback/page-loader';
import {
  CardSkeleton,
  FormSkeleton,
  ListSkeleton,
  TableSkeleton,
} from '@/components/feedback/skeletons';
import { SuccessState } from '@/components/feedback/success-state';
import { notify } from '@/components/feedback/toast';
import { CheckboxField } from '@/components/forms/checkbox-field';
import { DateField } from '@/components/forms/date-field';
import { DocumentUpload } from '@/components/forms/document-upload';
import { ImageUpload } from '@/components/forms/image-upload';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { RadioField } from '@/components/forms/radio-field';
import { SelectField } from '@/components/forms/select-field';
import { SwitchField } from '@/components/forms/switch-field';
import { TextField } from '@/components/forms/text-field';
import { TextareaField } from '@/components/forms/textarea-field';
import { AppTabs } from '@/components/navigation/tabs';
import { AppButton } from '@/components/ui/button';
import { AppIconButton } from '@/components/ui/icon-button';
import { OTPInput } from '@/components/ui/otp-input';
import { indianMobileSchema } from '@/schemas';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { SortDirection } from '@/types';

interface DemoRow {
  id: string;
  title: string;
  ward: string;
  status: 'PENDING' | 'RESOLVED';
}

const DEMO_ROWS: readonly DemoRow[] = [
  { id: 'CMP-101', title: 'पेयजल पाइपलाइन मरम्मत', ward: 'वार्ड 04', status: 'PENDING' },
  { id: 'CMP-102', title: 'सड़क प्रकाश व्यवस्था', ward: 'वार्ड 02', status: 'RESOLVED' },
  { id: 'CMP-103', title: 'नाली सफाई अनुरोध', ward: 'वार्ड 07', status: 'PENDING' },
];

const demoFormSchema = z.object({
  citizenName: z.string().trim().min(2, 'कृपया कम से कम 2 अक्षर दर्ज करें'),
  mobile: indianMobileSchema,
  description: z.string().trim().min(5, 'कृपया संक्षिप्त विवरण दर्ज करें'),
});

type DemoFormValues = z.infer<typeof demoFormSchema>;

export function ComponentShowcase() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState<FilterValues>({ status: '' });
  const [sortBy, setSortBy] = useState<string>('id');
  const [sortOrder, setSortOrder] = useState<SortDirection>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerPlacement, setDrawerPlacement] = useState<'start' | 'end' | 'bottom'>('end');

  const [selectCategory, setSelectCategory] = useState('water');
  const [radioMode, setRadioMode] = useState('hi');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [voiceDemoText, setVoiceDemoText] = useState('डिजिटल ग्राम पंचायत डेमो विवरण');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DemoFormValues>({
    resolver: zodResolver(demoFormSchema),
    defaultValues: { citizenName: '', mobile: '', description: '' },
  });

  const filteredRows = DEMO_ROWS.filter((row) => {
    const matchesSearch =
      !searchQuery ||
      row.title.includes(searchQuery) ||
      row.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !filterValues.status || row.status === filterValues.status;
    return matchesSearch && matchesStatus;
  });

  const columns: DataTableColumn<DemoRow>[] = [
    { id: 'id', header: 'शिकायत ID', accessorKey: 'id', sortable: true },
    { id: 'title', header: 'विषय', accessorKey: 'title', sortable: true },
    { id: 'ward', header: 'वार्ड', accessorKey: 'ward' },
    {
      id: 'status',
      header: 'स्थिति',
      renderCell: (row) =>
        row.status === 'RESOLVED' ? (
          <StatusBadge
            variant="success"
            label="समस्या का समाधान हो गया है"
            icon={<LuCircleCheck size={14} />}
            size="sm"
          />
        ) : (
          <StatusBadge variant="warning" label="आवेदन लंबित है" icon={<LuClock size={14} />} size="sm" />
        ),
    },
  ];

  const onFormSubmit = (values: DemoFormValues) => {
    notify.success({
      title: 'शिकायत सफलतापूर्वक दर्ज हुई',
      description: `${values.citizenName} का सत्यापन डेमो सफल रहा।`,
    });
  };

  return (
    <ResponsiveContainer size="page">
      <ContentStack gap={{ base: 8, md: 10 }}>
        <PageHeader
          title="GPDP घटक पुस्तकालय / Component Showcase"
          description="Phase 04 — Development-only showcase of reusable accessible Chakra UI v3 components."
          breadcrumb={[{ label: 'Design System', href: '/design-system' }, { label: 'Components' }]}
          backButton={{ href: '/design-system', label: 'Back to Theme' }}
        />

        {/* 01. Buttons */}
        <SectionWrapper ariaLabelledBy="sec-buttons">
          <ContentStack gap={4}>
            <SectionHeader
              title="01. Buttons & Icon Buttons"
              description="7 variants, 4 sizes, loading protection, Hindi multiline support, >= 44px touch targets."
            />
            <BaseCard>
              <Stack gap={4}>
                <Flex wrap="wrap" gap={3}>
                  <AppButton
                    variant="primary"
                    startIcon={<LuMegaphone size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
                  >
                    शिकायत दर्ज करें
                  </AppButton>
                  <AppButton variant="secondary">सरकारी योजनाएं</AppButton>
                  <AppButton variant="outline">मेरी शिकायतें</AppButton>
                  <AppButton variant="ghost">ताज़ा सूचनाएं</AppButton>
                  <AppButton variant="success">सत्यापित करें</AppButton>
                  <AppButton variant="danger">अस्वीकार करें</AppButton>
                  <AppButton variant="link">विवरण देखें</AppButton>
                  <AppButton loading loadingText="सहेजा जा रहा है...">
                    जमा करें
                  </AppButton>
                  <AppButton disabled>निष्क्रिय</AppButton>
                  <AppIconButton
                    aria-label="सूचनाएं"
                    variant="outline"
                    icon={<LuBell size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
                  />
                </Flex>
                <Flex wrap="wrap" align="center" gap={3}>
                  {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                    <AppButton key={sz} size={sz}>
                      Size {sz.toUpperCase()}
                    </AppButton>
                  ))}
                </Flex>
              </Stack>
            </BaseCard>
          </ContentStack>
        </SectionWrapper>

        {/* 02. Form Controls */}
        <SectionWrapper ariaLabelledBy="sec-forms">
          <ContentStack gap={4}>
            <SectionHeader
              title="02. Form Controls & RHF + Zod Validation"
              description="Accessible labels, mobile numeric keyboards, OTP paste, and schema validation."
            />
            <BaseCard>
              <form onSubmit={handleSubmit(onFormSubmit)} noValidate>
                <Stack gap={5}>
                  <ResponsiveGrid preset="twoColumn">
                    <TextField
                      label="नागरिक का नाम / Citizen Name"
                      placeholder="उदा. रामेश्वर प्रसाद"
                      required
                      error={errors.citizenName?.message}
                      {...register('citizenName')}
                    />
                    <MobileNumberField
                      label="मोबाइल नंबर / Mobile Number"
                      required
                      helperText="10 अंकों का भारतीय मोबाइल नंबर"
                      error={errors.mobile?.message}
                      {...register('mobile')}
                    />
                    <SelectField
                      label="श्रेणी / Category"
                      value={selectCategory}
                      onChange={setSelectCategory}
                      options={[
                        { value: 'water', label: 'पेयजल / Drinking Water' },
                        { value: 'road', label: 'सड़क / Roads' },
                        { value: 'light', label: 'स्ट्रीट लाइट / Street Light' },
                      ]}
                    />
                    <DateField label="घटना तिथि / Incident Date" />
                  </ResponsiveGrid>

                  <TextareaField
                    label="शिकायत विवरण / Description"
                    placeholder="समस्या का विवरण दर्ज करें..."
                    required
                    error={errors.description?.message}
                    {...register('description')}
                  />

                  <ResponsiveGrid preset="twoColumn">
                    <OTPInput
                      label="डेमो ओटीपी (6 अंक) / Demo OTP"
                      value={otpValue}
                      onChange={setOtpValue}
                      helperText="कॉपी-पेस्ट एवं कीबोर्ड नेविगेशन समर्थित"
                    />
                    <Stack gap={3}>
                      <RadioField
                        label="प्राथमिक भाषा / Language"
                        orientation="horizontal"
                        value={radioMode}
                        onChange={setRadioMode}
                        options={[
                          { value: 'hi', label: 'हिंदी' },
                          { value: 'en', label: 'English' },
                        ]}
                      />
                      <SwitchField
                        label="एसएमएस अपडेट प्राप्त करें"
                        checked={smsOptIn}
                        onCheckedChange={setSmsOptIn}
                      />
                      <CheckboxField
                        label="जानकारी सही है"
                        checked={accepted}
                        onCheckedChange={setAccepted}
                      />
                    </Stack>
                  </ResponsiveGrid>

                  <HStack gap={3}>
                    <AppButton type="submit" variant="primary">
                      सत्यापित करें एवं जमा करें
                    </AppButton>
                  </HStack>
                </Stack>
              </form>
            </BaseCard>
          </ContentStack>
        </SectionWrapper>

        {/* 03. Search and Filters */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader
              title="03. Search & Filter Controls"
              description="Debounced search with Hindi IME composition support and responsive filter drawer."
            />
            <BaseCard>
              <Stack gap={4}>
                <SearchBar
                  label="शिकायत खोजें"
                  placeholder="शिकायत ID या विषय खोजें..."
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSearch={setSearchQuery}
                  showSubmitButton
                  submitLabel="खोजें"
                  clearLabel="साफ़ करें"
                />
                <FilterBar
                  filters={[
                    {
                      id: 'status',
                      label: 'शिकायत की स्थिति',
                      placeholder: 'सभी स्थितियाँ',
                      options: [
                        { value: 'PENDING', label: 'आवेदन लंबित है' },
                        { value: 'RESOLVED', label: 'समस्या का समाधान हो गया है' },
                      ],
                    },
                  ]}
                  values={filterValues}
                  onChange={(id, val) => setFilterValues((prev) => ({ ...prev, [id]: val }))}
                  onClearAll={() => setFilterValues({ status: '' })}
                  filterButtonLabel="फ़िल्टर"
                  clearAllLabel="फ़िल्टर हटाएं"
                  applyLabel="लागू करें"
                />
              </Stack>
            </BaseCard>
          </ContentStack>
        </SectionWrapper>

        {/* 04 & 05. Cards & Status Badges */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader
              title="04–05. Cards & Status Badges"
              description="Service, Stat, Information, Action, Summary cards and non-color-only semantic badges."
            />
            <ResponsiveGrid preset="cards">
              <ServiceCard
                title="शिकायत दर्ज करें"
                description="पेयजल, सड़क या स्वच्छता संबंधी शिकायत ऑनलाइन दर्ज करें।"
                icon={<LuMegaphone size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
                actionLabel="शिकायत लिखें"
                onAction={() => notify.info({ title: 'डेमो सेवा चयनित' })}
                badge={<StatusBadge variant="info" label="सक्रिय" showDot size="sm" />}
              />
              <StatCard
                title="कुल ग्राम सभा बैठकें"
                value={14}
                icon={<LuUsers size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
                trend="up"
                percentage="+12%"
                supportingText="पिछले वर्ष की तुलना में"
              />
              <InformationCard
                title="सरकारी योजनाएं"
                description="आवास, पेंशन एवं रोजगार योजनाओं की पात्रता विवरण।"
                icon={<LuLandmark size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
                metadata={['अद्यतन: 16 दिसम्बर 2026', 'वार्ड 01–12']}
                status={
                  <StatusBadge
                    variant="success"
                    label="सत्यापित"
                    icon={<LuShieldCheck size={14} />}
                    size="sm"
                  />
                }
              />
              <ActionCard
                icon={<LuCalendar size={ICON_SIZES.lg} strokeWidth={ICON_STROKE_WIDTH} />}
                title="ग्राम सभा बैठक"
                description="आगामी ग्राम सभा बैठक की कार्यसूची और सुझाव देखें।"
                primaryAction={{
                  label: 'विवरण देखें',
                  onClick: () => notify.info({ title: 'ग्राम सभा विवरण' }),
                }}
                secondaryAction={{
                  label: 'पुनः प्रयास करें',
                  onClick: () => {},
                }}
              />
              <SummaryCard
                title="पंचायत सारांश"
                status={<StatusBadge variant="neutral" label="एकल ग्राम मोड" showDot size="sm" />}
                rows={[
                  { label: 'ग्राम पंचायत', value: 'आदर्श ग्राम पंचायत' },
                  { label: 'कुल वार्ड', value: '12' },
                  { label: 'पंजीकृत शिकायतें', value: '03' },
                ]}
              />
            </ResponsiveGrid>
          </ContentStack>
        </SectionWrapper>

        {/* 06 & 07. Data Table & Pagination */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader
              title="06–07. Data Table & Pagination"
              description="Generic typed table with sorting, row selection, mobile card view, and canonical pagination."
              action={
                <HStack gap={2} flexWrap="wrap">
                  <AppButton
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setTableError(undefined);
                      setTableLoading((prev) => !prev);
                    }}
                  >
                    Toggle Loading
                  </AppButton>
                  <AppButton
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setTableError((prev) =>
                        prev ? undefined : 'डेटा लोड करने में समस्या हुई। कृपया पुनः प्रयास करें।',
                      )
                    }
                  >
                    Toggle Error
                  </AppButton>
                </HStack>
              }
            />
            <BaseCard>
              <Stack gap={4}>
                <DataTable
                  columns={columns}
                  data={filteredRows}
                  getRowId={(r) => r.id}
                  loading={tableLoading}
                  error={tableError}
                  onRetry={() => setTableError(undefined)}
                  emptyTitle="कोई सूचना उपलब्ध नहीं है"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSortChange={(col, ord) => {
                    setSortBy(col);
                    setSortOrder(ord);
                  }}
                  selectable
                  selectedRowIds={selectedIds}
                  onSelectionChange={setSelectedIds}
                  renderMobileCard={(row) => (
                    <InformationCard
                      title={row.title}
                      metadata={[row.id, row.ward]}
                      status={
                        <StatusBadge
                          variant={row.status === 'RESOLVED' ? 'success' : 'warning'}
                          label={
                            row.status === 'RESOLVED' ? 'समस्या का समाधान हो गया है' : 'आवेदन लंबित है'
                          }
                          size="sm"
                        />
                      }
                    />
                  )}
                />
                <Pagination
                  page={page}
                  totalItems={35}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={(sz) => {
                    setPageSize(sz);
                    setPage(1);
                  }}
                />
              </Stack>
            </BaseCard>
          </ContentStack>
        </SectionWrapper>

        {/* 08 & 09. Modals, Drawers, Toasts & Alerts */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader title="08–09. Modals, Drawers, Toasts & Alerts" />
            <BaseCard>
              <Stack gap={4}>
                <Flex wrap="wrap" gap={3}>
                  <AppButton variant="primary" onClick={() => setModalOpen(true)}>
                    Open Modal
                  </AppButton>
                  <AppButton variant="danger" onClick={() => setConfirmOpen(true)}>
                    Open Confirm Dialog
                  </AppButton>
                  <AppButton
                    variant="outline"
                    onClick={() => {
                      setDrawerPlacement('end');
                      setDrawerOpen(true);
                    }}
                  >
                    Open Right Drawer
                  </AppButton>
                  <AppButton
                    variant="outline"
                    onClick={() => {
                      setDrawerPlacement('bottom');
                      setDrawerOpen(true);
                    }}
                  >
                    Open Bottom Drawer
                  </AppButton>
                  <AppButton
                    variant="success"
                    onClick={() =>
                      notify.success({
                        title: 'शिकायत सफलतापूर्वक दर्ज हुई',
                        description: 'संदर्भ संख्या: GPDP-2026-101',
                      })
                    }
                  >
                    Trigger Toast
                  </AppButton>
                </Flex>

                <Stack gap={3}>
                  <AppAlert status="success" title="सफलता" description="शिकायत सफलतापूर्वक दर्ज हुई" />
                  <AppAlert
                    status="warning"
                    title="चेतावनी"
                    description="आवेदन लंबित है — कृपया आवश्यक दस्तावेज़ जांचें।"
                  />
                </Stack>
              </Stack>
            </BaseCard>

            <AppModal
              open={modalOpen}
              onOpenChange={setModalOpen}
              title="ताज़ा सूचना विवरण"
              description="ग्राम पंचायत कार्यालय द्वारा जारी आधिकारिक सूचना।"
              footer={
                <AppButton variant="primary" onClick={() => setModalOpen(false)}>
                  बंद करें
                </AppButton>
              }
            >
              <Text textStyle="bodyMedium">
                सभी ग्रामवासियों को सूचित किया जाता है कि आगामी ग्राम सभा बैठक शुक्रवार को प्रातः 11:00 बजे
                पंचायत भवन में आयोजित की जाएगी।
              </Text>
            </AppModal>

            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              title="दस्तावेज़ हटाएं?"
              description="यह डेमो पुष्टिकरण संवाद है।"
              confirmLabel="हाँ, हटाएं"
              cancelLabel="रद्द करें"
              danger
              onConfirm={async () => {
                notify.info({ title: 'कार्रवाई की पुष्टि हुई' });
              }}
            />

            <AppDrawer
              open={drawerOpen}
              onOpenChange={setDrawerOpen}
              placement={drawerPlacement}
              title="विवरण पैनल / Drawer"
              description="Responsive drawer supporting left, right, and bottom placements."
            >
              <KeyValueList
                items={[
                  { label: 'ग्राम पंचायत', value: 'आदर्श ग्राम पंचायत' },
                  { label: 'जिला', value: 'मॉडल जिला' },
                ]}
              />
            </AppDrawer>
          </ContentStack>
        </SectionWrapper>

        {/* 10. File Upload */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader
              title="10. Image & Document Upload (Frontend Selection Only)"
              description="Validates max 3 images / 5 MB, camera + gallery support, and PDF/image documents."
            />
            <BaseCard>
              <ResponsiveGrid preset="twoColumn">
                <ImageUpload
                  label="शिकायत के फ़ोटो चुनें (अधिकतम 3)"
                  helperText="JPG, PNG, WebP (अधिकतम 5 MB प्रति फ़ोटो)"
                  labels={{
                    selectImages: 'फ़ोटो चुनें',
                    takePhoto: 'कैमरा',
                    removeImage: 'हटाएं',
                  }}
                />
                <DocumentUpload
                  label="सहायक दस्तावेज़ अपलोड करें"
                  helperText="PDF या छवि फ़ाइल (अधिकतम 5 MB)"
                  labels={{
                    dropzoneText: 'यहाँ फ़ाइल छोड़ें या नीचे से चुनें',
                    browseButton: 'दस्तावेज़ चुनें',
                    removeFile: 'हटाएं',
                  }}
                />
              </ResponsiveGrid>
            </BaseCard>
          </ContentStack>
        </SectionWrapper>

        {/* 11. Timelines and Progress */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader title="11. Timelines, Progress & Step Indicators" />
            <BaseCard>
              <Stack gap={6}>
                <StepIndicator
                  currentStep={1}
                  steps={[
                    { id: '1', label: 'शिकायत दर्ज' },
                    { id: '2', label: 'जांच प्रक्रियाधीन' },
                    { id: '3', label: 'निराकरण पूर्ण' },
                  ]}
                />
                <ProgressBar value={65} label="विकास कार्य प्रगति" status="success" />
                <Timeline
                  items={[
                    {
                      id: 't1',
                      title: 'शिकायत दर्ज हुई',
                      description: 'नागरिक द्वारा ऑनलाइन शिकायत दर्ज की गई।',
                      date: '14 दिसम्बर 2026',
                      time: '10:30 AM',
                      status: 'completed',
                    },
                    {
                      id: 't2',
                      title: 'आवेदन लंबित है',
                      description: 'संबंधित वार्ड अधिकारी को जांच हेतु भेजा गया।',
                      date: '15 दिसम्बर 2026',
                      status: 'current',
                      icon: <LuRefreshCw size={14} />,
                    },
                    {
                      id: 't3',
                      title: 'समस्या का समाधान',
                      status: 'upcoming',
                    },
                  ]}
                />
              </Stack>
            </BaseCard>
          </ContentStack>
        </SectionWrapper>

        {/* 12 & 13. Loading, Empty, Error, Offline, Success States */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader title="12–13. Loading, Empty, Error & Offline States" />
            <ResponsiveGrid preset="twoColumn">
              <EmptyState title="कोई सूचना उपलब्ध नहीं है" description="नए अपडेट जल्द दिखाई देंगे।" />
              <ErrorState
                title="डेटा लोड नहीं हुआ"
                description="कृपया नेटवर्क जांचें और पुनः प्रयास करें।"
                retryLabel="पुनः प्रयास करें"
                onRetry={() => notify.info({ title: 'पुनः प्रयास किया गया' })}
              />
              <OfflineState
                title="इंटरनेट कनेक्शन नहीं है"
                description="नेटवर्क बहाल होने पर पुनः प्रयास करें।"
                retryLabel="पुनः प्रयास करें"
                onRetry={() => {}}
              />
              <SuccessState
                title="समस्या का समाधान हो गया है"
                description="आपकी प्रतिक्रिया के लिए धन्यवाद।"
              />
            </ResponsiveGrid>
            <CardSkeleton count={3} />
            <ResponsiveGrid preset="twoColumn">
              <Box layerStyle="cardDefault">
                <LoadingSpinner label="लोड हो रहा है..." />
              </Box>
              <Box layerStyle="cardDefault">
                <PageLoader minHeight="140px" label="पृष्ठ लोड हो रहा है..." />
              </Box>
            </ResponsiveGrid>
            <TableSkeleton rows={2} />
            <ListSkeleton rows={2} />
            <FormSkeleton fields={2} />
          </ContentStack>
        </SectionWrapper>

        {/* 14 & 15. Navigation & Responsive Layouts */}
        <SectionWrapper>
          <ContentStack gap={4}>
            <SectionHeader
              title="14–15. Navigation Primitives & Responsive Grids"
              icon={<LuBuilding2 size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
            />
            <BaseCard>
              <AppTabs
                items={[
                  {
                    value: 'schemes',
                    label: 'सरकारी योजनाएं',
                    content: (
                      <Text textStyle="bodyMedium">
                        सरकारी योजनाएं और पात्रता विवरण यहाँ प्रदर्शित किए जाएंगे।
                      </Text>
                    ),
                  },
                  {
                    value: 'sabha',
                    label: 'ग्राम सभा बैठक',
                    content: <Text textStyle="bodyMedium">ग्राम सभा बैठक की सूचनाएं एवं कार्यवृत्त।</Text>,
                  },
                  {
                    value: 'disabled',
                    label: 'निष्क्रिय टैब',
                    disabled: true,
                    content: <Text>Disabled</Text>,
                  },
                ]}
              />
            </BaseCard>
            <Box layerStyle="infoCard">
              <HStack gap={2}>
                <LuFileText size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <LuCircleX size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                <Text textStyle="caption">
                  All showcase interactions use synthetic demo data only.
                </Text>
              </HStack>
            </Box>
          </ContentStack>
        </SectionWrapper>

        {/* 16. Language & Accessibility Controls (Module 05) */}
        <SectionWrapper>
          <SkipToContent targetId="showcase-accessibility-demo" />
          <Box id="showcase-accessibility-demo">
            <ContentStack gap={4}>
              <SectionHeader
                title="16. Language & Accessibility Controls"
                description="Hindi/English switcher, font scaling (अ-/अ/अ+), browser read-aloud, and editable voice input."
                icon={<LuMegaphone size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} />}
              />
              <BaseCard>
                <Stack gap="4">
                  <AccessibilityToolbar
                    readTargetId="showcase-accessibility-demo"
                    showContrastToggle
                  />
                  <HStack gap="3" flexWrap="wrap">
                    <FontSizeControl />
                    <LanguageSwitcher />
                    <ReadAloudButton text="डिजिटल ग्राम पंचायत प्लेटफ़ॉर्म में आपका स्वागत है।" />
                  </HStack>
                  <Box data-confidential="true" layerStyle="sectionMuted" p="3" borderRadius="md">
                    <Text textStyle="caption">
                      गोपनीय खंड (Read Aloud द्वारा स्वतः नहीं पढ़ा जाएगा): डेमो संदर्भ संख्या DEMO-0000
                    </Text>
                  </Box>
                  <Stack gap="2">
                    <VoiceInputButton
                      showDisclaimer
                      onTranscript={(transcript) => setVoiceDemoText(transcript)}
                    />
                    <TextareaField
                      name="voiceDemoText"
                      label="आवाज़ या कीबोर्ड से संपादित करें / Editable text"
                      value={voiceDemoText}
                      onChange={(event) => setVoiceDemoText(event.target.value)}
                    />
                  </Stack>
                </Stack>
              </BaseCard>
            </ContentStack>
          </Box>
        </SectionWrapper>
      </ContentStack>
    </ResponsiveContainer>
  );
}
