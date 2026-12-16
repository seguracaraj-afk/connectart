import { Guard, Shell } from '@/components/Shell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Guard><Shell>{children}</Shell></Guard>;
}
