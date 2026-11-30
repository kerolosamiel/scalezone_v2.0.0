import { Skeleton } from '../../skeleton';
import BaseSkeleton from '../BaseSkeleton';

export default function StoriesSkeleton() {
  return (
    <BaseSkeleton>
      <ul className="grid grid-cols-3 gap-24 max-lg:grid-cols-2 max-md:grid-cols-1">
        {Array.from({ length: 3 }, (_, i) => (
          <li key={`story-${i}`} className="items-stretch flex">
            <div className="animate-pulse p-32 bg-card border w-full">
              <Skeleton className="h-40 w-[50%] mb-24" />
              <Skeleton className="h-40 w-90 mb-24" />

              <div className="mb-24">
                <Skeleton className="mb-4 h-10 w-full" />
                <Skeleton className="mb-4 h-10 w-[90%]" />
              </div>

              <Skeleton className="h-20 w-[90%] mb-24" />

              <div className="mb-24">
                <Skeleton className="mb-4 h-10 w-full" />
                <Skeleton className="mb-4 h-10 w-[90%]" />
                <Skeleton className="mb-4 h-10 w-[80%]" />
              </div>

              <Skeleton className="h-15 w-[30%] mb-24" />
            </div>
          </li>
        ))}
      </ul>
    </BaseSkeleton>
  );
}
