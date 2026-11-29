import { Skeleton } from '../../skeleton';

export default function GrowthScreenSkeleton() {
  return (
    <div
      className={`py-80 px-64 bg-growth-gradient max-w-690  w-full flex flex-col gap-32 items-center transition-all duration-300 max-sm:px-48  max-[500px]:px-24! animate-pulse`}
    >
      <Skeleton className="mb-24 size-55" />

      <Skeleton className="mb-2 h-40 w-full" />

      <div className="w-full flex flex-col justify-center items-center">
        <Skeleton className="mb-4 h-10 w-full" />
        <Skeleton className="mb-4 h-10 w-[90%]" />
        <Skeleton className="mb-4 h-10 w-[80%]" />
      </div>

      <Skeleton className="mb-2 h-50 w-[40%]" />
    </div>
  );
}
