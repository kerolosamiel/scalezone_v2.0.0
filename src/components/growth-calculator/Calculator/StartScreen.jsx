'use client';
import { Button } from '@/components/ui/button';
import { Sprout } from 'lucide-react';

export default function StartScreen({ started, setStarted }) {
  const handleStartClick = () => {
    setStarted(true);
  };
  return (
    <div
      className={`py-80 px-64 bg-growth-gradient max-w-690 flex flex-col gap-32 items-center transition-all duration-300  ${!started ? 'flex' : 'hidden'} max-sm:px-48  max-[500px]:px-24!`}
    >
      <Sprout className="size-50 text-primary" />

      <h2 className="text-[4.4rem] tracking-[1%] leading-[115%] max-[400px]:text-[3.6rem]">
        Ready When You Are
      </h2>
      <p className="text-[1.8rem] text-muted-foreground max-[400px]:text-[1.6rem]">
        Three quick questions stand between you and a service recommendation built around your
        actual situation.
      </p>

      <Button
        onClick={handleStartClick}
        className="h-[unset] py-16 px-32 text-[1.6rem] max-[350px]:w-full"
      >
        Start the Growth Score
      </Button>
    </div>
  );
}
