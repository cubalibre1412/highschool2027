import { useState } from 'react';
import type { SavedMajor } from '../utils/pathway';
import { recommendationsForMajor, recommendationSearchKey } from '../utils/recommendations';
import type { RecommendationData, SubjectRecommendation } from '../utils/recommendations';

const linkStyle = 'inline-block min-h-11 py-2 font-semibold text-[#793a00] underline underline-offset-2';
const boxStyle = 'rounded-xl border border-[#ebdcc9] bg-white';
const summaryStyle = 'min-h-11 cursor-pointer break-keep px-4 py-3 text-sm font-bold';
const bodyStyle = 'space-y-3 break-keep px-4 pb-4 text-pretty text-sm leading-relaxed text-[#594734]';

function RecommendationRow({ row }: { row: SubjectRecommendation }) {
  return (
    <article className="space-y-2 rounded-xl bg-[#faf4eb] p-3">
      <h4 className="font-bold text-[#261d13]">{row.university} · {row.unit}</h4>
      {row.group !== row.unit && <p className="text-xs">{row.group}</p>}
      <dl className="space-y-2">
        {row.core && <div><dt className="font-semibold">핵심과목</dt><dd className="whitespace-pre-line">{row.core}</dd></div>}
        {row.recommended && <div><dt className="font-semibold">권장과목</dt><dd className="whitespace-pre-line">{row.recommended}</dd></div>}
        {row.guidance && <div><dt className="font-semibold">권장·반영 안내</dt><dd className="whitespace-pre-line">{row.guidance}</dd></div>}
        {row.notes && <div><dt className="font-semibold">함께 확인할 조건</dt><dd className="whitespace-pre-line">{row.notes}</dd></div>}
      </dl>
      <p className="text-xs text-[#7e6954]">대학별 자료 · Sheet1 · {row.row}행 · {row.region} {row.location}</p>
    </article>
  );
}

export function MajorRecommendations({ data, major }: { data: RecommendationData; major: SavedMajor }) {
  const rows = recommendationsForMajor(data, major);
  return (
    <details className="mt-3 rounded-xl border border-[#ebdcc9] bg-[#fffaf3]">
      <summary className={summaryStyle}>2028학년도 권장·반영과목 확인</summary>
      <div className={bodyStyle}>
        <p className="text-xs">2027학년도 고교 입학생의 2030 대입 준비에 참고하는 2028학년도 자료예요. 핵심과목은 필수적 이수를 권장하는 과목, 권장과목은 가급적 이수를 권장하는 과목을 뜻해요. 실제 지원 조건은 해당 학년도 대학 안내에서 확인하세요.</p>
        {rows.length ? rows.map((row) => <RecommendationRow key={row.row} row={row} />) :
          <p>이 자료에서 대학명과 모집단위 또는 단과대학이 일치하는 안내를 연결하지 못했어요. ‘권장·반영과목 자료에서 찾아보기’에서 이름을 바꾸어 검색하거나 대학 입학처 안내를 확인해 보세요.</p>}
        <a href={data.source} target="_blank" rel="noopener noreferrer" className={linkStyle}>출처 · 어디가 자료실 ↗</a>
      </div>
    </details>
  );
}

export function SubjectReference({ data, failed, retry }: { data: RecommendationData | null; failed: boolean; retry: () => void }) {
  const [mode, setMode] = useState('university');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(12);
  const terms = query.trim().split(/\s+/).filter(Boolean).map(recommendationSearchKey);
  const universityRows = data?.universities.filter((row) => terms.every((term) =>
    recommendationSearchKey([row.university, row.unit, row.group, row.region, row.location, row.core, row.recommended, row.guidance, row.notes].join(' ')).includes(term))) ?? [];
  const fieldRows = data?.fields.filter((row) => terms.every((term) =>
    recommendationSearchKey([row.field, row.unit, ...row.entries.map((entry) => entry.label + ' ' + entry.text)].join(' ')).includes(term))) ?? [];
  const count = mode === 'university' ? universityRows.length : fieldRows.length;
  return (
    <details className={boxStyle}>
      <summary className={summaryStyle}>권장·반영과목 자료에서 찾아보기</summary>
      <div className={bodyStyle}>
        <p>어디가의 2028학년도 대학별 안내와 계열별 대표 모집단위 자료를 검색해요. 서울 16개 대학 외의 대학도 원자료에 실린 범위에서 확인할 수 있어요.</p>
        <p className="text-xs">2027학년도 고교 입학생은 보통 2030학년도 대입을 준비해요. 자료의 ‘또는’, ‘몇 과목 이상’과 비고 조건을 함께 읽고, 지원할 학년도의 대학 안내를 다시 확인하세요.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="font-semibold">찾아볼 자료
            <select value={mode} onChange={(e) => { setMode(e.target.value); setLimit(12); }} className="mt-1 min-h-11 w-full rounded-xl border border-[#d9c9b8] bg-white px-3">
              <option value="university">권역별 대학별 안내</option>
              <option value="field">계열별 대표 모집단위</option>
            </select>
          </label>
          <label className="font-semibold">대학·모집단위·과목 검색
            <input type="search" value={query} placeholder="예: 서울대 컴퓨터, 경영, 미적분"
              onChange={(e) => { setQuery(e.target.value); setLimit(12); }}
              className="mt-1 min-h-11 w-full rounded-xl border border-[#d9c9b8] px-3 font-normal" />
          </label>
        </div>
        {!data && !failed && <p role="status">권장·반영과목 자료를 불러오고 있어요.</p>}
        {failed && <p role="alert">자료를 불러오지 못했어요. <button type="button" onClick={retry} className="min-h-11 underline">다시 불러오기</button></p>}
        {data && <>
          {mode === 'university' ? <p className="text-xs">핵심과목은 필수적 이수를 권장하는 과목, 권장과목은 가급적 이수를 권장하는 과목이에요. 원자료에서 두 칸을 합친 내용은 ‘권장·반영 안내’로 표시해요.</p> :
            <p className="whitespace-pre-line text-xs">대표 모집단위별로 과목·교과와 대학을 정리한 자료예요. 대학별 세부 조건은 대학별 안내도 함께 확인하세요. {data.fieldNote}</p>}
          <p aria-live="polite">검색 결과 {count.toLocaleString('ko-KR')}건</p>
          {count === 0 && <p>검색어를 줄이거나 대학의 약칭으로 찾아보세요.</p>}
          {mode === 'university' ? universityRows.slice(0, limit).map((row) => <RecommendationRow key={row.row} row={row} />) :
            fieldRows.slice(0, limit).map((row) => <article key={row.row} className="space-y-2 rounded-xl bg-[#faf4eb] p-3">
              <h4 className="font-bold">{row.field} · {row.unit}</h4>
              <dl className="space-y-2">{row.entries.map((entry) => <div key={entry.label}><dt className="font-semibold">{entry.label}</dt><dd className="whitespace-pre-line">{entry.text}</dd></div>)}</dl>
              <p className="text-xs text-[#7e6954]">대표 모집단위 자료 · 반영과목 시트 · {row.row}행</p>
            </article>)}
          {limit < count && <button type="button" onClick={() => setLimit(limit + 12)} className="min-h-11 rounded-xl border border-[#d9c9b8] px-4 font-semibold">자료 더 보기</button>}
        </>}
        <div className="flex flex-wrap gap-x-4">
          <a className={linkStyle} href="https://www.adiga.kr/uct/ces/archiveView.do?menuId=PCUCTCES1000&amp;prtlBbsId=26634" target="_blank" rel="noopener noreferrer">어디가 원문 게시물 ↗</a>
          <a className={linkStyle} href="/pathway/sources/2028/adiga-university-subjects.xlsx" download>대학별 원본 엑셀</a>
          <a className={linkStyle} href="/pathway/sources/2028/adiga-field-subjects.xlsx" download>대표 모집단위 원본 엑셀</a>
        </div>
      </div>
    </details>
  );
}
