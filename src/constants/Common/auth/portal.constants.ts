/**
 * Frontend surfaces (design doc §1). Unlike the XOR demo's three separate
 * front doors, the HRMS is ONE app for one org: every person is an Employee,
 * and the HR/Admin consoles are extra surfaces unlocked by what the signed-in
 * employee may do. HR is one console enclosing its four portal sections —
 * HRBP, TA, PR and OPS; holding a permission that opens any HR page unlocks
 * /hr, and the sidebar filters to those pages (utils/sections.ts). Admin is
 * the Owner / SuperAdmins alone.
 */
export const APP_SECTION = {
  employee: 'employee', // everyone: home, profile, my team, my assets, resignation
  hr: 'hr', // HRBP + TA + PR + OPS: people, org, hiring, payroll, exits, assets
  admin: 'admin', // Owner/SuperAdmin: roles & access, audit log, org settings
} as const;

export type AppSection = (typeof APP_SECTION)[keyof typeof APP_SECTION];
