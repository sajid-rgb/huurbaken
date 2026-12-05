import { Logo, SectionLoader } from '@/components/Art';

export default function AppLoading() {
  return (
    <div className="route-loader">
      <Logo />
      <SectionLoader label="Loading…" />
    </div>
  );
}
