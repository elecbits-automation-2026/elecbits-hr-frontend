import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as departmentsApi from '@services/api/departments.api.service';
import type { SaveUnitInput } from '@typeDefs/hooks/Hrbp/Departments/useSaveUnit.hook.type';
import { invalidateUnits } from '@hooks/Hrbp/Departments/mutation/invalidateUnits';

/** Adds a unit, or sends only what changed on an existing one. A chapter has no parent. */
export const useSaveUnit = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ unit, name, kind, parentId }: SaveUnitInput) => {
      const parent = kind === 'chapter' ? null : parentId || null;
      if (!unit) {
        return departmentsApi.create({ name: name.trim(), kind, parentId: parent ?? undefined });
      }
      return departmentsApi.update(unit.id, {
        ...(name.trim() !== unit.name ? { name: name.trim() } : {}),
        ...(kind !== unit.kind ? { kind } : {}),
        ...(parent !== unit.parentId ? { parentId: parent } : {}),
      });
    },
    onSuccess: () => invalidateUnits(queryClient),
  });
  return { saveUnit: m.mutate, isSavingUnit: m.isPending, saveUnitError: m.error };
};
