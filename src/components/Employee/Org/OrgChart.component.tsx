import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Handle,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';

import type { OrganizationTreePerson } from '@app-types/api.types';
import { cn } from '@utils/cn';

import { buildOrgModel, CARD_HEIGHT, CARD_WIDTH, layoutOrg, type PlacedPerson } from './orgTree';
import PersonAvatar from './PersonAvatar.component';

type PersonNode = Node<
  {
    person: OrganizationTreePerson;
    reports: number;
    open: boolean;
    marked: boolean;
    isMe: boolean;
    onToggle: (id: string) => void;
    onOpen: (id: string) => void;
  },
  'person'
>;

/** One card: opens the person's page; the round button shows or hides their reports. */
const PersonCard = ({ data }: NodeProps<PersonNode>) => {
  const { person, reports, open, marked, isMe } = data;
  return (
    <div className='nopan pointer-events-auto relative h-full w-full'>
      <Handle type='target' position={Position.Top} isConnectable={false} className='opacity-0' />
      <button
        type='button'
        onClick={() => data.onOpen(person.id)}
        title={`See ${person.name}'s details`}
        className={cn(
          'flex h-full w-full items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left hover:border-brand-500',
          (marked || isMe) && 'border-brand-500',
          marked && 'ring-2 ring-brand-500',
        )}
      >
        <PersonAvatar person={person} className='h-10 w-10 text-sm' />
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-sm font-medium text-slate-800'>
            {person.name}
            {isMe && <span className='text-brand-600'> (You)</span>}
          </span>
          <span className='block truncate text-xs text-slate-500'>{person.designation ?? '-'}</span>
          <span className='block truncate text-xs text-slate-500'>{person.location ?? '-'}</span>
          <span className='mt-1 block truncate text-xs font-medium uppercase text-slate-700'>
            {person.department ?? '-'}
          </span>
        </span>
      </button>
      {reports > 0 && (
        <button
          type='button'
          onClick={() => data.onToggle(person.id)}
          aria-expanded={open}
          aria-label={`${open ? 'Hide' : 'Show'} the ${reports} reporting to ${person.name}`}
          className='absolute -bottom-3 left-1/2 flex h-6 min-w-6 -translate-x-1/2 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs font-semibold text-white hover:bg-brand-500'
        >
          {open ? '−' : reports}
        </button>
      )}
      <Handle
        type='source'
        position={Position.Bottom}
        isConnectable={false}
        className='opacity-0'
      />
    </div>
  );
};

const nodeTypes = { person: PersonCard };

/** Fixed card size, so the line ends are known up front instead of measured. */
const HANDLES: PersonNode['handles'] = [
  { type: 'target', position: Position.Top, x: CARD_WIDTH / 2, y: 0, width: 1, height: 1 },
  {
    type: 'source',
    position: Position.Bottom,
    x: CARD_WIDTH / 2,
    y: CARD_HEIGHT,
    width: 1,
    height: 1,
  },
];

const FIT = { padding: 0.1, minZoom: 0.5, maxZoom: 1 };
const zoomBtn = 'flex h-9 w-9 items-center justify-center text-lg text-slate-600 hover:bg-slate-50';

interface OrgChartProps {
  people: OrganizationTreePerson[];
  meId: string;
  /** Open every top at the start (a department); otherwise only the line above me. */
  openTops: boolean;
  onOpen: (id: string) => void;
}

const Chart = ({ people, meId, openTops, onOpen }: OrgChartProps) => {
  const flow = useReactFlow();
  const model = useMemo(() => buildOrgModel(people), [people]);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => {
    const aboveMe = model.ancestors.get(meId) ?? [];
    const tops = model.roots.map((r) => r.person.id);
    return new Set(openTops || aboveMe.length === 0 ? [...aboveMe, ...tops] : aboveMe);
  });
  const [search, setSearch] = useState('');
  const [markedId, setMarkedId] = useState<string | null>(null);
  const placed = useMemo(() => layoutOrg(model.roots, expanded), [model, expanded]);

  // Opening or closing a branch moves every card; hold the clicked one still on screen.
  const anchor = useRef<PlacedPerson | null>(null);
  // A search pick waits here until its card is laid out, then the view centres on it.
  const centerOn = useRef<string | null>(null);

  useLayoutEffect(() => {
    const before = anchor.current;
    anchor.current = null;
    const now = before && placed.find((p) => p.node.person.id === before.node.person.id);
    if (!before || !now) return;
    const v = flow.getViewport();
    void flow.setViewport({
      x: v.x - (now.x - before.x) * v.zoom,
      y: v.y - (now.y - before.y) * v.zoom,
      zoom: v.zoom,
    });
  }, [placed, flow]);

  useLayoutEffect(() => {
    const target = placed.find((p) => p.node.person.id === centerOn.current);
    centerOn.current = null;
    if (!target) return;
    void flow.setCenter(target.x + CARD_WIDTH / 2, target.y + CARD_HEIGHT / 2, {
      zoom: 1,
      duration: 300,
    });
  }, [placed, flow]);

  const toggle = (id: string) => {
    anchor.current = placed.find((p) => p.node.person.id === id) ?? null;
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const goTo = (id: string) => {
    centerOn.current = id;
    // Always a new set, so the layout runs again even when the card is already showing.
    setExpanded((prev) => new Set([...prev, ...(model.ancestors.get(id) ?? [])]));
    setMarkedId(id);
    setSearch('');
  };

  const nodes: PersonNode[] = placed.map(({ node, x, y }) => ({
    id: node.person.id,
    type: 'person',
    position: { x, y },
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    handles: HANDLES,
    data: {
      person: node.person,
      reports: node.children.length,
      open: expanded.has(node.person.id),
      marked: node.person.id === markedId,
      isMe: node.person.id === meId,
      onToggle: toggle,
      onOpen,
    },
  }));
  const edges: Edge[] = placed.flatMap(({ node, parentId }) =>
    parentId
      ? [
          {
            id: node.person.id,
            source: parentId,
            target: node.person.id,
            type: 'smoothstep',
            style: { stroke: 'var(--color-slate-300)' },
          },
        ]
      : [],
  );

  const wanted = search.trim().toLowerCase();
  const matches = wanted
    ? people.filter((p) => p.name.toLowerCase().includes(wanted)).slice(0, 8)
    : [];

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      elementsSelectable={false}
      fitView
      fitViewOptions={FIT}
      minZoom={0.1}
      maxZoom={1.5}
      className='[--xy-background-color:transparent]'
    >
      <Panel position='top-left' className='w-64'>
        <input
          type='search'
          aria-label='Search employee'
          placeholder='Search employee'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[0]) goTo(matches[0].id);
            if (e.key === 'Escape') setSearch('');
          }}
          className='w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800'
        />
        {wanted && (
          <div className='mt-1 overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm'>
            {matches.map((p) => (
              <button
                key={p.id}
                type='button'
                onClick={() => goTo(p.id)}
                className='flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-50'
              >
                <PersonAvatar person={p} className='h-7 w-7 text-xs' />
                <span className='min-w-0'>
                  <span className='block truncate text-sm text-slate-800'>{p.name}</span>
                  <span className='block truncate text-xs text-slate-500'>
                    {p.designation ?? '-'}
                  </span>
                </span>
              </button>
            ))}
            {matches.length === 0 && (
              <p className='px-3 py-2 text-sm text-slate-500'>Nobody here by that name.</p>
            )}
          </div>
        )}
      </Panel>
      <Panel
        position='top-right'
        className='divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white'
      >
        <button
          type='button'
          aria-label='Zoom in'
          title='Zoom in'
          onClick={() => void flow.zoomIn()}
          className={zoomBtn}
        >
          +
        </button>
        <button
          type='button'
          aria-label='Zoom out'
          title='Zoom out'
          onClick={() => void flow.zoomOut()}
          className={zoomBtn}
        >
          −
        </button>
        <button
          type='button'
          aria-label='Fit the tree to the screen'
          title='Fit to screen'
          onClick={() => void flow.fitView({ padding: 0.1, maxZoom: 1 })}
          className={zoomBtn}
        >
          ⤢
        </button>
      </Panel>
    </ReactFlow>
  );
};

/** The reporting tree as cards: drag to move, scroll to zoom, click a card for the person. */
const OrgChart = (props: OrgChartProps) => (
  <ReactFlowProvider>
    <Chart {...props} />
  </ReactFlowProvider>
);

export default OrgChart;
