import React, { useState } from 'react';
import { Info, ChevronRight, ChevronLeft, X } from 'lucide-react';

interface TutorialStep {
  step: number;
  title: string;
  message: string;
}

interface TutorialOverlayProps {
  steps: TutorialStep[];
  onComplete: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ steps, onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const stepData = steps[currentStepIndex];

  if (!stepData) return null;

  const isLastStep = currentStepIndex === steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6">
      <div className="bg-blue-600 border-4 border-white text-white p-6 rounded-3xl shadow-2xl relative max-w-md w-full">
        <button 
          onClick={onComplete}
          className="absolute -top-3 -right-3 bg-white text-blue-600 p-2 rounded-full border-4 border-blue-600 shadow-lg"
        >
          <X className="w-4 h-4 stroke-[3]" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="bg-white text-blue-600 p-2 rounded-xl border-2 border-blue-600 shrink-0">
            <Info className="w-6 h-6" />
          </div>
          <h4 className="font-black text-xl uppercase tracking-wider leading-tight">{stepData.title}</h4>
        </div>

        <p className="text-lg font-bold leading-tight mb-8 min-h-[4rem]">{stepData.message}</p>
        
        <div className="flex justify-between items-center gap-4">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${i === currentStepIndex ? 'w-6 bg-white' : 'w-2 bg-blue-400'}`} />
            ))}
          </div>
          
          <div className="flex gap-2">
            {currentStepIndex > 0 && (
              <button 
                onClick={handlePrev}
                className="p-3 bg-blue-700 rounded-xl hover:bg-blue-800 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <button 
              onClick={handleNext}
              className="flex-1 bg-white text-blue-600 font-black px-6 py-3 rounded-xl hover:bg-slate-100 transition-colors flex items-center gap-2 justify-center"
            >
              {isLastStep ? '¡ENTENDIDO!' : 'SIGUIENTE'}
              {!isLastStep && <ChevronRight className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};