import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <main className="flex flex-col items-center justify-center w-full flex-1 px-20 text-center">
        <h1 className="text-6xl font-bold text-blue-600">
          Doctor SaaS
        </h1>

        <p className="mt-3 text-2xl text-gray-600">
          Modern Multi-Tenant Clinic Management
        </p>

        <div className="mt-8">
          <Link href="/login">
            <Button size="lg" className="text-lg">
              Login to Dashboard
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
