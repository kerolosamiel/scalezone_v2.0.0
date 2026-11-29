import { Step } from '@/components/Stepper';

export default function StepScreen({ question, children }) {
  return (
    <Step>
      <div className="flex flex-col items-start text-start gap-32">
        <h2 className="text-[3.6rem] mb-24 tracking-[1%] leading-[115%] max-[550px]:text-[3rem] max-[440px]:text-[2.4rem] text-foreground">
          {question}
        </h2>

        {children}
      </div>
    </Step>
  );
}
