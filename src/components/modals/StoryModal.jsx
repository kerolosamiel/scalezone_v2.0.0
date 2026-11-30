import Link from 'next/link';
import Chip from '../ui/chip';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Separator } from '../ui/separator';
import { MoveRight } from 'lucide-react';
import { Button } from '../ui/button';

export default function StoryModal({ story }) {
  if (!story) return null;

  const { zoneName, title, headerDescription, challenge, solve, usedServices } = story;

  return (
    <DialogContent className="p-48 max-h-[90dvh] overflow-x-auto max-[450px]:py-32 max-[720px]:px-32 w-fit sm:max-w-[unset]! [&_button]:size-fit [&_button]:hover:bg-transparent! [&_button>svg]:size-25! max-lg:w-[80%] max-md:w-[90%]! max-[450px]:px-16 min-[450px]:min-w-440">
      <DialogHeader>
        <Chip className="text-primary">{zoneName}</Chip>
        <DialogTitle className="text-[3.6rem] max-[720px]:text-[3rem] max-[450px]:text-[2.4rem] mb-16">
          {title}
        </DialogTitle>
        <DialogDescription className="text-[1.6rem] max-[500px]:text-[1.4rem]">
          {headerDescription}
        </DialogDescription>
      </DialogHeader>

      <Separator className="h-1 my-16" />

      <div>
        <div className="mb-32">
          <h2 className="mb-12 text-[1.4rem] tracking-[6%] text-primary">The Challenge</h2>
          <p className="text-[1.6rem] max-[500px]:text-[1.4rem]">{challenge}</p>
        </div>

        <div className="mb-32">
          <h2 className="mb-12 text-[1.4rem] tracking-[6%] text-primary">How We Solve it</h2>
          <p className="text-[1.6rem] max-[500px]:text-[1.4rem]">{solve}</p>
        </div>

        <div>
          <h2 className="mb-12 text-[1.4rem] tracking-[6%] text-primary">WHAT WE DID</h2>

          <ul className="flex flex-col gap-12">
            {usedServices?.map((s, i) => (
              <li key={`story-service-${i}`}>
                <Link href={`/services/${s.slug}`}>
                  <Chip className="w-full flex gap-16 justify-between py-24 max-[500px]:py-16">
                    <p className="text-[1.6rem] max-[500px]:text-[1.4rem]">{s.name}</p>
                    <MoveRight className="text-primary" />
                  </Chip>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Separator className="h-1 my-16" />

      <div className="flex gap-24 justify-between items-center flex-wrap">
        <p className="text-[1.4rem] text-muted-foreground">Want results like these?</p>

        <Button className="px-32 py-16 h-[unset] text-[1.6rem]">Book an Appoinment</Button>
      </div>
    </DialogContent>
  );
}
