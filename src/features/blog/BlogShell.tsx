import type { ReactNode } from 'react';
import { PageMessage, SiteShell } from '@/features/site/SiteShell';

export const BlogShell = ({ children }: { children: ReactNode }) => <SiteShell section="/blog" vertical="articles">{children}</SiteShell>;
export const BlogMessage = PageMessage;
