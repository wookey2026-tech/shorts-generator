import { ShortsGenerator } from "@/components/ShortsGenerator";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              S
            </div>
            <h1 className="text-xl font-bold text-white">Shorts Generator</h1>
          </div>
          <span className="text-xs text-gray-500">Powered by Remotion</span>
        </div>
      </header>

      {/* Main content */}
      <ShortsGenerator />
    </main>
  );
}
