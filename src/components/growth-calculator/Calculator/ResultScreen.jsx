import { Button } from '@/components/ui/button';
import Chip from '@/components/ui/chip';
import { Separator } from '@/components/ui/separator';
import { MoveRight, Plus } from 'lucide-react';
import Link from 'next/link';
import ResultPart from './ResultPart';
import { Fragment } from 'react';
import { formatSlugToTitle } from '@/lib/growthCalculator/growth-calculator';

export default function ResultScreen({ result, zone }) {
  if (result === null) return null;

  const handleTryAgain = () => {
    localStorage.removeItem('result');
    localStorage.removeItem('zone');
    location.reload();
  };

  return (
    <div
      className={`py-64 px-32 bg-card border border-border max-w-690 flex flex-col gap-32 transition-all duration-300 text-start ${result != null ? 'relative visible opacity-100' : 'absolute invisible opacity-0'} max-sm:px-16 max-sm:py-32`}
    >
      {result.slug && result.recommended_service && (
        <Fragment>
          <ResultPart title="Recommended for you">
            <Chip className="p-0 max-sm:w-full">
              <Link
                href={`/services/${result.slug}`}
                className="px-16 py-16 text-[1.6rem] flex justify-between flex-wrap gap-12 hover:[&>span]:gap-12 max-sm:w-full"
              >
                {result.recommended_service}{' '}
                <span className="text-primary inline-flex gap-8 duration-300 transition-all">
                  View <MoveRight />
                </span>
              </Link>
            </Chip>
          </ResultPart>

          <Separator className="h-1" />
        </Fragment>
      )}

      {result.why_this_service && (
        <Fragment>
          <ResultPart title="Why This Service">
            <p className="text-[1.4rem] text-muted-foreground">{result.why_this_service}</p>
          </ResultPart>

          <Separator className="h-1" />
        </Fragment>
      )}

      {result.key_focus && result.key_focus.length > 0 && (
        <Fragment>
          <ResultPart title="Key Focus">
            <ul className="flex flex-col gap-16">
              {result.key_focus?.map((k, i) => (
                <li key={`key-${i}`} className="text-[1.4rem] flex gap-12 items-center">
                  <Plus />
                  {k}
                </li>
              ))}
            </ul>
          </ResultPart>

          <Separator className="h-1" />
        </Fragment>
      )}

      <ResultPart>
        {result.suggested_next_step && (
          <Button asChild className="h-[unset] py-16 px-32 text-[1.6rem] hover:scale-[1.01] w-full">
            <Link href="/appointment">{result.suggested_next_step}</Link>
          </Button>
        )}

        {zone && (
          <Button
            asChild
            className="h-[unset] py-16 px-32 text-[1.6rem] bg-background border border-accent hover:bg-background hover:scale-[1.01] w-full whitespace-normal! text-center! leading-snug max-[450px]:px-16"
          >
            <Link href={`/zones/${zone.slug}`}>
              More Details About {formatSlugToTitle(zone.slug)}
            </Link>
          </Button>
        )}

        <Button
          onClick={handleTryAgain}
          className="h-[unset] py-16 px-32 text-[1.6rem] bg-background border border-accent hover:bg-background hover:scale-[1.01] w-full whitespace-normal! text-center! leading-snug max-[450px]:px-16"
        >
          Try Again
        </Button>
      </ResultPart>
    </div>
  );
}
