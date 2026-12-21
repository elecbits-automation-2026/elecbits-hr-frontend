import type { Node } from '@xyflow/react';
import type { OrganizationTreePerson } from '@typeDefs/services/api/organizations.api.service.type';

export type PersonNode = Node<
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

export interface OrgChartProps {
  people: OrganizationTreePerson[];
  meId: string;
  /** Open every top at the start (a department); otherwise only the line above me. */
  openTops: boolean;
  onOpen: (id: string) => void;
}
