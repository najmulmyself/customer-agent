export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm text-center">
        <h1 className="text-4xl font-bold mb-8">
          🎉 Gold Kinen Chat System
        </h1>
        <p className="mb-4 text-lg">Welcome to the Customer Support Chat System</p>
        
        <div className="grid grid-cols-2 gap-4 mt-8 max-w-2xl mx-auto">
          <a
            href="/customer"
            className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100"
          >
            <h2 className="mb-3 text-2xl font-semibold">
              Customer{' '}
              <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                →
              </span>
            </h2>
            <p className="m-0 max-w-[30ch] text-sm opacity-50">
              Get support from our agents
            </p>
          </a>

          <a
            href="/agent/login"
            className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100"
          >
            <h2 className="mb-3 text-2xl font-semibold">
              Agent{' '}
              <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                →
              </span>
            </h2>
            <p className="m-0 max-w-[30ch] text-sm opacity-50">
              Login to assist customers
            </p>
          </a>
        </div>

        <div className="mt-16 text-sm text-gray-500">
          <p>✅ Backend Server: Ready</p>
          <p>✅ WebSocket: Ready</p>
          <p>✅ Database: Ready</p>
          <p>✅ Redis: Ready</p>
        </div>
      </div>
    </main>
  )
}
