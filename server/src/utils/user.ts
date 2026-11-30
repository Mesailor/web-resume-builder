export function toPublicUser<T extends { password: string }>(
  user: T,
): Omit<T, "password"> {
  const { password, ...publicUser } = user;
  return publicUser;
}
