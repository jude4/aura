const assetRoot = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/assets`;

/** Resolve a repository-owned URL relative to public/assets and the app base path. */
export function assetUrl(path: string): string {
  return `${assetRoot}/${path.replace(/^\/+/, "")}`;
}
