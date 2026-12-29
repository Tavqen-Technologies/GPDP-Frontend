import { Badge, Box, chakra, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LuCircleCheck, LuCopy, LuEye, LuEyeOff, LuKeyRound, LuUserPlus } from 'react-icons/lu';
import { useLocale } from '@/i18n/I18nContext';
import { useId, useMemo, useState } from 'react';
import { AppAlert } from '@/components/feedback/alert';
import { AppModal } from '@/components/feedback/modal';
import { notify } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { ROLES_CONFIG } from '@/config/roles.config';
import { getWardsForPanchayat, PANCHAYAT_VILLAGES } from '@/mocks/data/panchayats';
import { AppApiError } from '@/services/api/errors';
import { ICON_STROKE_WIDTH } from '@/theme';
import {
  USER_ROLES,
  type AccountStatus,
  type AppLocale,
  type Panchayat,
  type User,
  type UserRole,
} from '@/types';
import { getCreatableRoles } from '@/utils/authorization';
import { formatWardSegment, generateUserId } from '@/utils/generateUserId';
import { userService } from '../services/user.service';

export interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  actor: User;
  panchayats: readonly Panchayat[];
  existingUsers: readonly User[];
}

export function AddUserModal({
  isOpen,
  onClose,
  actor,
  panchayats,
  existingUsers,
}: AddUserModalProps) {
  const locale = useLocale() as AppLocale;
  const queryClient = useQueryClient();
  const formId = useId();

  const allowedRoles = useMemo(() => getCreatableRoles(actor.role), [actor.role]);
  const [role, setRole] = useState<UserRole>(allowedRoles[0] ?? USER_ROLES.SACHIV);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [panchayatId, setPanchayatId] = useState(actor.panchayatId || 'GP-001');
  const [village, setVillage] = useState(actor.villageName || 'Umarwada');
  const [wardScope, setWardScope] = useState<'ALL' | 'LISTED'>('ALL');
  const [wardNumber, setWardNumber] = useState('01');
  const [designation, setDesignation] = useState('');
  const [initialPassword, setInitialPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accountStatus, setAccountStatus] = useState<'ACTIVE' | 'INACTIVE' | 'PENDING_ACTIVATION'>('ACTIVE');
  const [replaceUserId, setReplaceUserId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    user: User;
    activationToken?: string;
  } | null>(null);

  const effectivePanchayatId =
    actor.role === USER_ROLES.TAVQEN_ADMIN ? panchayatId : actor.panchayatId;

  const selectedPanchayat = useMemo(
    () =>
      panchayats.find((p) => p.id === effectivePanchayatId) ?? {
        id: effectivePanchayatId,
        code: actor.panchayatCode || 'UMW001',
        slug: 'umarwada',
        shortName: actor.villageName || 'Umarwada',
        name: { hi: 'ग्राम पंचायत उमरवाड़ा', en: 'Umarwada Gram Panchayat' },
        block: { hi: 'उमरवाड़ा', en: 'Umarwada' },
        district: { hi: 'बालाघाट', en: 'Balaghat' },
        state: { hi: 'मध्य प्रदेश', en: 'Madhya Pradesh' },
        totalWards: 15,
        status: 'ACTIVE' as const,
        createdAt: '',
      },
    [actor.panchayatCode, actor.villageName, effectivePanchayatId, panchayats],
  );

  const effectiveRole: UserRole =
    actor.role === USER_ROLES.GRS ? USER_ROLES.MATE : role;
  const effectiveWardScope: 'ALL' | 'LISTED' =
    effectiveRole === USER_ROLES.PANCH ? 'LISTED' : wardScope;

  const wardOptions = useMemo(
    () =>
      getWardsForPanchayat(selectedPanchayat).map((w) => ({
        value: w.number,
        label: locale === 'hi' ? w.labelHi : w.labelEn,
      })),
    [locale, selectedPanchayat],
  );

  const villageOptions = useMemo(
    () =>
      (PANCHAYAT_VILLAGES[effectivePanchayatId] ?? [selectedPanchayat.shortName]).map((v) => ({
        value: v,
        label: v,
      })),
    [effectivePanchayatId, selectedPanchayat.shortName],
  );

  const previewUserId = useMemo(
    () =>
      generateUserId({
        panchayatCode: selectedPanchayat.code,
        villageName: selectedPanchayat.shortName,
        role: effectiveRole,
        panchayatId: selectedPanchayat.id,
        wardNumber:
          effectiveRole === USER_ROLES.PANCH ? formatWardSegment(wardNumber) ?? '01' : undefined,
        existingLoginIds: existingUsers.map((u) => u.loginId),
      }),
    [effectiveRole, existingUsers, selectedPanchayat, wardNumber],
  );

  const replaceableUsers = useMemo(
    () =>
      existingUsers.filter(
        (u) =>
          u.role === effectiveRole &&
          u.panchayatId === effectivePanchayatId &&
          u.status === 'ACTIVE',
      ),
    [effectivePanchayatId, effectiveRole, existingUsers],
  );

  const createMutation = useMutation({
    mutationFn: () => {
      const wardSeg =
        effectiveRole === USER_ROLES.PANCH || effectiveWardScope === 'LISTED'
          ? formatWardSegment(wardNumber) ?? '01'
          : undefined;
      return userService.createUser({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        email: email.trim() || null,
        role: effectiveRole,
        panchayatId: effectivePanchayatId,
        panchayatCode: selectedPanchayat.code,
        panchayatName: selectedPanchayat.shortName,
        village: village.trim() || selectedPanchayat.shortName,
        wardNumber: wardSeg,
        wardScope: effectiveWardScope,
        wardIds: wardSeg ? [`ward-${wardSeg}`] : ['ALL'],
        designation: designation.trim() || undefined,
        initialPassword: initialPassword.trim() || undefined,
        confirmPassword: confirmPassword.trim() || undefined,
        status: accountStatus as Extract<AccountStatus, 'ACTIVE' | 'INACTIVE' | 'PENDING_ACTIVATION'>,
        activationMethod: accountStatus === 'PENDING_ACTIVATION' ? 'OTP_AND_PASSWORD' : undefined,
        replaceUserId: replaceUserId || undefined,
      });
    },
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['user-scoped', 'user-management'] });
      setCreatedResult(res.data);
      notify.success({
        title: locale === 'hi' ? 'नया खाता बनाया गया' : 'Official Account Created',
        description: res.data.user.loginId,
      });
    },
    onError: (err) => {
      if (err instanceof AppApiError) {
        setErrorMsg(
          err.messageKey === 'users.duplicateEmailError'
            ? locale === 'hi'
              ? 'यह ईमेल पता पहले से किसी सक्रिय खाते से जुड़ा है।'
              : 'This email address is already registered.'
            : err.messageKey === 'users.duplicateMobileError'
              ? locale === 'hi'
                ? 'यह मोबाइल नंबर पहले से किसी सक्रिय खाते से जुड़ा है।'
                : 'This mobile number is already registered.'
              : err.messageKey === 'users.panchWardRequiredError'
                ? locale === 'hi'
                  ? 'वार्ड पंच के लिए वार्ड आवंटन अनिवार्य है।'
                  : 'Ward assignment is mandatory for Panch accounts.'
                : err.messageKey === 'errors.api.conflict'
                  ? locale === 'hi'
                    ? 'यह मोबाइल नंबर या ईमेल पहले से किसी सक्रिय खाते में पंजीकृत है।'
                    : 'This mobile number or email already conflicts with an active account.'
                  : locale === 'hi'
                    ? 'खाता सहेजने में त्रुटि हुई। कृपया विवरण जांचें।'
                    : 'Unable to create account. Please verify inputs.',
        );
      } else {
        setErrorMsg(locale === 'hi' ? 'खाता बनाने में त्रुटि आई।' : 'Failed to create user account.');
      }
    },
  });

  const handleClose = () => {
    setCreatedResult(null);
    setErrorMsg(null);
    setFullName('');
    setMobile('');
    setEmail('');
    setWardNumber('01');
    setDesignation('');
    setInitialPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setAccountStatus('ACTIVE');
    setReplaceUserId('');
    onClose();
  };

  const modalTitle =
    actor.role === USER_ROLES.GRS
      ? locale === 'hi'
        ? 'नया मेट जोड़ें'
        : 'Add Mate'
      : locale === 'hi'
        ? 'नया अधिकारी खाता बनाएं'
        : 'Create Official Account';

  const modalFooter = createdResult ? (
    <HStack justify="flex-end" w="full">
      <AppButton
        variant="primary"
        startIcon={<LuCircleCheck size={16} />}
        onClick={handleClose}
      >
        {locale === 'hi' ? 'पूर्ण' : 'Done'}
      </AppButton>
    </HStack>
  ) : (
    <HStack
      justify="flex-end"
      gap="2.5"
      w="full"
      flexDirection={{ base: 'column-reverse', sm: 'row' }}
      alignItems={{ base: 'stretch', sm: 'center' }}
    >
      <Box w={{ base: 'full', sm: 'auto' }}>
        <AppButton
          type="button"
          variant="outline"
          fullWidth
          onClick={handleClose}
        >
          {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
        </AppButton>
      </Box>
      <Box w={{ base: 'full', sm: 'auto' }}>
        <AppButton
          type="submit"
          form={formId}
          variant="primary"
          fullWidth
          loading={createMutation.isPending}
          startIcon={<LuUserPlus size={16} />}
        >
          {actor.role === USER_ROLES.GRS
            ? locale === 'hi'
              ? 'मेट जोड़ें'
              : 'Add Mate'
            : locale === 'hi'
              ? 'अधिकारी खाता बनाएं'
              : 'Create Official Account'}
        </AppButton>
      </Box>
    </HStack>
  );

  return (
    <AppModal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      size="lg"
      loading={createMutation.isPending}
      icon={<LuUserPlus size={18} strokeWidth={ICON_STROKE_WIDTH} />}
      title={modalTitle}
      closeLabel={locale === 'hi' ? 'बंद करें' : 'Close'}
      footer={modalFooter}
    >
      {createdResult ? (
        <Stack gap="4">
                <AppAlert
                  status="success"
                  title={
                    createdResult.user.status === 'ACTIVE'
                      ? locale === 'hi'
                        ? 'खाता सफलतापूर्वक बनाया व सक्रिय किया गया'
                        : 'Official Account Created & Active'
                      : locale === 'hi'
                        ? 'खाता सफलतापूर्वक बनाया गया (सक्रियण लंबित)'
                        : 'Account Created — Pending Activation'
                  }
                  description={
                    locale === 'hi'
                      ? `यूज़र आईडी ${createdResult.user.loginId} जारी की गई है। अधिकारी इस यूज़र आईडी या ईमेल से लॉगिन कर सकते हैं।`
                      : `Generated User ID ${createdResult.user.loginId}. The user can log in immediately using this User ID or registered email.`
                  }
                />

                <Box bg="#EBF2F9" p="4" borderRadius="14px" borderWidth="1px" borderColor="#DCE5EE">
                  <Stack gap="2.5">
                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Text fontSize="xs" fontWeight="700" color="#64748B">
                        {locale === 'hi' ? 'जनित यूज़र आईडी' : 'Generated User ID'}
                      </Text>
                      <HStack gap="2">
                        <Badge bg="#EBF2F9" color="#0F3D6E" px="3" py="1" borderRadius="full" fontSize="sm">
                          {createdResult.user.loginId}
                        </Badge>
                        <AppButton
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            void navigator.clipboard.writeText(createdResult.user.loginId);
                            notify.success({ title: createdResult.user.loginId });
                          }}
                        >
                          <LuCopy size={14} />
                        </AppButton>
                      </HStack>
                    </HStack>

                    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                      <Text fontSize="xs" fontWeight="700" color="#64748B">
                        {locale === 'hi' ? 'खाता स्थिति' : 'Account Status'}
                      </Text>
                      <Badge
                        bg={createdResult.user.status === 'ACTIVE' ? '#E4F6EB' : '#FFF1DE'}
                        color={createdResult.user.status === 'ACTIVE' ? '#138808' : '#924400'}
                        px="2.5"
                        py="0.5"
                        borderRadius="full"
                      >
                        {createdResult.user.status}
                      </Badge>
                    </HStack>

                    {createdResult.activationToken ? (
                      <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
                        <Text fontSize="xs" fontWeight="700" color="#64748B">
                          {locale === 'hi' ? 'सक्रियण टोकन' : 'Simulated Activation Token'}
                        </Text>
                        <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
                          {createdResult.activationToken}
                        </Text>
                      </HStack>
                    ) : null}
                  </Stack>
                </Box>

        </Stack>
      ) : (
        <form
          id={formId}
          onSubmit={(e) => {
                  e.preventDefault();
                  setErrorMsg(null);
                  if (fullName.trim().length < 2 || !/^[6-9]\d{9}$/.test(mobile.replace(/\D/g, ''))) {
                    setErrorMsg(
                      locale === 'hi'
                        ? 'कृपया सही पूरा नाम और 10 अंकों का मोबाइल नंबर दर्ज करें।'
                        : 'Please enter a valid full name and 10-digit Indian mobile number.',
                    );
                    return;
                  }
                  if (effectiveRole === USER_ROLES.PANCH && !wardNumber.trim()) {
                    setErrorMsg(
                      locale === 'hi'
                        ? 'वार्ड पंच के लिए वार्ड आवंटन अनिवार्य है।'
                        : 'Ward assignment is mandatory when creating a Panch account.',
                    );
                    return;
                  }
                  if (accountStatus === 'ACTIVE') {
                    if (initialPassword.trim().length < 8) {
                      setErrorMsg(
                        locale === 'hi'
                          ? 'सक्रिय खाते के लिए कम से कम 8 अक्षरों का प्रारंभिक पासवर्ड दर्ज करें।'
                          : 'Please enter an initial password (minimum 8 characters) for an active account.',
                      );
                      return;
                    }
                    if (initialPassword !== confirmPassword) {
                      setErrorMsg(
                        locale === 'hi'
                          ? 'प्रारंभिक पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
                          : 'Initial password and confirm password do not match.',
                      );
                      return;
                    }
                  }
                  createMutation.mutate();
                }}
                noValidate
              >
                <Stack gap="3.5">
                  {errorMsg ? (
                    <AppAlert
                      status="error"
                      title={locale === 'hi' ? 'त्रुटि' : 'Error'}
                      description={errorMsg}
                    />
                  ) : null}

                  <HStack
                    justifyContent="space-between"
                    alignItems="center"
                    bg="#EBF2F9"
                    borderRadius="10px"
                    px="3"
                    py="2"
                    borderWidth="1px"
                    borderColor="#BCE0FD"
                    flexWrap="wrap"
                    gap="2"
                  >
                    <HStack gap="1.5">
                      <LuKeyRound size={14} color="#0F3D6E" aria-hidden="true" />
                      <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
                        {locale === 'hi' ? 'स्वतः जनित यूज़र आईडी:' : 'Auto-Generated User ID:'}
                      </Text>
                    </HStack>
                    <Badge bg="#FFFFFF" color="#0F3D6E" px="2.5" py="0.5" borderRadius="full" fontWeight="700">
                      {previewUserId}
                    </Badge>
                  </HStack>

                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
                    <SelectField
                      name="create-user-role"
                      label={locale === 'hi' ? 'भूमिका (अनुमति के अनुसार)' : 'Role (Authorized Only)'}
                      value={effectiveRole}
                      disabled={actor.role === USER_ROLES.GRS || allowedRoles.length <= 1}
                      onChange={(val) => setRole(val as UserRole)}
                      options={allowedRoles.map((r) => ({
                        value: r,
                        label: ROLES_CONFIG[r].displayName[locale],
                      }))}
                      required
                    />

                    <SelectField
                      name="create-user-panchayat"
                      label={locale === 'hi' ? 'आवंटित ग्राम पंचायत' : 'Assigned Panchayat'}
                      value={effectivePanchayatId}
                      onChange={(val) => setPanchayatId(val)}
                      disabled={actor.role !== USER_ROLES.TAVQEN_ADMIN}
                      options={
                        panchayats.length > 0
                          ? panchayats.map((p) => ({
                              value: p.id,
                              label: `${p.name[locale]} (${p.code})`,
                            }))
                          : [{ value: effectivePanchayatId, label: selectedPanchayat.shortName }]
                      }
                      required
                    />
                  </SimpleGrid>

                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                    <TextField
                      name="create-user-fullname"
                      label={locale === 'hi' ? 'पूरा नाम' : 'Full Name'}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                    <TextField
                      name="create-user-mobile"
                      label={locale === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
                      placeholder="9876543211"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      required
                    />
                  </SimpleGrid>

                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
                    <TextField
                      name="create-user-email"
                      type="email"
                      label={locale === 'hi' ? 'पंजीकृत ईमेल' : 'Registered Email'}
                      placeholder="official.umarwada@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <SelectField
                      name="create-user-village"
                      label={locale === 'hi' ? 'गाँव' : 'Village'}
                      value={village}
                      onChange={setVillage}
                      options={villageOptions}
                      required
                    />
                  </SimpleGrid>

                  <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="3">
                    <SelectField
                      name="create-user-ward-scope"
                      label={locale === 'hi' ? 'वार्ड कार्यक्षेत्र' : 'Ward Scope'}
                      value={effectiveWardScope}
                      disabled={effectiveRole === USER_ROLES.PANCH}
                      onChange={(val) => setWardScope(val as 'ALL' | 'LISTED')}
                      options={[
                        { value: 'ALL', label: locale === 'hi' ? 'सभी वार्ड (ALL)' : 'All Wards (ALL)' },
                        { value: 'LISTED', label: locale === 'hi' ? 'चयनित वार्ड (LISTED)' : 'Assigned Ward (LISTED)' },
                      ]}
                    />

                    <SelectField
                      name="create-user-ward"
                      label={
                        effectiveRole === USER_ROLES.PANCH
                          ? locale === 'hi'
                            ? 'आवंटित वार्ड (अनिवार्य)'
                            : 'Assigned Ward (Mandatory)'
                          : locale === 'hi'
                            ? 'वार्ड संख्या'
                            : 'Assigned Ward'
                      }
                      value={wardNumber}
                      disabled={effectiveRole !== USER_ROLES.PANCH && effectiveWardScope === 'ALL'}
                      onChange={setWardNumber}
                      options={wardOptions}
                      required={effectiveRole === USER_ROLES.PANCH}
                    />

                    <TextField
                      name="create-user-designation"
                      label={locale === 'hi' ? 'पदनाम' : 'Designation'}
                      placeholder={ROLES_CONFIG[effectiveRole].displayName[locale]}
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                    />
                  </SimpleGrid>

                  <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="3">
                    <TextField
                      name="create-user-password"
                      type={showPassword ? 'text' : 'password'}
                      label={locale === 'hi' ? 'प्रारंभिक पासवर्ड' : 'Initial Password'}
                      placeholder="Min 8 characters"
                      value={initialPassword}
                      onChange={(e) => setInitialPassword(e.target.value)}
                      required={accountStatus === 'ACTIVE'}
                      endElement={
                        <chakra.button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          color="#64748B"
                          cursor="pointer"
                          display="inline-flex"
                          alignItems="center"
                          justifyContent="center"
                          p="1"
                          borderRadius="6px"
                          _hover={{ color: '#0F3D6E', bg: '#EBF2F9' }}
                        >
                          {showPassword ? <LuEyeOff size={15} /> : <LuEye size={15} />}
                        </chakra.button>
                      }
                    />

                    <TextField
                      name="create-user-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      label={locale === 'hi' ? 'पासवर्ड की पुष्टि करें' : 'Confirm Password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required={accountStatus === 'ACTIVE'}
                      endElement={
                        <chakra.button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          color="#64748B"
                          cursor="pointer"
                          display="inline-flex"
                          alignItems="center"
                          justifyContent="center"
                          p="1"
                          borderRadius="6px"
                          _hover={{ color: '#0F3D6E', bg: '#EBF2F9' }}
                        >
                          {showPassword ? <LuEyeOff size={15} /> : <LuEye size={15} />}
                        </chakra.button>
                      }
                    />

                    <SelectField
                      name="create-user-status"
                      label={locale === 'hi' ? 'खाता स्थिति' : 'Account Status'}
                      value={accountStatus}
                      onChange={(val) =>
                        setAccountStatus(val as 'ACTIVE' | 'INACTIVE' | 'PENDING_ACTIVATION')
                      }
                      options={[
                        { value: 'ACTIVE', label: locale === 'hi' ? 'सक्रिय (ACTIVE)' : 'Active (ACTIVE)' },
                        { value: 'INACTIVE', label: locale === 'hi' ? 'निष्क्रिय (INACTIVE)' : 'Inactive (INACTIVE)' },
                        {
                          value: 'PENDING_ACTIVATION',
                          label: locale === 'hi' ? 'सक्रियण निमंत्रण (PENDING)' : 'Invite Activation (PENDING)',
                        },
                      ]}
                    />
                  </SimpleGrid>

                  {replaceableUsers.length > 0 ? (
                    <SelectField
                      name="create-user-replace"
                      label={
                        locale === 'hi'
                          ? 'पिछले अधिकारी का प्रतिस्थापन (वैकल्पिक)'
                          : 'Replace Outgoing Official (Optional)'
                      }
                      placeholder={locale === 'hi' ? 'नया खाता (कोई प्रतिस्थापन नहीं)' : 'None (Additional Seat)'}
                      value={replaceUserId}
                      onChange={setReplaceUserId}
                      options={replaceableUsers.map((u) => ({
                        value: u.id,
                        label: `${u.loginId} — ${u.fullName}`,
                      }))}
                    />
                  ) : null}

                </Stack>
              </form>
            )}
    </AppModal>
  );
}

export const AddOfficialForm = AddUserModal;
