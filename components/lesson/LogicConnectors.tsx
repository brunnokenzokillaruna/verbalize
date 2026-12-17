import React, { useState, useEffect } from 'react';
import { LogicConnectorsData } from '@/types';
import { Link } from 'lucide-react';

interface LogicConnectorsProps {
  data: LogicConnectorsData;
  onAnswer: (correct: boolean) => void;
  answered: boolean;
  setIsExerciseReady: (ready: boolean) => void;
  submitTrigger: number;
}

export function LogicConnectors({ data, onAnswer, answered, setIsExerciseReady, submitTrigger }: LogicConnectorsProps) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!answered) {
      setIsExerciseReady(selected !== null);
    } else {
      setIsExerciseReady(false);
    }
  }, [selected, answered, setIsExerciseReady]);

  useEffect(() => {
    if (submitTrigger > 0 && !answered && selected !== null) {
      onAnswer(selected === data.correctConnector);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitTrigger]);

  const handleSelect = (option: string) => {
    if (answered) return;
    setSelected(option);
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-6 p-8 rounded-[2rem] bg-text-primary/5 ring-1 ring-text-primary/10 backdrop-blur-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <Link size={80} />
        </div>

        <div className="relative z-10 flex flex-col gap-4">
          <p className="text-xl md:text-2xl font-display font-medium text-[var(--color-text-primary)] leading-tight">
            {data.partA}
          </p>

          <div className="h-14 flex items-center justify-center">
            <div className={`px-6 py-2 rounded-full border-2 border-dashed transition-all duration-300 min-w-[120px] text-center ${
              selected
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold scale-110'
                : 'border-text-primary/20 text-transparent'
            }`}>
              {selected || '...'}
            </div>
          </div>

          <p className="text-xl md:text-2xl font-display font-medium text-[var(--color-text-primary)] leading-tight">
            {data.partB}
          </p>
        </div>
      </div>

      <div className="text-center italic text-sm text-[var(--color-text-muted)] mb-2">
        &quot;{data.translation}&quot;
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {data.options.map((option) => {
          const isSelected = selected === option;
          const isCorrect = option === data.correctConnector;

          let stateStyles = "bg-text-primary/5 ring-1 ring-text-primary/10 hover:bg-text-primary/10 active:scale-95";
          if (answered) {
            if (isCorrect) stateStyles = "bg-success/20 ring-1 ring-success/50 text-success shadow-lg shadow-success/10";
            else if (isSelected) stateStyles = "bg-error/20 ring-1 ring-error/50 text-error";
            else stateStyles = "opacity-30 grayscale blur-[1px]";
          } else if (isSelected) {
            stateStyles = "bg-[var(--color-primary-light)] ring-1 ring-[var(--color-primary)]/50 text-[var(--color-primary)]";
          }

          return (
            <button
              key={option}
              disabled={answered}
              onClick={() => handleSelect(option)}
              className={`py-4 px-6 rounded-2xl text-lg font-bold transition-all duration-300 ${stateStyles}`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
