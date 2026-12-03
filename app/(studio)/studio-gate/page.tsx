import { getVerifiedAdmin } from '@/lib/auth/session';
import { loadStudioWorkspaceData } from '@/lib/db/studio-loader';
import { SignInForm } from '@/components/studio/SignInForm';
import { StudioShell } from '@/components/studio/StudioShell';

export const dynamic = 'force-dynamic';

export default async function StudioPage() {
  const admin = await getVerifiedAdmin(true);

  if (!admin) {
    return <SignInForm />;
  }

  const workspaceData = await loadStudioWorkspaceData();

  return <StudioShell initialData={workspaceData} adminEmail={admin.email} />;
}
