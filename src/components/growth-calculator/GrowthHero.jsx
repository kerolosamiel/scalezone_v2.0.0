'use client';

import { growthcalc } from '@/actions/generate-calc';
import CompactHero from '../sections/Hero/CompactHero';
import StartScreen from './Calculator/StartScreen';
import { useEffect, useState } from 'react';
import { Button } from '../ui/button';
import { getServicePage } from '@/lib/wordpress/data-fetching/queries';

import EmptyState from '../ui/EmptyState';
import ResultScreen from './Calculator/ResultScreen';
import QuizScreen from './Calculator/QuizScreen';

export default function GrowthHero({ zones }) {
  const [started, setStarted] = useState(false);
  const [selectedZone, setSelectedZone] = useState(-1);
  const [isOk, setIsOk] = useState(true);
  const [result, setResult] = useState(null);
  const [localZone, setLocalZone] = useState(null);
  const [localResult, setLocalResult] = useState(null);
  const [reqMessage, setReqMessage] = useState('');

  const hasValidZones = Array.isArray(zones) && zones.length > 0;

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      try {
        const savedResult = localStorage.getItem('result');
        const savedZone = localStorage.getItem('zone');

        if (savedResult) setLocalResult(JSON.parse(savedResult));
        if (savedZone) setLocalZone(JSON.parse(savedZone));
      } catch (error) {
        console.error('Failed to parse localStorage data:', error);
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  const hero = {
    title: 'Find Your Path to Growth.',
    description: 'Answer 3 quick questions. Get matched to the right service in under 60 seconds.',
  };

  const handleTryAgain = () => {
    location.reload();
  };

  return (
    <CompactHero
      hero={hero}
      className="max-[450px]:[&>h1]:text-[3.2rem] max-[450px]:px-16! bg-background"
    >
      <div className="relative w-full max-w-690">
        {hasValidZones && <StartScreen started={started} setStarted={setStarted} />}

        {started && (result || localResult) && (
          <ResultScreen
            result={result || localResult}
            zone={selectedZone != -1 ? zones[selectedZone] : localZone}
          />
        )}

        {isOk && hasValidZones ? (
          <QuizScreen
            started={started}
            result={result}
            localResult={localResult}
            zones={zones}
            setResult={setResult}
            setIsOk={setIsOk}
            selectedZone={selectedZone}
            setSelectedZone={setSelectedZone}
            setReqMessage={setReqMessage}
            reqMessage={reqMessage}
          />
        ) : (
          <EmptyState
            className="py-64 w-full max-w-690"
            title="Something Went wrong"
            description={reqMessage}
          >
            <Button
              onClick={handleTryAgain}
              className="h-[unset] py-16 px-64 mt-24 text-[1.6rem] hover:scale-[1.05] max-sm:w-full"
            >
              Try Again
            </Button>
          </EmptyState>
        )}
      </div>
    </CompactHero>
  );
}
