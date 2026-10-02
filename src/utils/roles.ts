export function isManager(role?: string) {
  return role === 'OWNER' || role === 'ADMIN';
}
