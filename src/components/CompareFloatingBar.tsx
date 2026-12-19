import React from 'react';
import { School } from '../types';
import { shortenSchoolName } from '../utils/geo';
import { Columns, Trash2, ArrowRight } from 'lucide-react';

interface CompareFloatingBarProps {
  compareIds: number[];
  schools: School[];
  onOpenCompare: () => void;
  onClearCompare: () => void;
  onRemoveCompareItem: (id: number) => void;
  courseMode?: boolean;
}

export const CompareFloatingBar: React.FC<CompareFloatingBarProps> = ({
  compareIds,
  schools,
  onOpenCompare,
  onClearCompare,
  onRemoveCompareItem,
  courseMode,
}) => {
  if (compareIds.length === 0) return null;

  const comparedSchools = compareIds
    .map((id) => schools.find((s) => s.id === id))
    .filter(Boolean) as School[];

  const canCompare = comparedSchools.length >= 2;

  return (
    <div id="comparebar" role="region" aria-label="선택한 학교 비교" className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-4xl px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4">
      <div className="bg-[#2c2217]/95 backdrop-blur-md text-white rounded-2xl shadow-xl p-3 sm:p-4 border border-[#524130] flex flex-col md:flex-row items-stretch justify-between gap-2">
        {/* Selected School Tags */}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[#ed8200] font-bold shrink-0">
            <Columns className="w-4 h-4" />
            <span aria-live="polite">{comparedSchools.length}개 선택</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {comparedSchools.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center bg-[#423323] text-stone-200 text-xs pl-2.5 rounded-lg border border-[#5a4835] whitespace-nowrap"
              >
                <span>{shortenSchoolName(s.name)}</span>
                <button
                  onClick={() => onRemoveCompareItem(s.id)}
                  aria-label={`${s.name} 비교 제거`}
                  className="min-h-11 min-w-9 text-stone-300 hover:text-white"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 md:shrink-0">
          <button
            onClick={onClearCompare}
            title="선택한 비교 학교 모두 지우기"
            aria-label="선택한 비교 학교 모두 지우기"
            className="min-h-11 min-w-11 p-2 text-stone-300 hover:text-stone-200 hover:bg-[#3d2f21] rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenCompare}
            disabled={!canCompare}
            className={`flex min-h-12 flex-1 items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-bold shadow-md transition-all ${
              canCompare
                ? 'bg-[#ed8200] hover:bg-[#ff941a] text-white cursor-pointer'
                : 'bg-stone-700 text-stone-400 cursor-not-allowed'
            }`}
          >
            <span>
              {canCompare ? `선택한 ${comparedSchools.length}개 학교 ${courseMode ? '과목 비교' : '비교'}` : '한 학교를 더 선택하면 비교할 수 있어요'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
