import { translateEventContent } from '../../utils/translateEvent';
import { ChevronRight } from './Icons';
import { rangeLabel } from './format';

const SeriesBanner = ({ series, s, language, onOpen, selected }) => (
  <button
    type="button"
    onClick={() => onOpen(series.event)}
    aria-current={selected ? 'true' : undefined}
    className={`w-full text-left rounded-[18px] bg-[#FDF1CC] px-4 py-3.5 flex items-center gap-3 ${
      selected ? 'ring-2 ring-[#6B5310]' : ''
    }`}
  >
    <span className="flex-1 min-w-0 flex flex-col">
      <span className="text-xs font-bold tracking-wider uppercase text-[#6B5310]">
        {s.themeOfMonth} · {rangeLabel(series.first, series.last, s)}
      </span>
      <span className="font-bold">{translateEventContent(series.event.title, language)}</span>
    </span>
    <ChevronRight className="text-[#6B5310] flex-none" />
  </button>
);

export default SeriesBanner;
