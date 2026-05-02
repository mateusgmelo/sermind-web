import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SerMind Web — O aplicativo nº1 para quem carrega as Boas Novas',
  description: 'Crie, edite e organize sermões com praticidade. Estude com IA, use o modo púlpito e leve suas mensagens com excelência. SerMind Web — sua jornada ministerial organizada.',
  keywords: ['sermão', 'pregação', 'ministério', 'bíblia', 'pastor', 'igreja', 'devocional', 'sermind'],
  authors: [{ name: 'SerMind' }],
  openGraph: {
    title: 'SerMind Web — O aplicativo nº1 para quem carrega as Boas Novas',
    description: 'Crie, edite e organize sermões com praticidade, estude com IA e leve suas mensagens de forma inteligente.',
    type: 'website',
    locale: 'pt_BR',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
      </body>
    </html>
  );
}
