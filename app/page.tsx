import ArcadeCabinet from '@/components/ArcadeCabinet';
import TetrisGame from '@/components/TetrisGame';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-3 sm:p-6">
      <ArcadeCabinet>
        <div className="p-3 sm:p-5">
          <TetrisGame />
        </div>
      </ArcadeCabinet>
    </main>
  );
}
