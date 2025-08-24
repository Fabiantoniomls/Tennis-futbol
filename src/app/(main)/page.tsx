import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Swords, TrendingUp, GitCompareArrows } from 'lucide-react';

const features = [
  {
    title: 'Player Profiles',
    description: 'Explore in-depth profiles of ATP players, including bio, stats, and performance history.',
    href: '/players',
    icon: Users,
  },
  {
    title: 'Match Explorer',
    description: 'Filter and search through years of match results and detailed statistics.',
    href: '/matches',
    icon: Swords,
  },
  {
    title: 'Ranking History',
    description: 'Visualize historical ATP rankings and track the career progression of your favorite players.',
    href: '/rankings',
    icon: TrendingUp,
  },
  {
    title: 'Player Comparison',
    description: 'Compare two players side-by-side to analyze their stats and head-to-head record.',
    href: '/compare',
    icon: GitCompareArrows,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight text-primary">Welcome to Tennis Data Hub</h1>
        <p className="text-lg text-muted-foreground">
          Your one-stop destination for ATP Tennis rankings, results, and statistics.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {features.map((feature) => (
          <Card key={feature.title} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-4">
                <feature.icon className="h-8 w-8 text-accent" />
                <CardTitle>{feature.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <CardDescription>{feature.description}</CardDescription>
            </CardContent>
            <div className="p-6 pt-0">
              <Link href={feature.href} passHref>
                <Button variant="outline" className="w-full">
                  Go to {feature.title} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
