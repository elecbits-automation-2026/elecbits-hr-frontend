import { TabButton } from '@components/Common/Buttons/Buttons.component';
import type { PageTab } from '@typeDefs/components/Common/Tabs/PageTabs.component.type';

/**
 * The page-level tab bar (same look as the Recognition tabs). Used where one
 * page serves several hats, e.g. `Mine | My team`, so each hat's work sits
 * on its own tab instead of one long scroll.
 */
const PageTabs = <K extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: PageTab<K>[];
  active: K;
  onChange: (key: K) => void;
}) => (
  <div className='flex flex-wrap gap-2'>
    {tabs.map((t) => (
      <TabButton
        key={t.key}
        active={active === t.key}
        onClick={() => onChange(t.key)}
        className='gap-0 px-3 py-1.5'
      >
        {t.label}
        {(t.count ?? 0) > 0 && (
          <span
            className={`ml-1.5 rounded-full px-1.5 py-0.5 text-xs font-semibold ${
              active === t.key ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {t.count}
          </span>
        )}
      </TabButton>
    ))}
  </div>
);

export default PageTabs;
