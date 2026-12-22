/** One track-level dependency: `blockerTrackId` must reach DONE before `blockedTrackId` is ready. */
export interface TrackDependencyEdge {
  id: string;
  /** The track that must finish first. */
  blockerTrackId: string;
  /** The track that waits. */
  blockedTrackId: string;
}

/**
 * Response from `client.tracks.listDependencyEdges()`: every track-level edge the caller can
 * see, unordered. An edge is listed only when the caller may open BOTH tracks, so a track can
 * be held out of `listReady()` by a blocker this list leaves out.
 */
export interface ListTrackDependencyEdgesResponse {
  edges: TrackDependencyEdge[];
}
