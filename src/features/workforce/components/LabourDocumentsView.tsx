import { Badge, Box, Flex, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { LuCircleCheck, LuCircleX, LuEye, LuFileText, LuRefreshCw, LuUpload } from 'react-icons/lu';
import { BaseCard } from '@/components/cards/base-card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { AppModal } from '@/components/feedback/modal';
import { TableSkeleton } from '@/components/feedback/skeletons';
import { appToaster } from '@/components/feedback/toast';
import { SelectField } from '@/components/forms/select-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { isPermissionActiveInAdminMatrix } from '@/features/portals/data/cross-role-mock-db';
import { useLocale } from '@/i18n/I18nContext';
import { QUERY_KEYS } from '@/lib/query-keys';
import { useAuthQueryReady } from '@/hooks/useAuth';
import { HEADER_GRADIENT_STYLE, ICON_STROKE_WIDTH, JIVNARA_SHADOWS } from '@/theme';
import { PERMISSIONS, type AppLocale } from '@/types';
import { hasPermission } from '@/utils/permissions';
import { invalidateWorkforceCaches } from '../query-utils';
import { workforceService } from '../services/workforce.service';
import type { LabourDocumentCategory, LabourDocumentRecord } from '../types';

export function LabourDocumentsView({ portalLabel }: { portalLabel: { hi: string; en: string } }) {
  const locale = useLocale() as AppLocale;
  const { isProtectedReady, activeRole } = useAuthQueryReady();
  const queryClient = useQueryClient();

  const canViewLabours =
    Boolean(activeRole) &&
    hasPermission(activeRole, PERMISSIONS.LABOUR_VIEW) &&
    isPermissionActiveInAdminMatrix(activeRole!, PERMISSIONS.LABOUR_VIEW);
  const canUpload =
    Boolean(activeRole) &&
    hasPermission(activeRole, PERMISSIONS.LABOUR_DOCUMENT_UPLOAD) &&
    isPermissionActiveInAdminMatrix(activeRole!, PERMISSIONS.LABOUR_DOCUMENT_UPLOAD);
  const canVerify =
    Boolean(activeRole) &&
    hasPermission(activeRole, PERMISSIONS.LABOUR_DOCUMENT_VERIFY) &&
    isPermissionActiveInAdminMatrix(activeRole!, PERMISSIONS.LABOUR_DOCUMENT_VERIFY);

  const [projectFilter, setProjectFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [replaceTarget, setReplaceTarget] = useState<LabourDocumentRecord | null>(null);
  const [previewDoc, setPreviewDoc] = useState<LabourDocumentRecord | null>(null);
  const [rejectTarget, setRejectTarget] = useState<LabourDocumentRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [selectedLabourId, setSelectedLabourId] = useState('');
  const [docCategory, setDocCategory] = useState<LabourDocumentCategory>('JOB_CARD');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const projectsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceProjects(activeRole ?? 'staff'),
    queryFn: () => workforceService.getProjects(),
    enabled: isProtectedReady,
  });

  const laboursQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceLabours({ scope: 'docs' }),
    queryFn: () => workforceService.getLabours(),
    enabled: isProtectedReady && canViewLabours,
    refetchOnWindowFocus: false,
  });

  const docsQuery = useQuery({
    queryKey: QUERY_KEYS.userScoped.workforceDocuments({ projectFilter, statusFilter }),
    queryFn: () =>
      workforceService.getDocuments({
        projectId: projectFilter === 'ALL' ? undefined : projectFilter,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
    enabled: isProtectedReady && canViewLabours,
    refetchOnWindowFocus: false,
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error('File required');
      const uploaded = await workforceService.uploadPrivateFile(selectedFile, 'DOCUMENT');
      if (replaceTarget) {
        return workforceService.replaceDocument(replaceTarget.id, {
          fileId: uploaded.fileId,
          fileName: uploaded.fileName,
          mimeType: uploaded.mimeType,
          sizeBytes: uploaded.sizeBytes,
          previewUrl: uploaded.url,
        });
      }
      const lab = labours.find((l) => l.id === (selectedLabourId || labours[0]?.id));
      if (!lab) throw new Error('Labourer required');
      return workforceService.createLabourDocument({
        labourId: lab.id,
        projectId: lab.projectId,
        category: docCategory,
        fileId: uploaded.fileId,
        fileName: uploaded.fileName,
        mimeType: uploaded.mimeType,
        sizeBytes: uploaded.sizeBytes,
        previewUrl: uploaded.url,
      });
    },
    onSuccess: () => {
      invalidateWorkforceCaches(queryClient);
      setUploadOpen(false);
      setReplaceTarget(null);
      setSelectedFile(null);
      setUploadError(null);
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'दस्तावेज़ सुरक्षित अपलोड व संलग्न हुआ।' : 'Private labour document uploaded & linked.',
      });
    },
    onError: (err) => {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (id: string) => workforceService.verifyDocument(id),
    onSuccess: () => {
      invalidateWorkforceCaches(queryClient);
      appToaster.create({
        type: 'success',
        title: locale === 'hi' ? 'दस्तावेज़ सत्यापित।' : 'Document verified.',
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => workforceService.rejectDocument(rejectTarget!.id, rejectReason.trim()),
    onSuccess: () => {
      invalidateWorkforceCaches(queryClient);
      setRejectTarget(null);
      setRejectReason('');
      appToaster.create({
        type: 'info',
        title: locale === 'hi' ? 'दस्तावेज़ अस्वीकृत किया गया।' : 'Document rejected.',
      });
    },
  });

  const docs = docsQuery.data?.items ?? [];
  const projects = projectsQuery.data?.items ?? [];
  const labours = laboursQuery.data?.items ?? [];

  return (
    <Stack gap="5">
      <Box
        borderRadius="18px"
        borderWidth="1px"
        borderColor="#E7EDF3"
        p={{ base: '4', md: '5' }}
        boxShadow={JIVNARA_SHADOWS.cardAndKpi}
        style={HEADER_GRADIENT_STYLE}
      >
        <Flex justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="3">
          <Stack gap="1">
            <Text fontSize="xs" fontWeight="700" color="#0F3D6E">
              {portalLabel[locale]} / {locale === 'hi' ? 'श्रमिक दस्तावेज़' : 'Labour Documents'}
            </Text>
            <Text as="h1" fontSize={{ base: '1.35rem', md: '1.65rem' }} fontWeight="700" color="#0F3D6E">
              {locale === 'hi' ? 'निजी श्रमिक दस्तावेज़ व सत्यापन' : 'Private Labour Document Management'}
            </Text>
          </Stack>

          {canUpload ? (
            <AppButton
              variant="primary"
              onClick={() => {
                setReplaceTarget(null);
                setSelectedLabourId(labours[0]?.id ?? '');
                setSelectedFile(null);
                setUploadError(null);
                setUploadOpen(true);
              }}
              startIcon={<LuUpload size={16} strokeWidth={ICON_STROKE_WIDTH} />}
            >
              {locale === 'hi' ? 'दस्तावेज़ अपलोड करें' : 'Upload Document'}
            </AppButton>
          ) : null}
        </Flex>
      </Box>

      {/* Summary & Filters */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
          <SelectField
            label={locale === 'hi' ? 'परियोजना' : 'Project'}
            value={projectFilter}
            onChange={(val) => setProjectFilter(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी कार्य' : 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: `${p.workCode} — ${p.title[locale]}` })),
            ]}
          />
          <SelectField
            label={locale === 'hi' ? 'सत्यापन स्थिति' : 'Verification Status'}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={[
              { value: 'ALL', label: locale === 'hi' ? 'सभी' : 'All' },
              { value: 'PENDING_VERIFICATION', label: 'PENDING_VERIFICATION' },
              { value: 'VERIFIED', label: 'VERIFIED' },
              { value: 'REJECTED', label: 'REJECTED' },
            ]}
          />
          <HStack alignItems="flex-end" gap="2" flexWrap="wrap">
            <Badge bg="#FFF5EB" color="#E65100" px="3" py="1.5" borderRadius="full">
              {locale === 'hi' ? 'लंबित' : 'Pending'}: {docs.filter((d) => d.status === 'PENDING_VERIFICATION').length}
            </Badge>
            <Badge bg="#ECF7EA" color="#138808" px="3" py="1.5" borderRadius="full">
              {locale === 'hi' ? 'सत्यापित' : 'Verified'}: {docs.filter((d) => d.status === 'VERIFIED').length}
            </Badge>
          </HStack>
        </SimpleGrid>
      </BaseCard>

      {/* Documents List */}
      <BaseCard bg="#FFFFFF" borderColor="#E7EDF3" borderRadius="16px">
        {docsQuery.isLoading && !docsQuery.data ? (
          <TableSkeleton rows={4} />
        ) : docsQuery.isError ? (
          <ErrorState
            title={locale === 'hi' ? 'दस्तावेज़ लोड नहीं हुए' : 'Unable to load documents'}
            description={locale === 'hi' ? 'पुनः प्रयास करें।' : 'Please try again.'}
            onRetry={() => void docsQuery.refetch()}
          />
        ) : docs.length === 0 ? (
          <EmptyState
            title={locale === 'hi' ? 'कोई दस्तावेज़ नहीं' : 'No labour documents uploaded'}
            description={locale === 'hi' ? 'नया श्रमिक दस्तावेज़ अपलोड करें।' : 'Upload required supporting documents.'}
          />
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="3.5">
            {docs.map((doc) => (
              <Box key={doc.id} p="4" borderRadius="14px" borderWidth="1px" borderColor="#E7EDF3" bg="#FDFBF7">
                <Flex justifyContent="space-between" alignItems="flex-start" gap="2">
                  <HStack gap="2.5">
                    <Flex w="38px" h="38px" borderRadius="10px" bg="#EBF2F9" color="#0F3D6E" alignItems="center" justifyContent="center">
                      <LuFileText size={18} />
                    </Flex>
                    <Stack gap="0">
                      <Text fontWeight="700" fontSize="sm" color="#111827">{doc.labourName} ({doc.labourCode})</Text>
                      <Text fontSize="xs" color="#64748B">{doc.documentCode} • {doc.category} • v{doc.version}</Text>
                    </Stack>
                  </HStack>
                  <Badge
                    bg={doc.status === 'VERIFIED' ? '#ECF7EA' : doc.status === 'REJECTED' ? '#FEE2E2' : '#FFF5EB'}
                    color={doc.status === 'VERIFIED' ? '#138808' : doc.status === 'REJECTED' ? '#B91C1C' : '#E65100'}
                    borderRadius="full"
                  >
                    {doc.status}
                  </Badge>
                </Flex>

                <Text fontSize="xs" color="#111827" mt="2">
                  {doc.fileName} • {doc.projectTitle[locale]}
                </Text>
                {doc.rejectionReason ? (
                  <Text fontSize="xs" color="#B91C1C" mt="1" fontWeight="600">
                    {locale === 'hi' ? 'कारण' : 'Reason'}: {doc.rejectionReason}
                  </Text>
                ) : null}

                <HStack gap="2" mt="3" flexWrap="wrap">
                  <AppButton size="sm" variant="outline" onClick={() => setPreviewDoc(doc)} startIcon={<LuEye size={14} />}>
                    {locale === 'hi' ? 'प्रीव्यू / इतिहास' : 'Preview & History'}
                  </AppButton>
                  {canVerify && doc.status === 'PENDING_VERIFICATION' ? (
                    <>
                      <AppButton
                        size="sm"
                        variant="primary"
                        loading={verifyMutation.isPending}
                        onClick={() => verifyMutation.mutate(doc.id)}
                        startIcon={<LuCircleCheck size={14} />}
                      >
                        {locale === 'hi' ? 'सत्यापित' : 'Verify'}
                      </AppButton>
                      <AppButton
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRejectTarget(doc);
                          setRejectReason('');
                        }}
                        startIcon={<LuCircleX size={14} />}
                      >
                        {locale === 'hi' ? 'अस्वीकार' : 'Reject'}
                      </AppButton>
                    </>
                  ) : null}
                  {canUpload && doc.status === 'REJECTED' ? (
                    <AppButton
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setReplaceTarget(doc);
                        setSelectedFile(null);
                        setUploadError(null);
                        setUploadOpen(true);
                      }}
                      startIcon={<LuRefreshCw size={14} />}
                    >
                      {locale === 'hi' ? 'दस्तावेज़ बदलें' : 'Replace Document'}
                    </AppButton>
                  ) : null}
                </HStack>
              </Box>
            ))}
          </SimpleGrid>
        )}
      </BaseCard>

      {/* Upload / Replace Modal */}
      <AppModal
        open={uploadOpen}
        onOpenChange={(open) => {
          if (!open) setUploadOpen(false);
        }}
        title={
          replaceTarget
            ? locale === 'hi'
              ? `दस्तावेज़ बदलें (${replaceTarget.documentCode})`
              : `Replace Document (${replaceTarget.documentCode})`
            : locale === 'hi'
              ? 'नया श्रमिक दस्तावेज़ अपलोड करें'
              : 'Upload Labour Document'
        }
      >
        <Stack gap="3.5">
          {uploadError ? (
            <Box p="3" borderRadius="10px" bg="#FEE2E2" color="#B91C1C" fontSize="sm">
              {uploadError}
            </Box>
          ) : null}

          {!replaceTarget ? (
            <>
              <SelectField
                label={locale === 'hi' ? 'श्रमिक चुनें' : 'Select Labourer'}
                value={selectedLabourId || labours[0]?.id || ''}
                onChange={(val) => setSelectedLabourId(val)}
                options={labours.map((l) => ({ value: l.id, label: `${l.labourCode} — ${l.fullName}` }))}
              />
              <SelectField
                label={locale === 'hi' ? 'दस्तावेज़ श्रेणी' : 'Document Category'}
                value={docCategory}
                onChange={(val) => setDocCategory(val as LabourDocumentCategory)}
                options={[
                  { value: 'JOB_CARD', label: locale === 'hi' ? 'जॉब कार्ड' : 'Job Card' },
                  { value: 'LABOUR_PHOTO', label: locale === 'hi' ? 'श्रमिक फोटो' : 'Labour Photograph' },
                  { value: 'WORK_AUTHORIZATION', label: locale === 'hi' ? 'कार्य अनुमति पत्र' : 'Work Authorization' },
                  { value: 'SUPPORTING_DOC', label: locale === 'hi' ? 'सहायक दस्तावेज़' : 'Supporting Document' },
                  { value: 'OTHER', label: locale === 'hi' ? 'अन्य' : 'Other' },
                ]}
              />
            </>
          ) : null}

          <Stack gap="1">
            <Text fontSize="sm" fontWeight="600" color="#0F3D6E">
              {locale === 'hi' ? 'फ़ाइल चुनें (JPEG / PNG / WebP / PDF)' : 'Choose File (JPEG / PNG / WebP / PDF)'}
            </Text>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setUploadError(null);
                if (file) {
                  const maxBytes = file.type === 'application/pdf' ? 25 * 1024 * 1024 : 10 * 1024 * 1024;
                  if (file.size > maxBytes) {
                    setUploadError(locale === 'hi' ? 'फ़ाइल का आकार सीमा से अधिक है।' : 'File exceeds allowed size limit.');
                    return;
                  }
                }
                setSelectedFile(file);
              }}
            />
          </Stack>

          <HStack justifyContent="flex-end" gap="2" pt="2">
            <AppButton variant="outline" onClick={() => setUploadOpen(false)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              disabled={!selectedFile || uploadMutation.isPending}
              loading={uploadMutation.isPending}
              onClick={() => uploadMutation.mutate()}
            >
              {locale === 'hi' ? 'अपलोड व संलग्न करें' : 'Upload & Link'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>

      {/* Preview Modal */}
      <AppModal
        open={Boolean(previewDoc)}
        onOpenChange={(open) => {
          if (!open) setPreviewDoc(null);
        }}
        title={previewDoc ? `${previewDoc.documentCode} — ${previewDoc.fileName}` : ''}
      >
        {previewDoc ? (
          <Stack gap="4">
            {previewDoc.mimeType.startsWith('image/') ? (
              <Box borderRadius="12px" overflow="hidden" borderWidth="1px" borderColor="#DCE5EE">
                <img src={previewDoc.previewUrl} alt={previewDoc.fileName} style={{ width: '100%', maxHeight: '360px', objectFit: 'contain' }} />
              </Box>
            ) : (
              <Box p="4" borderRadius="12px" bg="#EBF2F9" borderWidth="1px" borderColor="#DCE5EE">
                <Text fontSize="sm" fontWeight="700" color="#0F3D6E">{previewDoc.fileName}</Text>
                <a href={previewDoc.previewUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0F3D6E' }}>
                  {locale === 'hi' ? 'दस्तावेज़ खोलें ↗' : 'Open Document ↗'}
                </a>
              </Box>
            )}
            <Stack gap="1.5">
              <Text fontSize="xs" fontWeight="700" color="#64748B">{locale === 'hi' ? 'दस्तावेज़ इतिहास' : 'Document History'}</Text>
              {previewDoc.history.map((h) => (
                <Text key={h.id} fontSize="xs" color="#111827">
                  • <strong>{h.action}</strong> — {h.actorName} {h.note ? `(${h.note})` : ''}
                </Text>
              ))}
            </Stack>
          </Stack>
        ) : null}
      </AppModal>

      {/* Reject Document Modal */}
      <AppModal
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
        title={locale === 'hi' ? 'दस्तावेज़ अस्वीकार कारण' : 'Reject Labour Document'}
      >
        <Stack gap="4">
          <TextField
            name="doc-reject-reason"
            label={locale === 'hi' ? 'अस्वीकृति कारण' : 'Mandatory Rejection Reason'}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            required
          />
          <HStack justifyContent="flex-end" gap="2">
            <AppButton variant="outline" onClick={() => setRejectTarget(null)}>
              {locale === 'hi' ? 'रद्द करें' : 'Cancel'}
            </AppButton>
            <AppButton
              variant="primary"
              disabled={rejectReason.trim().length < 3 || rejectMutation.isPending}
              loading={rejectMutation.isPending}
              onClick={() => rejectMutation.mutate()}
            >
              {locale === 'hi' ? 'अस्वीकार करें' : 'Reject'}
            </AppButton>
          </HStack>
        </Stack>
      </AppModal>
    </Stack>
  );
}
