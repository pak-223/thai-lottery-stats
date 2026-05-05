export interface LotteryResult {
  id?: string
  draw_date: string
  first: string
  second: string[]
  third: string[]
  fourth: string[]
  fifth: string[]
  last2: string
  last3f: string[]
  last3b: string[]
  near1: string[]
  pdf_url: string | null
  youtube_url: string | null
}

export interface LotteryStatHistoryEntry {
  date: string
  prize_type: string
}

export interface LotteryStat {
  number: string
  type: '2digit' | '3digit' | '6digit'
  total_count: number
  last_draw_date: string | null
  missing_draws: number
  history: LotteryStatHistoryEntry[]
}

export interface DreamEntry {
  keyword: string
  numbers: string[]
  category: string
}
