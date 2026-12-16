export interface StepItem {
  id: string;
  label: string;
  description?: string;
}

export interface StepIndicatorProps {
  steps: readonly StepItem[];
  currentStep: number; // 0-indexed
  orientation?: 'horizontal' | 'vertical';
}
