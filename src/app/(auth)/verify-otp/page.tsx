'use client';

import { useRouter } from 'next/navigation';
import { ROUTES } from '@/config/routes.config';
import { MobileOtpFlow } from '@/features/auth';

export default function VerifyOtpPage() {
  const router = useRouter();

  return (
    <MobileOtpFlow
      flow="CITIZEN"
      onBackToSelection={() => router.push(ROUTES.AUTH.LOGIN)}
    />
  );
}
