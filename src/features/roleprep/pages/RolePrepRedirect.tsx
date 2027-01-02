import { useEffect } from 'react';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';

// Role Prep is its own app now (ajch_role_prep, roleprep.aaryaai.dev). In-app
// navigation to /roleprep never reaches the edge Worker's 301, so the SPA sends
// people on itself. The retired job-ad pack and question pages land on its home.
const ROLEPREP_URL = 'https://roleprep.aaryaai.dev/';

export default function RolePrepRedirect() {
  useEffect(() => {
    window.location.replace(ROLEPREP_URL);
  }, []);
  return (
    <SiteShell section="">
      <PageMessage>Role Prep has its own site now: <a href={ROLEPREP_URL}>roleprep.aaryaai.dev</a></PageMessage>
    </SiteShell>
  );
}
