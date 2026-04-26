# Gold Kinen Chat Frontend

Frontend web application for the Gold Kinen Customer Support Chat System.

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Socket.io-client (WebSocket)
- Zustand (State management)

## Project Structure

```
frontend/
├── src/
│   ├── app/              # Next.js app directory
│   │   ├── customer/     # Customer pages
│   │   ├── agent/        # Agent pages
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   │   ├── chat/         # Chat components
│   │   ├── agent/        # Agent components
│   │   ├── customer/     # Customer components
│   │   └── ui/           # Reusable UI components
│   ├── lib/              # Utilities & helpers
│   ├── hooks/            # Custom React hooks
│   ├── store/            # Zustand stores
│   ├── types/            # TypeScript types
│   └── styles/           # Global styles
├── public/               # Static assets
└── package.json
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

### 3. Start Development Server

```bash
npm run dev
```

Application will start on `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Pages

- `/` - Home page with links to customer and agent interfaces
- `/customer` - Customer chat interface
- `/agent/login` - Agent login page
- `/agent/dashboard` - Agent dashboard (after login)

## Features

### Customer Interface

- Enter name and phone/email to join
- Wait in queue if agents are busy
- Real-time chat with agent
- Typing indicators
- Message timestamps

### Agent Interface

- Secure login with access code
- View waiting customers in queue
- Accept customers one at a time
- Real-time chat interface
- View customer information
- End chat sessions

## Styling

This project uses Tailwind CSS with custom color themes:

- Primary color: Orange (Gold theme)
- Accent color: Green (Success states)

Customize colors in `tailwind.config.js`

## License

Proprietary - Gold Kinen Ltd.
