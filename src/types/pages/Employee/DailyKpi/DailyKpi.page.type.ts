export type Tab = 'me' | 'team' | 'org';

export type TileProps = {
  label: string;
  value: string;
  note?: string;
  bad?: boolean;
};
