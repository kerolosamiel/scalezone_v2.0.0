import CompactHeroSkeleton from '@/components/ui/skeletons/CompactHeroSkeleton';
import CtaSkeleton from '@/components/ui/skeletons/CtaSkeleton';
import FaqsSkeleton from '@/components/ui/skeletons/FaqsSkeleton';
import GrowthScreenSkeleton from '@/components/ui/skeletons/Growth/GrowthScreenSkeleton';
import ProcessSkeleton from '@/components/ui/skeletons/ProcessSkeleton';
import TestimonialsSkeleton from '@/components/ui/skeletons/TestimonialsSkeleton';
import TrustSkeleton from '@/components/ui/skeletons/TrustSkeleton';

export default function loading() {
  return (
    <>
      <CompactHeroSkeleton>
        <GrowthScreenSkeleton />
      </CompactHeroSkeleton>

      <ProcessSkeleton bg={true} />
      <TrustSkeleton />
      <TestimonialsSkeleton />
      <FaqsSkeleton />
      <CtaSkeleton />
    </>
  );
}
