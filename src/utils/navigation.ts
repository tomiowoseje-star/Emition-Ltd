export type AppPage = 'home' | 'mission' | 'master-plan';

export function resolvePageFromHash(hash: string): AppPage {
  if (hash === '#mission') {
    return 'mission';
  }
  if (hash === '#master-plan') {
    return 'master-plan';
  }
  return 'home';
}

export function isSubPageHash(hash: string): boolean {
  return hash === '#mission' || hash === '#master-plan';
}
