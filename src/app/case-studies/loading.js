import FeaturedStorySkeleton from '@/components/ui/skeletons/CaseStudies/FeaturedStorySkeleton';
import StoriesSkeleton from '@/components/ui/skeletons/CaseStudies/StoriesSkeleton';
import CompactHeroSkeleton from '@/components/ui/skeletons/CompactHeroSkeleton';
import CtaSkeleton from '@/components/ui/skeletons/CtaSkeleton';
import FaqsSkeleton from '@/components/ui/skeletons/FaqsSkeleton';

export default function loading() {
  return (
    <>
      <CompactHeroSkeleton />
      <FeaturedStorySkeleton />
      <StoriesSkeleton />
      <FaqsSkeleton />
      <CtaSkeleton />
    </>
  );
}
