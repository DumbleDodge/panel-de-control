import type { TautulliConfig } from './config.ts'
import { tautulliRequest } from './tautulliClient.ts'

interface RawLibrary {
  section_id: number | string
  section_name: string
  section_type: string
  count: number | string
  parent_count?: number | string
  child_count?: number | string
}

interface RawHomeStatRow {
  title?: string
  full_title?: string
  friendly_name?: string
  user?: string
  total_plays?: number | string
  plays?: number | string
  count?: number | string
  total_duration?: number | string
  duration?: number | string
  thumb?: string
  user_thumb?: string
}

interface RawHomeStat {
  stat_id: string
  rows: RawHomeStatRow[]
}

interface RawHistoryResult {
  recordsFiltered: number
}

interface RawHistoryRow {
  user?: string
  friendly_name?: string
  title?: string
  full_title?: string
  grandparent_title?: string
  media_type?: string
  thumb?: string
  date?: number | string
  percent_complete?: number | string
}

interface RawHistoryList {
  data: RawHistoryRow[]
}

interface RawWatchTimeStat {
  query_days: number | string
  total_time: number | string
}

export interface LibraryCounts {
  movies: number
  shows: number
  episodes: number
}

export interface WatchTimeByType {
  movies: number
  shows: number
}

export interface PlaysByType {
  movies: number
  episodes: number
}

export interface TopMediaItem {
  title: string
  plays: number
  duration: number
  thumb?: string
}

export interface TopUser {
  name: string
  plays: number
  duration: number
}

export interface RecentPlay {
  title: string
  subtitle?: string
  user: string
  mediaType: string
  thumb?: string
  date: number
  percentComplete: number
}

export interface TautulliSummary {
  libraries: LibraryCounts
  watchTime: WatchTimeByType
  totalPlays: number
  playsByType: PlaysByType
  topMovies: TopMediaItem[]
  topShows: TopMediaItem[]
  topUsers: TopUser[]
  recentPlays: RecentPlay[]
}

function toNumber(value: number | string | undefined): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value) || 0
  return 0
}

function libraryCounts(libraries: RawLibrary[]): LibraryCounts {
  let movies = 0
  let shows = 0
  let episodes = 0
  for (const lib of libraries) {
    if (lib.section_type === 'movie') movies += toNumber(lib.count)
    else if (lib.section_type === 'show') {
      shows += toNumber(lib.count)
      episodes += toNumber(lib.child_count)
    }
  }
  return { movies, shows, episodes }
}

async function fetchWatchTimeForSection(config: TautulliConfig, sectionId: number | string, days: number): Promise<number> {
  const queryDays = days > 0 ? days : 0
  const stats = await tautulliRequest<RawWatchTimeStat[]>(config, 'get_library_watch_time_stats', {
    section_id: sectionId,
    query_days: queryDays,
  })
  const match = stats.find((stat) => toNumber(stat.query_days) === queryDays)
  return toNumber(match?.total_time)
}

async function fetchWatchTime(config: TautulliConfig, libraries: RawLibrary[], days: number): Promise<WatchTimeByType> {
  const movieLibs = libraries.filter((lib) => lib.section_type === 'movie')
  const showLibs = libraries.filter((lib) => lib.section_type === 'show')

  const [movieTimes, showTimes] = await Promise.all([
    Promise.all(movieLibs.map((lib) => fetchWatchTimeForSection(config, lib.section_id, days))),
    Promise.all(showLibs.map((lib) => fetchWatchTimeForSection(config, lib.section_id, days))),
  ])

  return {
    movies: movieTimes.reduce((sum, time) => sum + time, 0),
    shows: showTimes.reduce((sum, time) => sum + time, 0),
  }
}

async function fetchPlaysCount(config: TautulliConfig, days: number, mediaType?: string): Promise<number> {
  const params: Record<string, string | number> = { length: 1 }
  if (days > 0) {
    const after = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    params.after = after
  }
  if (mediaType) params.media_type = mediaType
  const result = await tautulliRequest<RawHistoryResult>(config, 'get_history', params)
  return result.recordsFiltered ?? 0
}

function mapMediaRows(rows: RawHomeStatRow[]): TopMediaItem[] {
  return rows.map((row) => ({
    title: row.title ?? row.full_title ?? 'Desconocido',
    plays: toNumber(row.total_plays ?? row.plays ?? row.count),
    duration: toNumber(row.total_duration ?? row.duration),
    thumb: row.thumb || undefined,
  }))
}

function mapUserRows(rows: RawHomeStatRow[]): TopUser[] {
  return rows.map((row) => ({
    name: row.friendly_name ?? row.user ?? 'Usuario',
    plays: toNumber(row.total_plays ?? row.plays ?? row.count),
    duration: toNumber(row.total_duration ?? row.duration),
  }))
}

async function fetchRecentPlays(config: TautulliConfig, limit: number): Promise<RecentPlay[]> {
  const result = await tautulliRequest<RawHistoryList>(config, 'get_history', {
    length: limit,
    order_column: 'date',
    order_dir: 'desc',
  })

  return result.data.map((row) => ({
    title: row.title ?? row.full_title ?? 'Desconocido',
    subtitle: row.grandparent_title || undefined,
    user: row.friendly_name ?? row.user ?? 'Usuario',
    mediaType: row.media_type ?? 'movie',
    thumb: row.thumb || undefined,
    date: toNumber(row.date),
    percentComplete: toNumber(row.percent_complete),
  }))
}

export async function fetchTautulliSummary(config: TautulliConfig, days: number): Promise<TautulliSummary> {
  const rawLibraries = await tautulliRequest<RawLibrary[]>(config, 'get_libraries')

  const [totalPlays, moviePlays, episodePlays, watchTime, homeStats, recentPlays] = await Promise.all([
    fetchPlaysCount(config, days),
    fetchPlaysCount(config, days, 'movie'),
    fetchPlaysCount(config, days, 'episode'),
    fetchWatchTime(config, rawLibraries, days),
    tautulliRequest<RawHomeStat[]>(config, 'get_home_stats', {
      time_range: days > 0 ? days : 3650,
      stats_type: 'plays',
      stats_count: 10,
    }),
    fetchRecentPlays(config, 6),
  ])

  const topMovies = mapMediaRows(homeStats.find((stat) => stat.stat_id === 'top_movies')?.rows ?? [])
  const topShows = mapMediaRows(homeStats.find((stat) => stat.stat_id === 'top_tv')?.rows ?? [])
  const topUsers = mapUserRows(homeStats.find((stat) => stat.stat_id === 'top_users')?.rows ?? [])

  return {
    libraries: libraryCounts(rawLibraries),
    watchTime,
    totalPlays,
    playsByType: { movies: moviePlays, episodes: episodePlays },
    topMovies,
    topShows,
    topUsers,
    recentPlays,
  }
}
