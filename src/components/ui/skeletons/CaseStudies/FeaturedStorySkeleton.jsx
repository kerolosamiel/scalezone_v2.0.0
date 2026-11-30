import { Separator } from '../../separator';
import { Skeleton } from '../../skeleton';

export default function FeaturedStorySkeleton() {
  return (
    <div className="py-64 px-80 max-w-1680 mx-auto max-xl:px-48 max-lg:px-32 max-md:px-16 animate-pulse">
      <div className="flex flex-col gap-48 bg-card py-32 px-80 max-[830px]:px-32">
        <div className="flex gap-32 flex-wrap items-center justify-between">
          <Skeleton className="h-15 w-xs mb-2" />
          <Skeleton className="h-40 w-xs mb-2" />
        </div>

        <div className="text-center w-full flex items-center justify-center flex-col">
          <Skeleton className="h-35 w-[60%] mb-8" />
          <Skeleton className="h-35 w-[40%] mb-2" />
        </div>
        <Separator className="h-2" />

        <div className="flex gap-32 items-center flex-wrap">
          <Skeleton className="h-10 w-100 mb-2" />
          <ul className="flex gap-12 flex-wrap">
            {Array.from({ length: 3 }, (_, i) => (
              <li key={`Story-Service-${i}`} className="max-[460px]:w-full!">
                <Skeleton className="h-50 w-xs mb-2" />
              </li>
            ))}
          </ul>
        </div>

        <Skeleton className="h-50 w-250 mb-2" />
      </div>
    </div>
  );
}
