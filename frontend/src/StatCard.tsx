import React, {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import './stat-card.css';

export type StatColor = 'slate' | 'amber' | 'blue' | 'green' | 'red' | 'teal' | 'purple';
export type StatSegment = {label: string; count: number; color: StatColor};

export interface StatCardProps {
  label: string;
  count: number;
  total?: number;
  icon: React.ReactNode;
  color: StatColor;
  active?: boolean;
  onClick: () => void;
  loading?: boolean;
  unit?: string;
  segments?: StatSegment[];
  precision?: number;
  actionLabel?: string;
}

const numberFormat = (precision: number) => new Intl.NumberFormat('en-US', {
  maximumFractionDigits: precision, minimumFractionDigits: 0,
});

function useAnimatedCount(value: number, precision: number, loading: boolean) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    if (loading || current.current === value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = value; setShown(value); return;
    }
    const from = current.current;
    const start = performance.now();
    const scale = 10 ** precision;
    let frame = 0;
    const tick = (time: number) => {
      const progress = Math.min(1, Math.max(0, (time - start) / 260));
      const next = progress === 1 ? value : Math.round((from + (value-from)*(1-(1-progress)**3))*scale)/scale;
      current.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, precision, loading]);
  return shown;
}

export default function StatCard({
  label, count, total, icon, color, active, onClick, loading = false,
  unit = 'stat.records', segments, precision = 0, actionLabel,
}: StatCardProps) {
  const {t} = useTranslation();
  const safeCount = Number.isFinite(count) ? count : 0;
  const safeTotal = typeof total === 'number' && Number.isFinite(total) ? Math.max(0,total) : undefined;
  const shown = useAnimatedCount(safeCount, precision, loading);
  const share = safeTotal && safeCount > 0 ? Math.min(100, Math.max(0, safeCount / safeTotal * 100)) : 0;
  const percent = Math.round(share) + '%';
  const formatter = numberFormat(precision);
  const composition = segments?.filter(segment => Number.isFinite(segment.count) && segment.count > 0) ?? [];
  const breakdown = composition.map(segment => t(segment.label) + ': ' + formatter.format(segment.count)).join(' · ');
  const spoken = [t(label), formatter.format(safeCount) + ' ' + t(unit), safeTotal !== undefined ? percent : undefined, breakdown || undefined, actionLabel ? t(actionLabel) : undefined].filter(Boolean).join(', ');
  return (
    <button type="button" role="button"
      className={'mp-kpi tone-' + color + (active ? ' is-active' : '') + (safeCount===0 ? ' is-empty' : '') + (loading ? ' is-loading' : '')}
      aria-pressed={active} aria-busy={loading || undefined}
      aria-label={loading ? t('stat.loading') : spoken}
      disabled={loading} onClick={onClick}>
      {loading ? <span aria-hidden="true" className="mp-kpi-skeleton"><i/><i/><i/></span> : <>
        <span className="mp-kpi-heading">
          <span className="mp-kpi-label">{t(label)}</span>
          <span className="mp-kpi-icons">
            {active && <span className="mp-kpi-selected" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none" width="12" height="12"><path d="m3.5 8 3 3 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>}
            <span className="mp-kpi-icon" aria-hidden="true">{icon}</span>
          </span>
        </span>
        <span className="mp-kpi-value">
          <bdi dir="ltr" className="mp-kpi-count">{formatter.format(shown)}</bdi>
          <span className="mp-kpi-unit">{t(unit)}</span>
        </span>
        {safeTotal !== undefined ? <span className="mp-kpi-progress" aria-hidden="true" title={breakdown || undefined}>
          <span className="mp-kpi-track">
            {segments !== undefined ? composition.map((segment, index) =>
              <span key={segment.label + index} className={'mp-kpi-segment tone-'+segment.color}
                style={{inlineSize: (safeTotal > 0 ? Math.min(100, segment.count/safeTotal*100) : 0)+'%'}}/>
            ) : <span className="mp-kpi-fill" style={{inlineSize:share+'%'}}/>}
          </span>
          <bdi dir="ltr" className="mp-kpi-percent">{percent}</bdi>
        </span> : actionLabel ? <span className="mp-kpi-action" aria-hidden="true">{t(actionLabel)}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></svg>
        </span> : null}
      </>}
    </button>
  );
}
