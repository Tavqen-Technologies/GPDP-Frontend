import { Badge, Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { LuArrowDown, LuArrowUp, LuCircleCheck, LuEye, LuMapPin, LuShield, LuToggleLeft, LuToggleRight } from 'react-icons/lu';
import { useState } from 'react';
import { AppButton } from '@/components/ui/button';
import { TextField } from '@/components/forms/text-field';
import { ICON_STROKE_WIDTH } from '@/theme';
import { PERMISSIONS, type AppLocale, type Permission, type UserRole } from '@/types';
import type {
  AdminAuditLogEntry,
  AdminModuleToggleItem,
  AdminRolePermissionRow,
  AdminVillageConfigState,
  AttendanceSheetEntry,
  KotwarRouteStopItem,
  PortalRoleSlug,
} from '../types';
import type { PortalActionPayload } from '../services/portal.service';
import { CsvExportButton, exportPortalCsv, PortalSectionCard, PortalStatusBadge } from './PortalPrimitives';

export function AttendanceMatrixWidget({
  roleSlug,
  entries,
  locale,
  onAction,
}: {
  roleSlug: PortalRoleSlug;
  entries: AttendanceSheetEntry[];
  locale: AppLocale;
  onAction: (payload: PortalActionPayload) => Promise<void>;
}) {
  const isMate = roleSlug === 'mate';
  const [remarkById, setRemarkById] = useState<Record<string, string>>({});

  return (
    <PortalSectionCard
      title={
        isMate
          ? locale === 'hi'
            ? 'दैनिक मनरेगा मस्टर #44 उपस्थिति पत्रक (मेट)'
            : 'Daily MGNREGA Muster #44 Attendance Sheet (Mate)'
          : locale === 'hi'
            ? 'मेट उपस्थिति सत्यापन एवं मस्टर अनुमोदन (GRS)'
            : 'Mate Attendance Verification & Muster Approval (GRS)'
      }
      subtitle={
        locale === 'hi'
          ? 'वार्ड 09 नहर मेड़ बंधान कार्य — उपस्थित/अनुपस्थित और सत्यापन स्थिति लाइव अपडेट करें।'
          : 'Ward 09 Canal Bunding Work — toggle attendance, verify, or return entries live.'
      }
      action={
        isMate ? (
          <AppButton
            size="sm"
            variant="primary"
            onClick={() => onAction({ actionType: 'SUBMIT_ALL_ATTENDANCE' })}
          >
            <LuCircleCheck size={15} strokeWidth={ICON_STROKE_WIDTH} />
            {locale === 'hi' ? 'पूरी शीट GRS को भेजें' : 'Submit All to GRS'}
          </AppButton>
        ) : (
          <CsvExportButton
            label={locale === 'hi' ? 'मस्टर CSV निर्यात' : 'Export Muster CSV'}
            onExport={() =>
              exportPortalCsv(
                'mgnrega-muster-44.csv',
                ['Worker', 'JobCard', 'Ward', 'Present', 'FlaggedMissing', 'VerificationStatus'],
                entries.map((e) => [
                  e.workerName,
                  e.jobCardNo,
                  e.wardNumber,
                  e.present ? 'PRESENT' : 'ABSENT',
                  String(e.flaggedMissing),
                  e.verificationStatus,
                ]),
              )
            }
          />
        )
      }
    >
      <Box overflowX="auto">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#E4F3FF', color: '#191D20' }}>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'श्रमिक एवं जॉब कार्ड' : 'Worker & Job Card'}</th>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'उपस्थिति' : 'Attendance'}</th>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'सत्यापन स्थिति' : 'Status'}</th>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'टिप्पणी / कार्रवाई' : 'Note & Action'}</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid #E6EDF4' }}>
                <td style={{ padding: '12px' }}>
                  <Text fontWeight="700" color="#191D20">{row.workerName}</Text>
                  <Text fontSize="0.75rem" color="#566779">{row.jobCardNo} • {locale === 'hi' ? `वार्ड ${row.wardNumber}` : `Ward ${row.wardNumber}`}</Text>
                </td>
                <td style={{ padding: '12px' }}>
                  <HStack gap="2">
                    <PortalStatusBadge
                      tone={row.present ? 'completed' : 'rejected'}
                      label={
                        row.present
                          ? locale === 'hi'
                            ? 'उपस्थित'
                            : 'Present'
                          : locale === 'hi'
                            ? 'अनुपस्थित'
                            : 'Absent'
                      }
                    />
                    {isMate ? (
                      <AppButton
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          onAction({
                            actionType: 'UPDATE_ATTENDANCE',
                            attendanceId: row.id,
                            present: !row.present,
                          })
                        }
                      >
                        {locale === 'hi' ? 'बदलें' : 'Toggle'}
                      </AppButton>
                    ) : null}
                  </HStack>
                </td>
                <td style={{ padding: '12px' }}>
                  <PortalStatusBadge
                    tone={
                      row.verificationStatus === 'VERIFIED'
                        ? 'completed'
                        : row.verificationStatus === 'RETURNED'
                          ? 'returned'
                          : 'info'
                    }
                    label={row.verificationStatus}
                  />
                  {row.grsRemark ? (
                    <Text fontSize="0.75rem" color="#C2410C" mt="1">{row.grsRemark}</Text>
                  ) : null}
                </td>
                <td style={{ padding: '12px' }}>
                  <Flex gap="2" alignItems="center" flexWrap="wrap">
                    <input
                      type="text"
                      value={remarkById[row.id] ?? ''}
                      onChange={(e) => setRemarkById((prev) => ({ ...prev, [row.id]: e.target.value }))}
                      placeholder={locale === 'hi' ? 'टिप्पणी लिखें...' : 'Add note...'}
                      style={{
                        border: '1px solid #D7E1EB',
                        borderRadius: '10px',
                        padding: '8px 12px',
                        fontSize: '0.8125rem',
                        color: '#191D20',
                        minWidth: '150px',
                      }}
                    />
                    {isMate ? (
                      <AppButton
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          onAction({
                            actionType: 'UPDATE_ATTENDANCE',
                            attendanceId: row.id,
                            flaggedMissing: false,
                            nextStatusKey: 'SUBMITTED',
                            note:
                              remarkById[row.id] ||
                              (locale === 'hi'
                                ? 'मेट द्वारा सुधार कर पुनः भेजा गया'
                                : 'Corrected and resubmitted by Mate'),
                          })
                        }
                      >
                        {locale === 'hi' ? 'पुनः भेजें' : 'Resubmit'}
                      </AppButton>
                    ) : (
                      <HStack gap="1.5">
                        <AppButton
                          size="sm"
                          variant="primary"
                          onClick={() =>
                            onAction({
                              actionType: 'UPDATE_ATTENDANCE',
                              attendanceId: row.id,
                              nextStatusKey: 'VERIFIED',
                              note:
                                remarkById[row.id] ||
                                (locale === 'hi' ? 'GRS द्वारा सत्यापित' : 'Verified by GRS'),
                            })
                          }
                        >
                          {locale === 'hi' ? 'सत्यापित' : 'Verify'}
                        </AppButton>
                        <AppButton
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            onAction({
                              actionType: 'UPDATE_ATTENDANCE',
                              attendanceId: row.id,
                              nextStatusKey: 'RETURNED',
                              note:
                                remarkById[row.id] ||
                                (locale === 'hi' ? 'सुधार हेतु वापस' : 'Returned for correction'),
                            })
                          }
                        >
                          {locale === 'hi' ? 'वापस करें' : 'Return'}
                        </AppButton>
                      </HStack>
                    )}
                  </Flex>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </PortalSectionCard>
  );
}

export function KotwarRoutePlannerWidget({
  stops,
  locale,
  onAction,
}: {
  stops: KotwarRouteStopItem[];
  locale: AppLocale;
  onAction: (payload: PortalActionPayload) => Promise<void>;
}) {
  return (
    <PortalSectionCard
      title={locale === 'hi' ? 'गांव वितरण मार्ग योजना (बिना बाहरी मैप)' : 'Village Delivery Route Plan (Offline-Ready)'}
      subtitle={locale === 'hi' ? 'वार्ड पड़ाव का क्रम तय करें और प्रारंभ / पूर्ण / छूटा दर्ज करें।' : 'Reorder delivery stops and mark progress offline-safely.'}
    >
      <Stack gap="3">
        {stops.map((stop, index) => (
          <Flex
            key={stop.id}
            p="4"
            borderWidth="1px"
            borderColor="#E6EDF4"
            borderRadius="16px"
            bg="#F6FAFD"
            alignItems={{ base: 'flex-start', md: 'center' }}
            justifyContent="space-between"
            gap="3"
            direction={{ base: 'column', md: 'row' }}
          >
            <HStack gap="3" alignItems="flex-start">
              <Flex w="34px" h="34px" borderRadius="full" bg="#DFE8FF" color="#075A95" fontWeight="700" alignItems="center" justifyContent="center" flexShrink={0}>
                {stop.order}
              </Flex>
              <Stack gap="0.5">
                <HStack gap="2" flexWrap="wrap">
                  <Text fontWeight="700" color="#191D20">
                    {stop.locationName[locale]}
                  </Text>
                  <Badge bg="#FFFFFF" borderWidth="1px" borderColor="#D7E1EB" color="#344553" borderRadius="full" px="2.5">
                    <LuMapPin size={12} style={{ display: 'inline', marginRight: '3px' }} />
                    {locale === 'hi' ? `वार्ड ${stop.wardNumber}` : `Ward ${stop.wardNumber}`}
                  </Badge>
                </HStack>
                <Text fontSize="0.8125rem" color="#566779">
                  {stop.note} • {stop.deliveryCount} {locale === 'hi' ? 'आवास' : 'houses'}
                </Text>
              </Stack>
            </HStack>

            <HStack gap="2" flexWrap="wrap">
              <PortalStatusBadge
                tone={stop.status === 'COMPLETED' ? 'completed' : stop.status === 'MISSED' ? 'returned' : stop.status === 'IN_PROGRESS' ? 'inProgress' : 'pending'}
                label={stop.status}
              />
              <AppButton
                size="sm"
                variant="outline"
                disabled={index === 0}
                aria-label="Move stop up"
                onClick={() => onAction({ actionType: 'UPDATE_ROUTE_STOP', stopId: stop.id, moveDirection: 'UP' })}
              >
                <LuArrowUp size={14} />
              </AppButton>
              <AppButton
                size="sm"
                variant="outline"
                disabled={index === stops.length - 1}
                aria-label="Move stop down"
                onClick={() => onAction({ actionType: 'UPDATE_ROUTE_STOP', stopId: stop.id, moveDirection: 'DOWN' })}
              >
                <LuArrowDown size={14} />
              </AppButton>
              <AppButton
                size="sm"
                variant="primary"
                onClick={() => onAction({ actionType: 'UPDATE_ROUTE_STOP', stopId: stop.id, nextStatusKey: 'COMPLETED' })}
              >
                {locale === 'hi' ? 'पूर्ण' : 'Complete'}
              </AppButton>
              <AppButton
                size="sm"
                variant="secondary"
                onClick={() => onAction({ actionType: 'UPDATE_ROUTE_STOP', stopId: stop.id, nextStatusKey: 'MISSED' })}
              >
                {locale === 'hi' ? 'छूटा' : 'Missed'}
              </AppButton>
            </HStack>
          </Flex>
        ))}
      </Stack>
    </PortalSectionCard>
  );
}

const KEY_MATRIX_PERMISSIONS: readonly Permission[] = [
  PERMISSIONS.NOTICE_READ,
  PERMISSIONS.NOTICE_PUBLISH,
  PERMISSIONS.COMPLAINT_REVIEW,
  PERMISSIONS.PROJECT_UPDATE,
  PERMISSIONS.ATTENDANCE_VERIFY,
  PERMISSIONS.BUSINESS_VERIFY,
];

export function AdminPermissionsMatrixWidget({
  rows,
  locale,
  onToggle,
}: {
  rows: AdminRolePermissionRow[];
  locale: AppLocale;
  onToggle: (targetRole: UserRole, permissionKey: Permission, enabled: boolean) => Promise<void>;
}) {
  return (
    <PortalSectionCard
      title={locale === 'hi' ? '11 भूमिकाएं एवं डिनाय-बाय-डिफ़ॉल्ट अनुमति मैट्रिक्स' : '11-Role Deny-by-Default Permission Matrix'}
      subtitle={locale === 'hi' ? 'नोट: वास्तविक बैकएंड में भी सर्वर स्तर पर अनुमति प्रवर्तन अनिवार्य है।' : 'UI control matrix; real server enforcement required in future backend APIs.'}
    >
      <Box overflowX="auto">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#E4F3FF', color: '#191D20' }}>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'भूमिका' : 'Role'}</th>
              {KEY_MATRIX_PERMISSIONS.map((perm) => (
                <th key={perm} style={{ textAlign: 'center', padding: '12px 8px', fontSize: '0.75rem', fontWeight: 700 }}>
                  {perm}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.role} style={{ borderBottom: '1px solid #E6EDF4' }}>
                <td style={{ padding: '12px', fontWeight: 700, color: '#191D20' }}>
                  {row.roleLabel[locale]}
                </td>
                {KEY_MATRIX_PERMISSIONS.map((perm) => {
                  const enabled = Boolean(row.permissions[perm]);
                  return (
                    <td key={perm} style={{ textAlign: 'center', padding: '10px 8px' }}>
                      <input
                        type="checkbox"
                        aria-label={`${row.role} ${perm}`}
                        checked={enabled}
                        onChange={(e) => onToggle(row.role, perm, e.target.checked)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </PortalSectionCard>
  );
}

export function AdminModulesWidget({
  modules,
  locale,
  onToggle,
}: {
  modules: AdminModuleToggleItem[];
  locale: AppLocale;
  onToggle: (moduleId: string, channel: 'citizen' | 'officials') => Promise<void>;
}) {
  return (
    <PortalSectionCard
      title={locale === 'hi' ? 'पोर्टल मॉड्यूल नियंत्रण व निर्भरता स्थिति' : 'Portal Module Flags & Dependency Check'}
      subtitle={locale === 'hi' ? 'नागरिक एवं अधिकारी पोर्टल हेतु मॉड्यूल दृश्यता नियंत्रित करें।' : 'Control module activation for Citizen and Official portals.'}
    >
      <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap="4">
        {modules.map((mod) => (
          <Box key={mod.id} p="4" borderWidth="1px" borderColor="#E6EDF4" borderRadius="18px" bg="#F6FAFD">
            <Stack gap="3">
              <Flex justifyContent="space-between" alignItems="center" gap="2">
                <Text fontWeight="700" color="#191D20">{mod.label[locale]}</Text>
                {mod.dependsOn ? (
                  <Badge bg="#F1E8FF" color="#6838A2" borderRadius="full" px="2.5">
                    {locale === 'hi' ? `निर्भर: ${mod.dependsOn}` : `Depends: ${mod.dependsOn}`}
                  </Badge>
                ) : null}
              </Flex>
              <HStack justifyContent="space-between">
                <Text fontSize="0.875rem" color="#344553">{locale === 'hi' ? 'नागरिक पोर्टल' : 'Citizen Portal'}</Text>
                <AppButton size="sm" variant={mod.enabledForCitizen ? 'primary' : 'outline'} onClick={() => onToggle(mod.id, 'citizen')}>
                  {mod.enabledForCitizen ? <LuToggleRight size={15} /> : <LuToggleLeft size={15} />}
                  {mod.enabledForCitizen ? (locale === 'hi' ? 'सक्रिय' : 'Enabled') : locale === 'hi' ? 'निष्क्रिय' : 'Disabled'}
                </AppButton>
              </HStack>
              <HStack justifyContent="space-between">
                <Text fontSize="0.875rem" color="#344553">{locale === 'hi' ? 'अधिकारी पोर्टल' : 'Official Portals'}</Text>
                <AppButton size="sm" variant={mod.enabledForOfficials ? 'primary' : 'outline'} onClick={() => onToggle(mod.id, 'officials')}>
                  {mod.enabledForOfficials ? <LuToggleRight size={15} /> : <LuToggleLeft size={15} />}
                  {mod.enabledForOfficials ? (locale === 'hi' ? 'सक्रिय' : 'Enabled') : locale === 'hi' ? 'निष्क्रिय' : 'Disabled'}
                </AppButton>
              </HStack>
            </Stack>
          </Box>
        ))}
      </Grid>
    </PortalSectionCard>
  );
}

export function AdminVillageConfigWidget({
  config,
  locale,
  onSave,
}: {
  config: AdminVillageConfigState;
  locale: AppLocale;
  onSave: (district: string, pincode: string) => Promise<void>;
}) {
  const [district, setDistrict] = useState(config.districtName[locale]);
  const [pincode, setPincode] = useState(config.pincode);

  return (
    <PortalSectionCard
      title={locale === 'hi' ? 'एकल ग्राम पंचायत विन्यास (मल्टी-विलेज विस्तार तैयार)' : 'Single-Village Configuration (Multi-Village Ready)'}
      subtitle={locale === 'hi' ? `टेनेंट कोड: ${config.activeTenantCode} • ${config.totalWards} वार्ड` : `Tenant Code: ${config.activeTenantCode} • ${config.totalWards} Wards`}
    >
      <Stack gap="4" maxW="540px">
        <HStack gap="2">
          <LuShield size={17} color="#075A95" />
          <Text fontSize="0.875rem" fontWeight="600" color="#075A95">
            {config.villageName[locale]} ({config.stateName[locale]})
          </Text>
        </HStack>
        <TextField label={locale === 'hi' ? 'जिला नाम' : 'District Name'} value={district} onChange={(e) => setDistrict(e.target.value)} />
        <TextField label={locale === 'hi' ? 'पिन कोड' : 'Pincode'} value={pincode} onChange={(e) => setPincode(e.target.value)} />
        <AppButton variant="primary" onClick={() => onSave(district, pincode)}>
          {locale === 'hi' ? 'ग्राम सेटिंग्स सुरक्षित करें' : 'Save Village Settings'}
        </AppButton>
      </Stack>
    </PortalSectionCard>
  );
}

export function AdminAuditLogsWidget({
  logs,
  locale,
}: {
  logs: AdminAuditLogEntry[];
  locale: AppLocale;
}) {
  const [filterResult, setFilterResult] = useState<'ALL' | 'SUCCESS' | 'DENIED'>('ALL');
  const filtered = logs.filter((l) => filterResult === 'ALL' || l.result === filterResult);

  return (
    <PortalSectionCard
      title={locale === 'hi' ? 'सिस्टम ऑडिट एवं सुरक्षा लॉग' : 'System Audit & Security Logs'}
      action={
        <HStack gap="2" flexWrap="wrap">
          {(['ALL', 'SUCCESS', 'DENIED'] as const).map((tab) => {
            const isSelected = filterResult === tab;
            return (
              <AppButton
                key={tab}
                size="sm"
                variant="outline"
                bg={isSelected ? '#DFE8FF' : '#FFFFFF'}
                color={isSelected ? '#174D88' : '#344553'}
                borderColor={isSelected ? '#075A95' : '#D7E1EB'}
                _hover={{ bg: isSelected ? '#DFE8FF' : '#F6FAFD', color: isSelected ? '#174D88' : '#075A95' }}
                onClick={() => setFilterResult(tab)}
              >
                {tab}
              </AppButton>
            );
          })}
          <CsvExportButton
            label="CSV"
            onExport={() =>
              exportPortalCsv(
                'gpdp-audit-logs.csv',
                ['Timestamp', 'Actor', 'Role', 'Action', 'Target', 'Result'],
                filtered.map((l) => [l.timestamp, l.actorName, l.actorRole, l.action, l.target, l.result]),
              )
            }
          />
        </HStack>
      }
    >
      <Box overflowX="auto">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#E4F3FF', color: '#191D20' }}>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'अभिनेता' : 'Actor'}</th>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'कार्रवाई' : 'Action'}</th>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'मॉड्यूल' : 'Module'}</th>
              <th style={{ textAlign: 'left', padding: '12px', fontSize: '0.8125rem', fontWeight: 700 }}>{locale === 'hi' ? 'परिणाम' : 'Result'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((log) => (
              <tr key={log.id} style={{ borderBottom: '1px solid #E6EDF4' }}>
                <td style={{ padding: '12px' }}>
                  <Text fontWeight="600" color="#191D20">{log.actorName}</Text>
                  <Text fontSize="0.72rem" color="#566779">{log.actorRole}</Text>
                </td>
                <td style={{ padding: '12px' }}>
                  <Text fontWeight="600" color="#075A95">{log.action}</Text>
                  <Text fontSize="0.75rem" color="#566779">{log.target}</Text>
                </td>
                <td style={{ padding: '12px', color: '#344553' }}>{log.module}</td>
                <td style={{ padding: '12px' }}>
                  <PortalStatusBadge tone={log.result === 'SUCCESS' ? 'completed' : 'rejected'} label={log.result} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    </PortalSectionCard>
  );
}

export function BusinessPublicPreviewBanner({ locale }: { locale: AppLocale }) {
  return (
    <Box p="4" borderWidth="1px" borderColor="#D7E1EB" bg="#E4F3FF" borderRadius="18px">
      <HStack gap="2" color="#075A95" mb="1">
        <LuEye size={17} strokeWidth={ICON_STROKE_WIDTH} />
        <Text fontWeight="700" fontSize="0.9375rem">
          {locale === 'hi' ? 'नागरिक पोर्टल सार्वजनिक पूर्वावलोकन सिंक सक्रिय' : 'Live Sync with Citizen Public Local Services'}
        </Text>
      </HStack>
      <Text fontSize="0.8125rem" color="#344553">
        {locale === 'hi'
          ? 'सत्यापित होने और उपलब्धता सक्रिय रहने पर आपका व्यवसाय नागरिक /local-services पृष्ठ पर स्वतः प्रदर्शित होता है।'
          : 'When verified and available, your business updates appear live on the Citizen /local-services directory.'}
      </Text>
    </Box>
  );
}
