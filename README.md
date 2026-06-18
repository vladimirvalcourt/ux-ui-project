# UX:UI Studio

A modern design studio built with React, TypeScript, and Vite, featuring AI-powered design tools and Supabase backend integration.

## Features

- **App Flow Builder**: Generate complete app flows with screen blueprints
- **Image to Code**: Convert design images into production-ready code
- **Screenshot Studio**: Create beautiful product screenshots
- **Improve Mode**: Get AI-powered design critiques and suggestions
- **Supabase Backend**: Full authentication (JWT), database, storage, and real-time infrastructure

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Backend**: Supabase (Authentication, Database, Storage)
- **AI Integration**: Multi-provider support (DALL-E, Stable Diffusion, etc.)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd UX:UI
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials
```

4. Start the development server:
```bash
npm run dev
```

## Supabase Setup

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions on:
- Configuring your Supabase project
- Setting up database schema
- Creating storage buckets
- Enabling authentication

## Project Structure

```
src/
├── components/          # UI components
│   ├── appFlow/        # App Flow Builder components
│   ├── imageToCode/    # Image to Code components
│   ├── layout/         # Layout components
│   └── ui/             # Shared UI components
├── features/           # Feature modules
│   ├── app-flow-builder/
│   ├── image-to-code/
│   ├── improve-mode/
│   └── screenshot-studio/
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
├── services/           # API and service layer
│   └── supabase/       # Supabase integration
├── store/              # Global state management
├── types/              # TypeScript type definitions
└── utils/              # Helper functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Documentation

- [Supabase Integration Guide](./SUPABASE_SETUP.md)
- [Architecture Overview](./ARCHITECTURE.md)
- [Design System](./DESIGN.md)
- [Migration Guide](./MIGRATION.md)

## License

MIT
