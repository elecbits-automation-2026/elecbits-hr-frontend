/** One open-door action; `done` is its success toast. */
export type OpenDoorActionVars = { fn: () => Promise<unknown>; done: string };
