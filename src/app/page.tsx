import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  BarChart3,
  TrendingUp,
  Shield,
  Download,
  ArrowRight,
  CheckCircle2,
  Smartphone,
} from 'lucide-react'

const features = [
  {
    icon: BarChart3,
    title: 'Dashboard Visual',
    description:
      'Visualize receitas, despesas e saldo em cards claros. Gráfico de pizza mostra onde seu dinheiro vai por categoria.',
  },
  {
    icon: TrendingUp,
    title: 'Controle Total',
    description:
      'Registre e categorize cada transação. Filtre por período, categoria ou palavra-chave para encontrar qualquer lançamento.',
  },
  {
    icon: Shield,
    title: 'Seus Dados, Só Seus',
    description:
      'Autenticação segura com e-mail e senha. Cada usuário acessa apenas suas próprias informações.',
  },
  {
    icon: Download,
    title: 'Exportação CSV',
    description:
      'Exporte suas transações filtradas para Excel ou Google Sheets com um clique.',
  },
  {
    icon: Smartphone,
    title: '100% Responsivo',
    description:
      'Use no celular, tablet ou desktop. Interface adaptada para qualquer tela.',
  },
  {
    icon: CheckCircle2,
    title: '9 Categorias',
    description:
      'Alimentação, Transporte, Moradia, Lazer, Saúde, Educação, Salário, Freelance e Outros.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg tracking-tight">FinançasPro</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Entrar
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm">Começar grátis</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-6 py-24 text-center">
        <div className="max-w-3xl mx-auto">
          <Badge variant="secondary" className="mb-6">
            Controle financeiro simples e visual
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight mb-6">
            Saiba para onde{' '}
            <span className="text-primary">seu dinheiro</span>{' '}
            está indo
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Registre receitas e despesas, visualize seu saldo em tempo real e tome
            decisões financeiras com confiança — tudo em um dashboard limpo e intuitivo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                Criar conta gratuita
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Já tenho conta
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight mb-3">
              Tudo que você precisa para organizar as finanças
            </h2>
            <p className="text-muted-foreground text-lg">
              Sem planilhas complicadas. Sem dados espalhados.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-card rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="px-6 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            Comece hoje, é gratuito
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Crie sua conta em segundos e tenha controle total das suas finanças pessoais.
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="gap-2">
              Criar conta gratuita
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
              <BarChart3 className="w-3 h-3 text-primary-foreground" />
            </div>
            <span>FinançasPro</span>
          </div>
          <span>Feito com Next.js + Supabase · {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  )
}
