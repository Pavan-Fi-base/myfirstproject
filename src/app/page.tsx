import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import NodeExplorer from '@/components/node-explorer';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/actions';
import { LogOut, Rocket } from 'lucide-react';

export default function Home() {
  const session = cookies().get('session');
  if (!session) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Rocket className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-semibold font-headline">Node Explorer</h1>
        </div>
        <form action={logout}>
          <Button variant="outline" size="sm">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </form>
      </header>
      <main className="flex-1 overflow-hidden">
        <NodeExplorer />
      </main>
    </div>
  );
}
