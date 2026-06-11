'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Header } from '@/components/layout/header'
import { SummaryCards } from '@/components/dashboard/summary-cards'
import { CategoryChart } from '@/components/dashboard/category-chart'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CATEGORY_COLORS, MONTHS } from '@/lib/constants'
import type { Transaction, SummaryData, CategoryBreakdown } from '@/types'

function getCurrentPeriod() {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState(getCurrentPeriod)

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true)
    const supabase = createClient()

    const startDate = `${period.year}-${String(period.month).padStart(2, '0')}-01`
    const lastDay = new Date(period.year, period.month, 0).getDate()
    const endDate = `${period.year}-${String(period.month).padStart(2, '0')}-${lastDay}`

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false })

    if (!error && data) {
      setTransactions(data as Transaction[])
    }
    setIsLoading(false)
  }, [period])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  const summaryData: SummaryData = {
    totalRevenue: transactions
      .filter((t) => t.type === 'receita')
      .reduce((sum, t) => sum + t.amount, 0),
    totalExpenses: transactions
      .filter((t) => t.type === 'despesa')
      .reduce((sum, t) => sum + t.amount, 0),
    balance: 0,
  }
  summaryData.balance = summaryData.totalRevenue - summaryData.totalExpenses

  const categoryBreakdown: CategoryBreakdown[] = Object.entries(
    transactions
      .filter((t) => t.type === 'despesa')
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] ?? 0) + t.amount
        return acc
      }, {})
  )
    .map(([category, amount]) => ({
      category,
      amount,
      color: CATEGORY_COLORS[category] ?? '#6B7280',
    }))
    .sort((a, b) => b.amount - a.amount)

  const monthLabel =
    MONTHS.find((m) => m.value === period.month)?.label ?? ''

  return (
    <>
      <Header
        title="Dashboard"
        description={`${monthLabel} de ${period.year}`}
      />

      <main className="flex-1 p-4 md:p-6 space-y-6">
        {/* Filtro de período */}
        <div className="flex items-center gap-3">
          <Select
            value={String(period.month)}
            onValueChange={(v) => setPeriod((p) => ({ ...p, month: Number(v) }))}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Mês" />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m) => (
                <SelectItem key={m.value} value={String(m.value)}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(period.year)}
            onValueChange={(v) => setPeriod((p) => ({ ...p, year: Number(v) }))}
          >
            <SelectTrigger className="w-28">
              <SelectValue placeholder="Ano" />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
            <div className="h-80 rounded-xl bg-muted animate-pulse" />
          </div>
        ) : (
          <>
            <SummaryCards data={summaryData} />

            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
              <CategoryChart data={categoryBreakdown} />
              <RecentTransactions transactions={transactions.slice(0, 8)} />
            </div>
          </>
        )}
      </main>
    </>
  )
}
