import { redirect } from 'next/navigation';
import { ROUTES } from '@/config/routes.config';

export default function SarpuchCompatibilityRedirectPage() {
  redirect(ROUTES.SARPANCH.ROOT);
}
