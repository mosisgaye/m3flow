// JWT expiration as seconds for type compatibility with jsonwebtoken
function parseExpiresIn(value: string): number {
  const match = value.match(/^(\d+)([smhd])$/);
  if (!match) return 900; // 15 minutes default

  const num = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 's': return num;
    case 'm': return num * 60;
    case 'h': return num * 60 * 60;
    case 'd': return num * 60 * 60 * 24;
    default: return 900;
  }
}

export const jwtConstants = {
  secret: process.env.JWT_SECRET as string,
  expiresIn: parseExpiresIn(process.env.JWT_EXPIRES_IN || '15m'),
  refreshSecret: process.env.JWT_REFRESH_SECRET as string,
  refreshExpiresIn: parseExpiresIn(process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
};