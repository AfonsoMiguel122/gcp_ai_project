import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-white/60">© {new Date().getFullYear()} GenAI Text. Todos os direitos reservados.</div>
        <div className="flex items-center gap-3 text-sm text-white/60">
          <Link href="/pricing" className="hover:text-white">
            Preços
          </Link>
          <Link href="/auth" className="hover:text-white">
            Acessar
          </Link>
        </div>
      </div>
    </footer>
  )
}

