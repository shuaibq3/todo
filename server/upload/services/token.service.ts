import jwt from 'jsonwebtoken';

const SIGN_SECRET = process.env.SIGN_SECRET || 'super-sign-secret-key';

export const generateSignedUrl = async (attachmentId: string) => {
  const signedUrlToken = jwt.sign({ attachmentId }, SIGN_SECRET, { expiresIn: '15m' });
  return { signedUrl: `/attachment/download/${signedUrlToken}` };
};

export const verifySignedToken = (token: string) => {
  if (!token) throw new Error('Token required');
  try {
    const payload = jwt.verify(token, SIGN_SECRET) as any;
    return { valid: true, attachmentId: payload.attachmentId };
  } catch (err) {
    throw new Error('Invalid or expired token');
  }
};
