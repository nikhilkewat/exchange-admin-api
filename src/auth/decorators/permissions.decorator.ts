import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export type PermissionAction = 'canview' | 'canadd' | 'canupdate' | 'candelete';

export interface PermissionRequirement {
  page: string; // UUID of the page or pagename
  action: PermissionAction;
}

export const Permissions = (requirements: PermissionRequirement[]) =>
  SetMetadata(PERMISSIONS_KEY, requirements);
