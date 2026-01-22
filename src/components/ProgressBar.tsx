import { CheckCircle } from 'lucide-react';

const COLORS = { primary: '#3398D3' };

interface ProgressBarProps {
    currentStep: number;
    lang: 'EN' | 'FR' | 'RW';
    t: any;
}

export const ProgressBar = ({ currentStep, lang, t }: ProgressBarProps) => {
    const steps = [1, 2, 3];

    return (
        <div className="w-full mb-8 px-4">
            <div className="flex items-center justify-between relative">
                <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 transform -translate-y-1/2" />
                {steps.map((step) => (
                    <div key={step} className="flex flex-col items-center z-10 bg-white">
                        <div
                            className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-md border-4 transition-all"
                            style={{
                                backgroundColor: step <= currentStep ? COLORS.primary : '#fff',
                                borderColor: step <= currentStep ? COLORS.primary : '#E2E8F0',
                                color: step <= currentStep ? '#fff' : '#64748B',
                            }}
                        >
                            {step < currentStep ? <CheckCircle size={24} /> : step}
                        </div>
                        <span className="mt-3 text-sm font-medium hidden sm:block">
              {step === 1 ? t.step1 : step === 2 ? t.step2 : t.step3}
            </span>
                    </div>
                ))}
            </div>
        </div>
    );
};