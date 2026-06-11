'use client'

import { useEffect, useState, useCallback } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'
import {
  Plus,
  Pencil,
  Trash2,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Header } from '@/components/layout/header'
import { TransactionForm } from '@/components/transactions/transaction-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { CATEGORIES, MONTHS } from '@/lib/constants'
import type { Transaction, TransactionFormData } from '@/types'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function getCurrentPeriod() {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}

const PAGE_SIZE = 20

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [period, setPeriod] = useState(getCurrentPeriod)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [page, setPage] = useState(1)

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
      .order('created_at', { ascending: false })

    if (!error && data) {
      setTransactions(data as Transaction[])
    }
    setIsLoading(false)
  }, [period])

  useEffect(() => {
    fetchTransactions()
    setPage(1)
  }, [fetchTransactions])

  // Filtros locais
  const filtered = transactions.filter((t) => {
    const matchSearch =
      search === '' ||
      t.description.toLowerCase().includes(search.toLowerCase())
    const matchCategory =
      categoryFilter === 'all' || t.category === categoryFilter
    const matchType = typeFilter === 'all' || t.type === typeFilter
    return matchSearch && matchCategory && matchType
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  async function handleSubmit(data: TransactionFormData) {
    setIsSubmitting(true)
    const supabase = createClient()
    const { data: user } = await supabase.auth.getUser()

    if (!user.user) {
      toast.error('Sessão expirada. Faça login novamente.')
      setIsSubmitting(false)
      return
    }

    if (editing) {
      const { error } = await supabase
        .from('transactions')
        .update(data)
        .eq('id', editing.id)

      if (error) {
        toast.error('Erro ao atualizar transação.')
      } else {
        toast.success('Transação atualizada!')
        setFormOpen(false)
        setEditing(null)
        fetchTransactions()
      }
    } else {
      const { error } = await supabase.from('transactions').insert({
        ...data,
        user_id: user.user.id,
      })

      if (error) {
        toast.error('Erro ao adicionar transação.')
      } else {
        toast.success('Transação adicionada!')
        setFormOpen(false)
        fetchTransactions()
      }
    }
    setIsSubmitting(false)
  }

  async function handleDelete(id: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Erro ao excluir transação.')
    } else {
      toast.success('Transação excluída.')
      setTransactions((prev) => prev.filter((t) => t.id !== id))
    }
  }

  function handleEdit(transaction: Transaction) {
    setEditing(transaction)
    setFormOpen(true)
  }

  function handleNewTransaction() {
    setEditing(null)
    setFormOpen(true)
  }

  function exportCSV() {
    const headers = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Valor']
    const rows = filtered.map((t) => [
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.type,
      t.category,
      t.amount.toFixed(2).replace('.', ','),
    ])

    const csv = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const monthLabel =
      MONTHS.find((m) => m.value === period.month)?.label ?? String(period.month)
    link.href = url
    link.download = `financas_${monthLabel}_${period.year}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exportado com sucesso!')
  }

  const monthLabel =
    MONTHS.find((m) => m.value === period.month)?.label ?? ''

  return (
    <>
      <Header
        title="Transações"
        description={`${monthLabel} de ${period.year} · ${filtered.length} lançamentos`}
      />

      <main className="flex-1 p-4 md:p-6 space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Filtros de período */}
          <div className="flex gap-2">
            <Select
              value={String(period.month)}
              onValueChange={(v) => {
                setPeriod((p) => ({ ...p, month: Number(v) }))
                setPage(1)
              }}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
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
              onValueChange={(v) => {
                setPeriod((p) => ({ ...p, year: Number(v) }))
                setPage(1)
              }}
            >
              <SelectTrigger className="w-24">
                <SelectValue />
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

          {/* Busca */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por descrição..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="pl-9"
            />
          </div>

          {/* Filtro tipo */}
          <Select
            value={typeFilter}
            onValueChange={(v) => {
              setTypeFilter(v)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="receita">Receitas</SelectItem>
              <SelectItem value="despesa">Despesas</SelectItem>
            </SelectContent>
          </Select>

          {/* Filtro categoria */}
          <Select
            value={categoryFilter}
            onValueChange={(v) => {
              setCategoryFilter(v)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={exportCSV} title="Exportar CSV">
              <Download className="w-4 h-4" />
            </Button>
            <Button onClick={handleNewTransaction} className="gap-2">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nova transação</span>
            </Button>
          </div>
        </div>

        {/* Tabela */}
        <div className="rounded-xl border border-border/50 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-24">Data</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="hidden sm:table-cell">Categoria</TableHead>
                <TableHead className="hidden md:table-cell w-24">Tipo</TableHead>
                <TableHead className="text-right w-32">Valor</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}>
                      <div className="h-5 bg-muted animate-pulse rounded" />
                    </TableCell>
                  </TableRow>
                ))
              ) : paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    {transactions.length === 0
                      ? 'Nenhuma transação neste período.'
                      : 'Nenhuma transação encontrada com os filtros aplicados.'}
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((transaction) => (
                  <TableRow key={transaction.id} className="group">
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(transaction.date + 'T00:00:00'), 'dd/MM', {
                        locale: ptBR,
                      })}
                    </TableCell>
                    <TableCell className="font-medium text-sm">
                      {transaction.description}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary" className="text-xs">
                        {transaction.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          transaction.type === 'receita'
                            ? 'border-emerald-300 text-emerald-700 dark:border-emerald-700 dark:text-emerald-400'
                            : 'border-rose-300 text-rose-700 dark:border-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {transaction.type}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-semibold ${
                        transaction.type === 'receita'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {transaction.type === 'receita' ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <span className="sr-only">Ações</span>
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <circle cx="12" cy="5" r="1" fill="currentColor" />
                              <circle cx="12" cy="12" r="1" fill="currentColor" />
                              <circle cx="12" cy="19" r="1" fill="currentColor" />
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(transaction)}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(transaction.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {(page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filtered.length)} de {filtered.length}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </main>

      <TransactionForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSubmit}
        transaction={editing}
        isSubmitting={isSubmitting}
      />
    </>
  )
}
