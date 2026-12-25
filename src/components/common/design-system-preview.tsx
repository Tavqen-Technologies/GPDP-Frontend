import {
  Box,
  Card,
  Checkbox,
  Container,
  Flex,
  Grid,
  GridItem,
  Heading,
  HStack,
  Input,
  RadioGroup,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Textarea,
  chakra,
  useRecipe,
} from '@chakra-ui/react';
import { LuTriangleAlert, LuBell, LuBuilding2, LuCircleCheck, LuClipboardList, LuFileText, LuHouse, LuInfo, LuMegaphone, LuSearch, LuShieldCheck, LuUsers, LuCircleX } from 'react-icons/lu';
import { useState } from 'react';
import { usePreferenceStore, type FontSizePreference } from '@/store';
import {
  badgeRecipe,
  buttonRecipe,
  COMPLAINT_STATUS_STYLES,
  ICON_SIZES,
  ICON_STROKE_WIDTH,
  PROJECT_STATUS_STYLES,
  VERIFICATION_STATUS_STYLES,
} from '@/theme';

const PRIMARY_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

const SPACING_ITEMS = [
  { token: '1', px: '4px' },
  { token: '2', px: '8px' },
  { token: '3', px: '12px' },
  { token: '4', px: '16px' },
  { token: '6', px: '24px' },
  { token: '8', px: '32px' },
  { token: '12', px: '48px' },
  { token: '16', px: '64px' },
] as const;

const RADII_ITEMS = ['sm', 'md', 'lg', 'xl', '2xl', 'full'] as const;
const SHADOW_ITEMS = ['xs', 'sm', 'md', 'lg', 'overlay', 'focus'] as const;

const FONT_SCALE_OPTIONS: { value: FontSizePreference; label: string }[] = [
  { value: 'sm', label: 'Small (15px)' },
  { value: 'md', label: 'Default (16px)' },
  { value: 'lg', label: 'Large (18px)' },
  { value: 'xl', label: 'Extra Large (20px)' },
];

export function DesignSystemPreview() {
  const getButtonStyles = useRecipe({ recipe: buttonRecipe });
  const getBadgeStyles = useRecipe({ recipe: badgeRecipe });

  const fontSize = usePreferenceStore((state) => state.fontSize);
  const setFontSize = usePreferenceStore((state) => state.setFontSize);
  const [selectedRadio, setSelectedRadio] = useState('water');

  return (
    <Container maxW="containerPage" px={{ base: 4, md: 6, lg: 8 }} py={{ base: 6, md: 10 }}>
      <Stack gap={{ base: 8, md: 12 }}>
        {/* Header & Accessibility Font Scale Switcher */}
        <Box layerStyle="dashboardPanel">
          <Stack gap={4}>
            <HStack flexWrap="wrap" justify="space-between" gap={3}>
              <chakra.span css={getBadgeStyles({ variant: 'info', size: 'md' })}>
                <LuInfo size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                Phase 03 — Development Preview Only
              </chakra.span>
              <HStack gap={3} flexWrap="wrap">
                <Text textStyle="caption" color="fg.muted">
                  TAVQEN Technologies • GPDP Design System
                </Text>
                <a
                  href="/design-system/components"
                  style={{ fontSize: '0.875rem', fontWeight: 600 }}
                >
                  View Component Showcase →
                </a>
              </HStack>
            </HStack>

            <Heading as="h1" textStyle="display">
              डिजिटल ग्राम पंचायत — डिज़ाइन सिस्टम
            </Heading>
            <Text textStyle="bodyLarge" color="fg.muted">
              नमस्ते नागरिक जी — Gram Panchayat Digital Platform (GPDP) unified design tokens,
              typography, accessible form controls, and responsive surfaces.
            </Text>

            <Box pt={2}>
              <Text textStyle="label" mb={2}>
                Accessibility Font Size (Preference Store):
              </Text>
              <HStack flexWrap="wrap" gap={2}>
                {FONT_SCALE_OPTIONS.map((option) => (
                  <chakra.button
                    key={option.value}
                    type="button"
                    onClick={() => setFontSize(option.value)}
                    css={getButtonStyles({
                      variant: fontSize === option.value ? 'primary' : 'outline',
                      size: 'sm',
                    })}
                    aria-pressed={fontSize === option.value}
                  >
                    {option.label}
                  </chakra.button>
                ))}
              </HStack>
            </Box>
          </Stack>
        </Box>

        {/* 1 & 2. Color Palette & Semantic Colors */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-colors">
          <Stack gap={6}>
            <Heading id="ds-colors" as="h2" textStyle="heading2">
              1–2. Color Palette & Semantic Tokens
            </Heading>

            <Stack gap={3}>
              <Text textStyle="label">Primary Blue Scale (primary.50 – primary.950)</Text>
              <SimpleGrid columns={{ base: 3, sm: 4, md: 6, lg: 11 }} gap={2}>
                {PRIMARY_SHADES.map((shade) => (
                  <Box
                    key={shade}
                    borderWidth="1px"
                    borderColor="border.default"
                    borderRadius="md"
                    overflow="hidden"
                  >
                    <Box h={12} bg={`primary.${shade}`} />
                    <Box p={2} bg="bg.surface">
                      <Text textStyle="caption" fontWeight="semibold">
                        {shade}
                      </Text>
                    </Box>
                  </Box>
                ))}
              </SimpleGrid>
            </Stack>

            <Stack gap={3}>
              <Text textStyle="label">Secondary, Surface & Semantic Tokens</Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} gap={3}>
                {[
                  { label: 'action.primary', bg: 'action.primary', fg: 'action.primary.fg' },
                  { label: 'action.secondary', bg: 'action.secondary', fg: 'action.secondary.fg' },
                  { label: 'bg.page', bg: 'bg.page', fg: 'fg.default' },
                  { label: 'bg.surface', bg: 'bg.surface', fg: 'fg.default' },
                  { label: 'bg.subtle', bg: 'bg.subtle', fg: 'fg.default' },
                  { label: 'status.success', bg: 'status.success', fg: 'fg.inverted' },
                  { label: 'status.warning', bg: 'status.warning', fg: 'fg.inverted' },
                  { label: 'status.error', bg: 'status.error', fg: 'fg.inverted' },
                  { label: 'status.info', bg: 'status.info', fg: 'fg.inverted' },
                  { label: 'fg.default', bg: 'fg.default', fg: 'fg.inverted' },
                ].map((token) => (
                  <Box
                    key={token.label}
                    bg={token.bg}
                    color={token.fg}
                    p={3}
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="border.default"
                  >
                    <Text textStyle="caption" fontWeight="semibold">
                      {token.label}
                    </Text>
                  </Box>
                ))}
              </SimpleGrid>
            </Stack>
          </Stack>
        </Box>

        {/* 3, 4 & 5. Typography Scale (Hindi & English) */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-typography">
          <Stack gap={4}>
            <Heading id="ds-typography" as="h2" textStyle="heading2">
              3–5. Typography Scale (Hindi-First & English)
            </Heading>
            <Stack gap={3} divideY="1px" divideColor="border.default">
              <Box pt={2}>
                <Text textStyle="caption" color="fg.muted">
                  display (40px desktop / 30px mobile)
                </Text>
                <Text textStyle="display">डिजिटल ग्राम पंचायत • Digital Gram Panchayat</Text>
              </Box>
              <Box pt={3}>
                <Text textStyle="caption" color="fg.muted">
                  heading1 (32px / 26px)
                </Text>
                <Text textStyle="heading1">नमस्ते नागरिक जी — Welcome Citizen</Text>
              </Box>
              <Box pt={3}>
                <Text textStyle="caption" color="fg.muted">
                  heading2 (28px / 23px)
                </Text>
                <Text textStyle="heading2">सरकारी योजनाएं एवं ग्राम सभा बैठक</Text>
              </Box>
              <Box pt={3}>
                <Text textStyle="caption" color="fg.muted">
                  heading3 (24px / 20px)
                </Text>
                <Text textStyle="heading3">मेरी शिकायतें एवं ताज़ा सूचनाएं</Text>
              </Box>
              <Box pt={3}>
                <Text textStyle="caption" color="fg.muted">
                  heading4 (20px / 18px)
                </Text>
                <Text textStyle="heading4">पंचायत सदस्य — Panchayat Members</Text>
              </Box>
              <Box pt={3}>
                <Text textStyle="caption" color="fg.muted">
                  bodyLarge (18px) / bodyMedium (16px) / bodySmall (14px) / caption (13–14px)
                </Text>
                <Text textStyle="bodyLarge">
                  शिकायत की स्थिति ऑनलाइन जांचें और ग्राम विकास कार्यों की पारदर्शी जानकारी प्राप्त करें।
                </Text>
                <Text textStyle="bodyMedium" color="fg.muted" mt={1}>
                  Track complaint status online and view transparent details of village development
                  works.
                </Text>
                <Text textStyle="bodySmall" color="fg.subtle" mt={1}>
                  अंतिम अद्यतन: 16 दिसम्बर 2026 • Last updated: 16 Dec 2026
                </Text>
              </Box>
            </Stack>
          </Stack>
        </Box>

        {/* 6 & 7. Button Variants & Sizes */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-buttons">
          <Stack gap={5}>
            <Heading id="ds-buttons" as="h2" textStyle="heading2">
              6–7. Button Variants, Sizes & Focus States
            </Heading>

            <Stack gap={2}>
              <Text textStyle="label">Variants (Keyboard Tab to inspect Focus Ring)</Text>
              <Flex wrap="wrap" gap={3}>
                <chakra.button
                  type="button"
                  css={getButtonStyles({ variant: 'primary', size: 'md' })}
                >
                  <LuMegaphone
                    size={ICON_SIZES.md}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  शिकायत दर्ज करें
                </chakra.button>
                <chakra.button
                  type="button"
                  css={getButtonStyles({ variant: 'secondary', size: 'md' })}
                >
                  सरकारी योजनाएं
                </chakra.button>
                <chakra.button
                  type="button"
                  css={getButtonStyles({ variant: 'outline', size: 'md' })}
                >
                  मेरी शिकायतें
                </chakra.button>
                <chakra.button
                  type="button"
                  css={getButtonStyles({ variant: 'ghost', size: 'md' })}
                >
                  ताज़ा सूचनाएं
                </chakra.button>
                <chakra.button
                  type="button"
                  css={getButtonStyles({ variant: 'success', size: 'md' })}
                >
                  सत्यापित करें
                </chakra.button>
                <chakra.button
                  type="button"
                  css={getButtonStyles({ variant: 'danger', size: 'md' })}
                >
                  अस्वीकार करें
                </chakra.button>
                <chakra.button type="button" css={getButtonStyles({ variant: 'link', size: 'md' })}>
                  विवरण देखें
                </chakra.button>
                <chakra.button
                  type="button"
                  disabled
                  css={getButtonStyles({ variant: 'primary', size: 'md' })}
                >
                  Disabled
                </chakra.button>
              </Flex>
            </Stack>

            <Stack gap={2}>
              <Text textStyle="label">Sizes (sm, md [44px min], lg, xl)</Text>
              <Flex wrap="wrap" align="center" gap={3}>
                {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                  <chakra.button
                    key={sz}
                    type="button"
                    css={getButtonStyles({ variant: 'primary', size: sz })}
                  >
                    Size {sz.toUpperCase()}
                  </chakra.button>
                ))}
              </Flex>
            </Stack>
          </Stack>
        </Box>

        {/* 8 & 9. Form Input States, Checkbox & Radio */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-forms">
          <Stack gap={5}>
            <Heading id="ds-forms" as="h2" textStyle="heading2">
              8–9. Form Inputs, Checkbox & Radio States
            </Heading>

            <SimpleGrid columns={{ base: 1, md: 2 }} gap={5}>
              <Stack gap={1.5}>
                <chakra.label textStyle="label" htmlFor="ds-input-default">
                  नागरिक का नाम / Citizen Name (Default)
                </chakra.label>
                <Input id="ds-input-default" placeholder="उदा. रमेश कुमार शर्मा" />
                <Text textStyle="caption" color="fg.muted">
                  न्यूनतम 44px ऊँचाई के साथ स्पष्ट बॉर्डर
                </Text>
              </Stack>

              <Stack gap={1.5}>
                <chakra.label textStyle="label" htmlFor="ds-input-search">
                  खोजें / Search
                </chakra.label>
                <Box position="relative">
                  <Input id="ds-input-search" pl={10} placeholder="शिकायत संख्या या योजना खोजें..." />
                  <Box
                    position="absolute"
                    left={3}
                    top="50%"
                    transform="translateY(-50%)"
                    color="fg.subtle"
                    pointerEvents="none"
                  >
                    <LuSearch
                      size={ICON_SIZES.sm}
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </Box>
                </Box>
              </Stack>

              <Stack gap={1.5}>
                <chakra.label textStyle="label" htmlFor="ds-input-error">
                  मोबाइल नंबर (Error State)
                </chakra.label>
                <Input
                  id="ds-input-error"
                  aria-invalid="true"
                  defaultValue="12345"
                  aria-describedby="ds-input-error-msg"
                />
                <Text
                  id="ds-input-error-msg"
                  textStyle="caption"
                  color="status.error"
                  fontWeight="medium"
                >
                  कृपया मान्य 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।
                </Text>
              </Stack>

              <Stack gap={1.5}>
                <chakra.label textStyle="label" htmlFor="ds-input-success">
                  सत्यापित पंचायत कोड (Success & Disabled)
                </chakra.label>
                <HStack gap={3}>
                  <Input
                    id="ds-input-success"
                    data-status="success"
                    defaultValue="GP-001"
                    readOnly
                  />
                  <Input defaultValue="निष्क्रिय फ़ील्ड" disabled />
                </HStack>
              </Stack>

              <Stack gap={1.5}>
                <chakra.label textStyle="label" htmlFor="ds-textarea">
                  शिकायत विवरण / Complaint Description
                </chakra.label>
                <Textarea
                  id="ds-textarea"
                  placeholder="अपनी समस्या का संक्षिप्त विवरण हिंदी या अंग्रेजी में लिखें..."
                />
              </Stack>

              <Stack gap={4}>
                <Box>
                  <Text textStyle="label" mb={2}>
                    Checkbox
                  </Text>
                  <Checkbox.Root defaultChecked>
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>मैं ग्राम सभा की सूचनाएं प्राप्त करना चाहता हूँ</Checkbox.Label>
                  </Checkbox.Root>
                </Box>

                <Box>
                  <Text textStyle="label" mb={2}>
                    Radio Group
                  </Text>
                  <RadioGroup.Root
                    value={selectedRadio}
                    onValueChange={(details) => {
                      if (details.value) setSelectedRadio(details.value);
                    }}
                  >
                    <HStack wrap="wrap" gap={4}>
                      <RadioGroup.Item value="water">
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemControl />
                        <RadioGroup.ItemText>पेयजल / Water</RadioGroup.ItemText>
                      </RadioGroup.Item>
                      <RadioGroup.Item value="road">
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemControl />
                        <RadioGroup.ItemText>सड़क / Road</RadioGroup.ItemText>
                      </RadioGroup.Item>
                    </HStack>
                  </RadioGroup.Root>
                </Box>
              </Stack>
            </SimpleGrid>
          </Stack>
        </Box>

        {/* 10. Card Variants & Layer Styles */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-cards">
          <Stack gap={5}>
            <Heading id="ds-cards" as="h2" textStyle="heading2">
              10. Card & Surface Variants
            </Heading>

            <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
              <Card.Root variant="outline">
                <Card.Header>
                  <Card.Title>ताज़ा सूचनाएं (Default Card)</Card.Title>
                  <Card.Description>ग्राम सभा बैठक 25 दिसम्बर को प्रातः 11 बजे।</Card.Description>
                </Card.Header>
                <Card.Body>
                  <Text textStyle="bodySmall">सभी वार्ड सदस्यों और नागरिकों की उपस्थिति अपेक्षित है।</Text>
                </Card.Body>
              </Card.Root>

              <Box layerStyle="noticeCard">
                <Stack gap={2}>
                  <Text textStyle="heading4">ग्राम सभा बैठक (Notice Surface)</Text>
                  <Text textStyle="bodySmall" color="fg.muted">
                    वाटर सप्लाई रखरखाव सूचना — वार्ड 01 से 04
                  </Text>
                </Stack>
              </Box>

              <Box layerStyle="schemeCard">
                <Stack gap={2}>
                  <Text textStyle="heading4">सरकारी योजनाएं (Scheme Surface)</Text>
                  <Text textStyle="bodySmall" color="fg.muted">
                    पात्रता मानदंड और आवेदन प्रक्रिया देखें।
                  </Text>
                </Stack>
              </Box>
            </SimpleGrid>
          </Stack>
        </Box>

        {/* 11 & 12. Status Badges & Alerts */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-status">
          <Stack gap={5}>
            <Heading id="ds-status" as="h2" textStyle="heading2">
              11–12. Status Badges & Alert Feedback
            </Heading>

            <Stack gap={2}>
              <Text textStyle="label">
                Complaint, Project & Verification Statuses (Icon + Text)
              </Text>
              <Flex wrap="wrap" gap={2}>
                {(
                  [
                    { label: 'दर्ज / Submitted', cfg: COMPLAINT_STATUS_STYLES.SUBMITTED },
                    { label: 'प्रक्रियाधीन / In Progress', cfg: COMPLAINT_STATUS_STYLES.IN_PROGRESS },
                    { label: 'निराकृत / Resolved', cfg: COMPLAINT_STATUS_STYLES.RESOLVED },
                    { label: 'अस्वीकृत / Rejected', cfg: COMPLAINT_STATUS_STYLES.REJECTED },
                    { label: 'पूर्ण / Completed', cfg: PROJECT_STATUS_STYLES.COMPLETED },
                    { label: 'विलंबित / Delayed', cfg: PROJECT_STATUS_STYLES.DELAYED },
                    { label: 'सत्यापित / Verified', cfg: VERIFICATION_STATUS_STYLES.VERIFIED },
                  ] as const
                ).map((item) => (
                  <chakra.span
                    key={item.label}
                    css={getBadgeStyles({ variant: item.cfg.tone, size: 'md' })}
                  >
                    <LuCircleCheck
                      size={ICON_SIZES.sm}
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    {item.label}
                  </chakra.span>
                ))}
              </Flex>
            </Stack>

            <SimpleGrid columns={{ base: 1, md: 2 }} gap={3}>
              {[
                {
                  status: 'success' as const,
                  title: 'शिकायत दर्ज हुई',
                  desc: 'शिकायत संख्या GPDP-2026-041 सफलतापूर्वक दर्ज की गई।',
                  icon: LuCircleCheck,
                },
                {
                  status: 'info' as const,
                  title: 'ग्राम सभा सूचना',
                  desc: 'आगामी ग्राम सभा बैठक की कार्यसूची प्रकाशित की गई है।',
                  icon: LuInfo,
                },
                {
                  status: 'warning' as const,
                  title: 'कम नेटवर्क चेतावनी',
                  desc: 'अधिकतम 5 MB तक की फ़ाइल ही अपलोड करें।',
                  icon: LuTriangleAlert,
                },
                {
                  status: 'error' as const,
                  title: 'सत्यापन त्रुटि',
                  desc: 'दस्तावेज़ अपलोड नहीं हो सका। कृपया पुनः प्रयास करें।',
                  icon: LuCircleX,
                },
              ].map((alert) => {
                const IconComp = alert.icon;
                return (
                  <Box
                    key={alert.status}
                    role="status"
                    bg={`status.${alert.status}.subtle`}
                    color={`status.${alert.status}.fg`}
                    borderWidth="1px"
                    borderColor={`status.${alert.status}.border`}
                    borderRadius="md"
                    p={4}
                  >
                    <HStack align="flex-start" gap={3}>
                      <IconComp
                        size={ICON_SIZES.md}
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      <Stack gap={0.5}>
                        <Text fontWeight="semibold" fontSize="md">
                          {alert.title}
                        </Text>
                        <Text fontSize="sm">{alert.desc}</Text>
                      </Stack>
                    </HStack>
                  </Box>
                );
              })}
            </SimpleGrid>
          </Stack>
        </Box>

        {/* 13, 14, 15 & 16. Icons, Spacing, Radii, Shadows */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-tokens">
          <Stack gap={6}>
            <Heading id="ds-tokens" as="h2" textStyle="heading2">
              13–16. Icons, Spacing, Border Radius & Shadows
            </Heading>

            <Stack gap={2}>
              <Text textStyle="label">Lucide React Icon Sizes (Stroke {ICON_STROKE_WIDTH})</Text>
              <Flex wrap="wrap" align="center" gap={6}>
                <HStack gap={2}>
                  <LuHouse size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  <Text textStyle="caption">sm (16px)</Text>
                </HStack>
                <HStack gap={2}>
                  <LuBell size={ICON_SIZES.md} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  <Text textStyle="caption">md (20px)</Text>
                </HStack>
                <HStack gap={2}>
                  <LuFileText
                    size={ICON_SIZES.lg}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <Text textStyle="caption">lg (24px)</Text>
                </HStack>
                <HStack gap={2}>
                  <LuUsers size={ICON_SIZES.xl} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  <Text textStyle="caption">xl (32px)</Text>
                </HStack>
                <HStack gap={2}>
                  <LuBuilding2
                    size={ICON_SIZES.service}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <Text textStyle="caption">service (40px)</Text>
                </HStack>
              </Flex>
            </Stack>

            <Stack gap={2}>
              <Text textStyle="label">4px Spacing Scale</Text>
              <Stack gap={2}>
                {SPACING_ITEMS.map((item) => (
                  <HStack key={item.token} gap={3}>
                    <Text textStyle="caption" w="16">
                      space.{item.token} ({item.px})
                    </Text>
                    <Box h={3} w={item.token} bg="action.primary" borderRadius="sm" />
                  </HStack>
                ))}
              </Stack>
            </Stack>

            <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} gap={3}>
              {RADII_ITEMS.map((r) => (
                <Box
                  key={r}
                  p={4}
                  bg="bg.subtle"
                  borderWidth="1px"
                  borderColor="border.strong"
                  borderRadius={r}
                  textAlign="center"
                >
                  <Text textStyle="caption" fontWeight="semibold">
                    radius.{r}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>

            <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} gap={3}>
              {SHADOW_ITEMS.map((sh) => (
                <Box
                  key={sh}
                  p={4}
                  bg="bg.surface"
                  borderWidth="1px"
                  borderColor="border.default"
                  borderRadius="md"
                  boxShadow={sh}
                  textAlign="center"
                >
                  <Text textStyle="caption" fontWeight="semibold">
                    shadow.{sh}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </Stack>
        </Box>

        {/* 17 & 18. Table & Responsive 12-Column Grid */}
        <Box layerStyle="cardDefault" as="section" aria-labelledby="ds-table-grid">
          <Stack gap={6}>
            <Heading id="ds-table-grid" as="h2" textStyle="heading2">
              17–18. Responsive Table & 12-Column Grid
            </Heading>

            <Box overflowX="auto">
              <Table.Root variant="outline" size="md" interactive>
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeader>शिकायत ID</Table.ColumnHeader>
                    <Table.ColumnHeader>विषय</Table.ColumnHeader>
                    <Table.ColumnHeader>वार्ड</Table.ColumnHeader>
                    <Table.ColumnHeader>शिकायत की स्थिति</Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  <Table.Row>
                    <Table.Cell fontWeight="medium">GP-CMP-101</Table.Cell>
                    <Table.Cell>हैंडपंप मरम्मत अनुरोध</Table.Cell>
                    <Table.Cell>वार्ड 04</Table.Cell>
                    <Table.Cell>
                      <chakra.span css={getBadgeStyles({ variant: 'warning', size: 'sm' })}>
                        <LuClipboardList
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        प्रक्रियाधीन
                      </chakra.span>
                    </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                    <Table.Cell fontWeight="medium">GP-CMP-102</Table.Cell>
                    <Table.Cell>स्ट्रीट लाइट सुधार</Table.Cell>
                    <Table.Cell>वार्ड 02</Table.Cell>
                    <Table.Cell>
                      <chakra.span css={getBadgeStyles({ variant: 'success', size: 'sm' })}>
                        <LuShieldCheck
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        निराकृत
                      </chakra.span>
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              </Table.Root>
            </Box>

            <Grid templateColumns={{ base: '1fr', md: 'repeat(12, 1fr)' }} gap={4}>
              <GridItem colSpan={{ base: 1, md: 8 }}>
                <Box layerStyle="infoCard">
                  <Text textStyle="label">
                    8-Column Main Content (Desktop) / Full-Width (Mobile)
                  </Text>
                </Box>
              </GridItem>
              <GridItem colSpan={{ base: 1, md: 4 }}>
                <Box layerStyle="infoCard">
                  <Text textStyle="label">4-Column Summary Panel</Text>
                </Box>
              </GridItem>
            </Grid>
          </Stack>
        </Box>
      </Stack>
    </Container>
  );
}
