import { useState } from 'react';
import type { DetailTabType, MiddleSchool, School, UserPrefs } from '../types';
import { getDistanceText, getKakaoRouteUrl, shortenSchoolName } from '../utils/geo';
import { subjectKey, usePathwayData } from '../utils/pathway';
import type { CurriculumPlan } from '../utils/pathway';

interface Props {
  schools: School[];
  prefs: UserPrefs;
  originMiddle?: MiddleSchool | null;
  onOpenDetail: (id: number, tab?: DetailTabType) => void;
  onToggleWishlist: (id: number) => void;
  saveOnly?: boolean;
  selectedSubject?: string;
  onSelectSubject?: (subject: string) => void;
}

export function SchoolComparisonSummary({ schools, prefs, originMiddle, onOpenDetail, onToggleWishlist, saveOnly, selectedSubject, onSelectSubject }: Props) {
  const { data, failed, retry } = usePathwayData<{ schools: Record<number, CurriculumPlan> }>('curriculum');
  const [localSubject, setSubject] = useState('');
  const subject = selectedSubject ?? localSubject;
  const subjects = [...new Set(schools.flatMap((school) => data?.schools[school.id]?.courses.map((course) => course.name) ?? []))]
    .sort((a, b) => a.localeCompare(b, 'ko'));
  return (
    <section className="space-y-4" aria-label="학교 핵심 비교">
      <label className="block text-sm font-bold">
        배우고 싶은 과목도 함께 비교해요
        <select value={subject} onChange={(event) => (onSelectSubject ?? setSubject)(event.target.value)}
          className="mt-2 min-h-11 w-full rounded-xl border border-[#d9c9b8] bg-white px-3 font-normal sm:max-w-md">
          <option value="">과목을 선택해 주세요</option>
          {subjects.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      {failed && <p className="text-sm" role="alert">과목 자료를 불러오지 못했어요. <button type="button" onClick={retry} className="min-h-11 underline">다시 불러오기</button></p>}
      {!data && !failed && <p className="text-sm" role="status">과목 자료를 불러오고 있어요.</p>}
      <div className={`grid grid-cols-2 items-start gap-2 sm:gap-4 ${schools.length > 2 ? 'lg:grid-cols-4' : ''}`}>
        {schools.map((school) => {
          const plan = data?.schools[school.id];
          const course = plan?.courses.find((item) => subjectKey(item.name) === subjectKey(subject));
          const saved = prefs.wishlist.includes(school.id);
          return (
            <article key={school.id} className="min-w-0 space-y-3 break-keep rounded-2xl border border-[#ebdcc9] bg-white p-3 text-sm sm:p-5">
              <button type="button" onClick={() => onOpenDetail(school.id, 'overview')} className="min-h-11 text-left text-base font-bold text-[#261d13] underline decoration-[#ed8200]/40 sm:text-lg">{shortenSchoolName(school.name)}</button>
              <dl className="space-y-3">
                <div><dt className="text-xs text-[#7e6954]">직접 확인한 편도 통학시간</dt><dd className="mt-1 font-bold">{prefs.times[school.id] ? `약 ${prefs.times[school.id]}분` : '아직 기록하지 않았어요'}</dd>
                  <a className="inline-flex min-h-11 items-center text-xs font-semibold text-[#9a4b00] underline" href={getKakaoRouteUrl(school, originMiddle)} target="_blank" rel="noopener noreferrer">카카오맵 길찾기 ↗</a>
                  {originMiddle && prefs.distance && <p className="text-xs text-[#7e6954]">{getDistanceText(school, originMiddle, true)} · 중학교 기준 직선거리</p>}
                </div>
                <div><dt className="text-xs text-[#7e6954]">2027 모집정원</dt><dd className="mt-1 text-xl font-black text-[#a34f00]">{school.quota.toLocaleString('ko-KR')}<span className="ml-1 text-xs font-normal">명</span></dd>
                  <p className="mt-1 text-xs text-[#7e6954]">2026년 {school.quota2026}명</p>
                </div>
                <div><dt className="text-xs text-[#7e6954]">{subject || '배우고 싶은 과목'}</dt><dd className="mt-1">
                  {!subject ? '위에서 과목을 골라 보세요.' : course ? (
                    <ul className="space-y-2">{course.slots.map((slot, index) => <li key={index}>
                      <strong>{slot.grade && slot.semester ? `${slot.grade}학년 ${slot.semester}학기` : '편성 학기 확인 필요'}</strong>
                      <p className="mt-1 text-xs">{slot.group || '선택 조건은 학교에 확인해 주세요.'}</p>
                    </li>)}</ul>
                  ) : !data ? '자료 확인 중' : plan?.courses.length ? '확보한 편제표에서 확인되지 않았어요.' : '입학생용 편제표를 아직 확인하지 못했어요.'}
                </dd></div>
              </dl>
              {subject && course && <p className="text-xs text-[#7e6954]">2027학년도 입학생 편제표{plan?.draft ? ' 초안' : ''}{plan?.partial ? ' · 일부 과목 자료' : ''} 기준</p>}
              <button type="button" onClick={() => onToggleWishlist(school.id)} aria-pressed={saved} aria-label={`${school.name} ${saved ? saveOnly ? '살펴본 전공·과목 기록' : '지망표에서 빼기' : '지망표에 담기'}`}
                className={`min-h-11 w-full rounded-xl border px-2 font-bold ${saved ? 'border-[#d9c9b8] bg-[#fff4e5] text-[#793a00]' : 'border-[#8d4100] bg-[#8d4100] text-white'}`}>
                {saved ? saveOnly ? '전공·과목 기록' : '✓ 지망표에 담김' : '지망표에 담기'}
              </button>
            </article>
          );
        })}
      </div>
      <p className="break-keep text-xs leading-relaxed text-[#7e6954]">과목은 2027학년도 입학생용 편제표에서 확인한 내용이에요. 실제 개설 여부와 함께 선택할 수 있는 과목은 학교 안내를 확인하세요.</p>
    </section>
  );
}
