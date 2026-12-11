'use client';

import { useEffect, useState } from 'react';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace';
import { CircleAlertIcon, CircleCheckBig, LoaderCircleIcon, SparklesIcon } from 'lucide-react';

function StatusIcon({ status }) {
  if (status === 'running') {
    return <LoaderCircleIcon className="size-20 animate-spin" />;
  }
  if (status === 'error') {
    return <CircleAlertIcon className="size-20 text-destructive" />;
  }
  return <CircleCheckBig className="size-20 text-emerald-500" />;
}

export default function TaskLoading({
  stage = 'questions', // 'questions' | 'result'
  status = 'running', // 'running' | 'error'
  servicesStatus = 'running', // 'running' | 'error'
  zoneName = '',
  errorMessage = '',
}) {
  const [open, setOpen] = useState(true);
  // const [aiStatus, setAiStatus] = useState(status);
  // const [sStatus, setServicesStatus] = useState(servicesStatus);

  const aiStatus = errorMessage && status === 'success' ? 'error' : status;
  const sStatus = errorMessage && servicesStatus === 'success' ? 'error' : servicesStatus;

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      if (status === 'running' || status === 'error') {
        setOpen(true);
      }

      // if (status === 'success' && errorMessage != '') setAiStatus('error');

      // if (servicesStatus === 'success' && errorMessage != '') setServicesStatus('error');
    });

    return () => cancelAnimationFrame(frameId);
  }, [status, servicesStatus, errorMessage]);

  const isQuestionsStage = stage === 'questions';

  const mainTitle = errorMessage
    ? errorMessage
    : isQuestionsStage
      ? status === 'error'
        ? 'Failed to generate tailored questions'
        : 'Generating your tailored questions'
      : status === 'error'
        ? 'Failed to analyze your answers'
        : 'Analyzing your answers and matching services';

  const subSteps = isQuestionsStage
    ? [
        {
          id: 'zone',
          label: zoneName
            ? `Preparing zone context (${zoneName})`
            : 'Preparing selected zone context',
          status: sStatus,
        },
        {
          id: 'generate',
          label: 'Generating 3 targeted questions',
          status: aiStatus,
        },
      ]
    : [
        {
          id: 'collect',
          label: 'Structuring your answers and service catalog',
          status: sStatus,
        },
        {
          id: 'analyze',
          label: 'Evaluating best-fit service recommendation',
          status: aiStatus,
        },
      ];

  return (
    <div className="flex flex-col items-center justify-center gap-16 min-h-400 w-full px-16 py-24">
      <Trace className="w-fit">
        <TraceCollapsible open={open} onOpenChange={setOpen}>
          <TraceCollapsibleTrigger className="mb-24 [&>span:nth-child(2)]:hidden">
            <TraceLine status={aiStatus}>
              <TraceIcon className="size-20 mr-8">
                <StatusIcon status={aiStatus} />
              </TraceIcon>
              <TraceTitle className="text-[1.6rem]">{mainTitle}</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>

          <TraceCollapsibleContent keepMounted>
            <Trace className="gap-16">
              {subSteps.map((step, i) => (
                <TraceLine key={step.id} status={step.status} className="text-[1.35rem] pl-8">
                  <TraceIcon className="size-20 mr-8">
                    <StatusIcon status={step.status} />
                  </TraceIcon>
                  <TraceTitle className="text-[1.4rem]">{step.label}</TraceTitle>
                </TraceLine>
              ))}

              {aiStatus === 'error' && errorMessage && (
                <p className="text-[1.3rem] text-destructive pt-1">{errorMessage}</p>
              )}
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </div>
  );
}
