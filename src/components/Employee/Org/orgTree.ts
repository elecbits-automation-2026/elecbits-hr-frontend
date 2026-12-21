import { hierarchy, tree } from 'd3-hierarchy';

import type { OrganizationTreePerson } from '@app-types/api.types';

export const CARD_WIDTH = 260;
export const CARD_HEIGHT = 108;
const GAP_X = 32;
const GAP_Y = 64;

export interface TreeNode {
  person: OrganizationTreePerson;
  children: TreeNode[];
}

export interface OrgModel {
  roots: TreeNode[];
  /** Person id -> the ids above them in this tree, nearest first. */
  ancestors: Map<string, string[]>;
}

/**
 * Build the tree from each person's `managerId`. Cycle-safe: whoever no top reaches sits in
 * a reporting loop, and is drawn as a top of their own instead of being dropped.
 */
export const buildOrgModel = (people: OrganizationTreePerson[]): OrgModel => {
  const reports = new Map<string, OrganizationTreePerson[]>();
  for (const p of people) {
    if (p.managerId) reports.set(p.managerId, [...(reports.get(p.managerId) ?? []), p]);
  }
  const ancestors = new Map<string, string[]>();
  const toNode = (person: OrganizationTreePerson, above: string[]): TreeNode => {
    ancestors.set(person.id, above);
    const children: TreeNode[] = [];
    for (const r of reports.get(person.id) ?? []) {
      if (!ancestors.has(r.id)) children.push(toNode(r, [person.id, ...above]));
    }
    return { person, children };
  };
  const roots = people.filter((p) => !p.managerId).map((p) => toNode(p, []));
  for (const p of people) if (!ancestors.has(p.id)) roots.push(toNode(p, []));
  return { roots, ancestors };
};

export interface PlacedPerson {
  node: TreeNode;
  parentId: string | null;
  x: number;
  y: number;
}

/** Where every visible card goes: top-left corners, children only under expanded people. */
export const layoutOrg = (roots: TreeNode[], expanded: ReadonlySet<string>): PlacedPerson[] => {
  // One hidden parent over all the tops, so several tops lay out side by side.
  type Item = { node: TreeNode | null; children: TreeNode[] };
  const root = hierarchy<Item>({ node: null, children: roots }, (item) =>
    item.node === null || expanded.has(item.node.person.id)
      ? item.children.map((node) => ({ node, children: node.children }))
      : [],
  );
  const placed = tree<Item>()
    .nodeSize([CARD_WIDTH + GAP_X, CARD_HEIGHT + GAP_Y])
    .separation(() => 1)(root);
  return placed.descendants().flatMap((d) =>
    d.data.node
      ? [
          {
            node: d.data.node,
            parentId: d.parent?.data.node?.person.id ?? null,
            x: d.x - CARD_WIDTH / 2,
            y: d.y,
          },
        ]
      : [],
  );
};
