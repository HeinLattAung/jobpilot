import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ApiStatus } from '@/components/common/ApiStatus';

export default function Home() {
  return (
    <main className="bg-background flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">JobPilot</CardTitle>
          <CardDescription>
            Paste a job description, get an AI match score and an honest cover letter, and track
            every application on a board.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ApiStatus />
        </CardContent>
      </Card>
    </main>
  );
}
