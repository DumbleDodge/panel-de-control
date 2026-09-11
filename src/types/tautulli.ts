export interface TautulliLibraryCounts {
  movies: number
  shows: number
  episodes: number
}

export interface TautulliTopMediaItem {
  title: string
  plays: number
  duration: number
  thumb?: string
}

export interface TautulliTopUser {
  name: string
  plays: number
  duration: number
}

export interface TautulliWatchTime {
  movies: number
  shows: number
}

export interface TautulliPlaysByType {
  movies: number
  episodes: number
}

export interface TautulliRecentPlay {
  title: string
  subtitle?: string
  user: string
  mediaType: string
  thumb?: string
  date: number
  percentComplete: number
}

export interface TautulliSummary {
  libraries: TautulliLibraryCounts
  watchTime: TautulliWatchTime
  totalPlays: number
  playsByType: TautulliPlaysByType
  topMovies: TautulliTopMediaItem[]
  topShows: TautulliTopMediaItem[]
  topUsers: TautulliTopUser[]
  recentPlays: TautulliRecentPlay[]
}

export interface TautulliConnectionStatus {
  configured: boolean
  url?: string
}

export interface TautulliConnectionInput {
  url: string
  apiKey: string
}
