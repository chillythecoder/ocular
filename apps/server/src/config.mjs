export const { OCULAR_SECRET: SECRET = '', OCULAR_ADMIN_PASSWORD: ADMIN = '' } = process.env;
if (SECRET.length < 32 || ADMIN.length < 12) {
  console.error('Set OCULAR_SECRET (32+ chars) and OCULAR_ADMIN_PASSWORD (12+ chars).');
  process.exit(1);
}
