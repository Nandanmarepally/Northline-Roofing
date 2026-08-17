import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Login | Northline Roofing',
  description: 'Owner panel login for Northline Roofing & Exteriors.',
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
