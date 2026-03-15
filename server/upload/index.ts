export * from './services/attachment.service';
export * from './services/token.service';

import * as attachmentService from './services/attachment.service';
import * as tokenService from './services/token.service';

export const generateSignedUrl = async (userId: string, attachmentId: string) => {
  if (!userId) throw new Error('UserId required');

  const hasAccess = await attachmentService.checkAccess(attachmentId, userId);
  if (!hasAccess) throw new Error('Unauthorized access to attachment');

  return await tokenService.generateSignedUrl(attachmentId);
};
