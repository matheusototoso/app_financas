export type TransactionType = 'receita' | 'despesa'

export type Category =
  | 'Alimentação'
  | 'Transporte'
  | 'Moradia'
  | 'Lazer'
  | 'Saúde'
  | 'Educação'
  | 'Salário'
  | 'Freelance'
  | 'Outros'

export interface Transaction {
  id: string
  user_id: string
  description: string
  amount: number
  date: string
  type: TransactionType
  category: Category
  created_at: string
  updated_at: string
}

export interface TransactionFormData {
  description: string
  amount: number
  date: string
  type: TransactionType
  category: Category
}

export interface TransactionFilters {
  month: number
  year: number
  category: string
  search: string
  type: string
}

export interface SummaryData {
  totalRevenue: number
  totalExpenses: number
  balance: number
}

export interface CategoryBreakdown {
  category: string
  amount: number
  color: string
}
