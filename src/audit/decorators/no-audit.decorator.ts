import { SetMetadata } from '@nestjs/common';

export const NO_AUDIT = 'noAudit';
export const NoAudit = () => SetMetadata(NO_AUDIT, true);