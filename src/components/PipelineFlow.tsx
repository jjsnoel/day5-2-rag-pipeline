import { PIPELINE_STEPS, type PipelineStepId } from '../types/rag';

interface PipelineStepCardProps {
  label: string;
  shortLabel: string;
  index: number;
  isActive: boolean;
  isCompleted: boolean;
  isPending: boolean;
}

export function PipelineStepCard({
  label,
  shortLabel,
  index,
  isActive,
  isCompleted,
  isPending,
}: PipelineStepCardProps) {
  return (
    <div
      className={`relative flex min-w-[88px] flex-col items-center rounded-xl border px-3 py-3 transition ${
        isActive
          ? 'border-indigo-500 bg-indigo-600 text-white shadow-lg shadow-indigo-200'
          : isCompleted
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
            : 'border-slate-200 bg-white text-slate-500'
      }`}
    >
      <span
        className={`mb-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
          isActive
            ? 'bg-white/20'
            : isCompleted
              ? 'bg-emerald-200 text-emerald-800'
              : 'bg-slate-100 text-slate-500'
        }`}
      >
        {isCompleted ? '✓' : index + 1}
      </span>
      <span className="hidden text-center text-xs font-semibold sm:block">{label}</span>
      <span className="text-center text-xs font-semibold sm:hidden">{shortLabel}</span>
      {isActive && (
        <span className="mt-1 text-[10px] opacity-80">처리 중...</span>
      )}
      {isPending && !isActive && !isCompleted && (
        <span className="mt-1 text-[10px] text-slate-400">대기</span>
      )}
    </div>
  );
}

interface PipelineFlowProps {
  activeStep: PipelineStepId | null;
  completedSteps: PipelineStepId[];
}

export function PipelineFlow({ activeStep, completedSteps }: PipelineFlowProps) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">RAG 파이프라인 흐름</h2>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-max items-center gap-2 sm:gap-3">
          {PIPELINE_STEPS.map((step, index) => {
            const isActive = activeStep === step.id;
            const isCompleted = completedSteps.includes(step.id);
            const isPending = !isActive && !isCompleted;

            return (
              <div key={step.id} className="flex items-center gap-2 sm:gap-3">
                <PipelineStepCard
                  label={step.label}
                  shortLabel={step.shortLabel}
                  index={index}
                  isActive={isActive}
                  isCompleted={isCompleted}
                  isPending={isPending}
                />
                {index < PIPELINE_STEPS.length - 1 && (
                  <div className="flex items-center">
                    <div
                      className={`h-0.5 w-6 sm:w-10 ${
                        isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        isCompleted ? 'text-emerald-500' : 'text-slate-300'
                      }`}
                    >
                      →
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        각 단계는 이전 단계의 결과물을 입력으로 받습니다. 파란색 = 현재 실행 중, 초록색 = 완료.
      </p>
    </section>
  );
}
