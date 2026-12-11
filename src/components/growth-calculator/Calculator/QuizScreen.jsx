'use client';

import Stepper from '@/components/Stepper';
import StepScreen from './StepScreen';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import z from 'zod';
import { growthcalc } from '@/actions/generate-calc';
import { useState } from 'react';

import {
  addToLocalStorage,
  createData,
  formatSlugToTitle,
} from '@/lib/growthCalculator/growth-calculator';
import TaskLoading from '@/components/sections/QuizSection/TaskLoading';

const formSchema = z.object({
  firstAnswer: z.string(),
  secondAnswer: z.string(),
  thirdAnswer: z.string(),
});

export default function QuizScreen({
  started,
  result,
  localResult,
  setResult,
  zones,
  setIsOk,
  selectedZone,
  setSelectedZone,
  setReqMessage,
  reqMessage,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [showLoading, setShowLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstAnswer: '',
      secondAnswer: '',
      thirdAnswer: '',
    },
  });

  const answerFields = ['firstAnswer', 'secondAnswer', 'thirdAnswer'];

  const onSubmit = async (data) => {
    try {
      startLoading();
      const answers = [data.firstAnswer, data.secondAnswer, data.thirdAnswer];
      const dataSender = createData('recommend_service', zones, selectedZone);

      dataSender.qa = [];
      questions.forEach((q, i) => dataSender.qa.push({ question: q.question, answer: answers[i] }));

      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate a delay for loading
      setServicesLoading(false);

      const response = await growthcalc(dataSender);

      if (!response.ok || response.body.length === 0) {
        failedRes(response, 'Failed to analyze your answers, try again later');
        return;
      }

      setResult(response.body[0]);
      addToLocalStorage(zones[selectedZone], response.body[0]);
    } catch {
      setIsLoading(false);
      setReqMessage('Failed to analyze your answers, try again');

      setTimeout(() => {
        setIsOk(false);
      }, 1000);
    } finally {
      setIsLoading(false);

      setTimeout(() => {
        setShowLoading(false);
      }, 1000);
    }
  };

  const handleSteps = async (step) => {
    try {
      if (step === 2 && selectedZone != -1) {
        setLoadingStage('questions');
        startLoading();

        const data = createData('generate_questions', zones, selectedZone);

        await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate a delay for loading
        setServicesLoading(false);

        const response = await growthcalc(data);

        if (!response.ok || response.body.length === 0) {
          failedRes(response, 'Failed to generate the questions, try again later');
          return;
        }

        setQuestions(response.body);
      } else if (selectedZone === -1) {
        setIsOk(false);
        setReqMessage('The calculator could not be processed because required fields are missing.');
      }
    } catch {
      setIsLoading(false);
      setReqMessage('Failed to generate the questions, try again');

      setTimeout(() => {
        setIsOk(false);
      }, 1000);
    } finally {
      setIsLoading(false);
      setLoadingStage(null);

      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate a delay for loading
      setShowLoading(false);
    }
  };

  const startLoading = () => {
    setIsLoading(true);
    setServicesLoading(true);
    setShowLoading(true);
  };

  const failedRes = (response, message) => {
    setIsLoading(false);
    setReqMessage(response.body.message === 'Error in workflow' ? message : response.body.message);

    setTimeout(() => {
      setIsOk(false);
    }, 1000);
    return;
  };

  return (
    <form
      method="post"
      onSubmit={(e) => e.preventDefault()}
      className={`bg-card border border-border flex items-center justify-center  transition-all duration-300  ${started && result === null && localResult === null ? 'relative visible opacity-100' : 'absolute invisible opacity-0'}`}
    >
      <Stepper
        indicator="bars"
        disableStepIndicators={true}
        radius={0}
        onFinalStepCompleted={() => handleSubmit(onSubmit)()}
        initialStep={1}
        onStepChange={(step) => handleSteps(step)}
        showFooter={!showLoading}
        nextButtonText="Continue"
        className={`bg-transparent! py-32 px-32 h-full! [&>div:nth-child(2)]:h-full [&>div:nth-child(2)]:mt-12 [&>div:nth-child(2)]:justify-between w-full max-w-690! ${started && !showLoading ? 'relative visible opacity-100' : 'absolute! invisible opacity-0'} max-sm:px-24  max-[440px]:px-16! max-[350px]:px-12!`}
        contentClassName="justify-center"
      >
        <StepScreen question="Choose the zone">
          <div className="flex gap-24 flex-wrap">
            {zones?.map((z, i) => (
              <Button
                key={`zone-${z.id}`}
                onClick={() => setSelectedZone(i)}
                type="button"
                className={`h-[unset] w-[calc(50%-1.2rem)] bg-transparent border transition-all duration-150 py-16 px-24 hover:bg-transparent text-[1.6rem] hover:scale-[1.01] ${i === selectedZone ? 'border-accent' : 'border-border'} max-[590px]:w-full`}
              >
                {formatSlugToTitle(z.slug)}
              </Button>
            ))}
          </div>
        </StepScreen>

        {questions.map((q, i) => (
          <StepScreen key={`question-${i}`} question={q.question}>
            <div className="flex gap-24 flex-wrap [&>div]:w-[calc(50%-1.2rem)] [&>div]:min-w-220 max-[590px]:[&>div]:w-full">
              {q.answers.map((a, j) => (
                <Field key={`answer-${i}-${j}`}>
                  <FieldLabel
                    htmlFor={`${a}-q${i}-a${j}`}
                    className="cursor-pointer py-16 px-24 w-full border has-checked:border-accent text-center! justify-center!"
                  >
                    <Input
                      id={`${a}-q${i}-a${j}`}
                      type="radio"
                      name={q.question}
                      value={a}
                      className="sr-only"
                      {...register(answerFields[i])}
                    />
                    {a}
                  </FieldLabel>
                </Field>
              ))}
            </div>
          </StepScreen>
        ))}

        <StepScreen question="READY FOR YOUR RESULTS?">
          <p className="text-[1.6rem] text-muted-foreground">
            Submit your answers to analyze your responses and reveal your best-fit service.
          </p>
        </StepScreen>
      </Stepper>

      {showLoading && (
        <TaskLoading
          stage={loadingStage || (isSubmitting ? 'result' : 'questions')}
          status={isLoading ? 'running' : 'success'}
          servicesStatus={servicesLoading ? 'running' : 'success'}
          zoneName={formatSlugToTitle(zones?.[selectedZone]?.slug)}
          errorMessage={reqMessage}
        />
      )}
    </form>
  );
}
