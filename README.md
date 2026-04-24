# Nihongo Jap - Japanese Language Learning Platform

A modern, interactive web application designed to help learners master Japanese language fundamentals through structured lessons, pronunciation guidance, and engaging user experiences.

## Overview

Nihongo Jap is a full-stack web application that provides comprehensive Japanese language instruction with a focus on character recognition (Hiragana, Katakana) and foundational vocabulary. The platform combines interactive learning modules with text-to-speech capabilities for authentic pronunciation practice.

## Features

- **Character Learning Modules** – Master Hiragana and Katakana with organized lessons and examples
- **Text-to-Speech Integration** – Native Japanese pronunciation for all characters and words
- **User Authentication** – Secure user accounts for personalized learning progress
- **Interactive UI Components** – Responsive, accessible interface built with modern React patterns
- **Drag-and-Drop Functionality** – Engaging interactive exercises for enhanced retention
- **Real-time Data Synchronization** – WebSocket support for collaborative and live features
- **Persistent Data Storage** – SQLite database with Prisma ORM for reliable data management

## Technology Stack

### Frontend
- **Framework**: [Next.js](https://nextjs.org/) 14+ with TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **State Management**: [TanStack React Query](https://tanstack.com/query)
- **Forms**: [React Hook Form](https://react-hook-form.com/)
- **Drag & Drop**: [@dnd-kit](https://docs.dndkit.com/)

### Backend & Database
- **Runtime**: Node.js
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: SQLite
- **Server**: Next.js API Routes

### Development & Deployment
- **Package Manager**: Bun
- **Linting**: ESLint
- **Build**: Standalone Next.js build with static file optimization
- **Server**: Custom Node.js server

## Installation

### Prerequisites
- Node.js 18+ or Bun 1.0+
- SQLite 3

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Nihongo_Jap
   ```

2. **Install dependencies**
   ```bash
   bun install
   # or
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update `.env.local` with your database URL:
   ```
   DATABASE_URL="file:./dev.db"
   ```

4. **Set up the database**
   ```bash
   bun db:generate
   bun db:push
   ```

## Usage

### Development

Start the development server:
```bash
bun dev
```
The application will be available at `http://localhost:3001`

### Production Build

Build the application:
```bash
bun build
```

Start the production server:
```bash
bun start
```

## Database Management

### Prisma Commands

- **Generate Prisma Client**
  ```bash
  bun db:generate
  ```

- **Push schema to database**
  ```bash
  bun db:push
  ```

- **Run migrations**
  ```bash
  bun db:migrate
  ```

- **Reset database** (development only)
  ```bash
  bun db:reset
  ```

## Project Structure

```
Nihongo_Jap/
├── src/
│   ├── app/              # Next.js app directory
│   │   ├── api/          # API routes and endpoints
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   │   └── ui/           # shadcn/ui component library
│   ├── hooks/            # Custom React hooks
│   └── lib/              # Utilities and shared functions
│       ├── db.ts         # Database client initialization
│       ├── japanese-data.ts  # Character and vocabulary data
│       └── utils.ts      # Helper utilities
├── prisma/
│   └── schema.prisma     # Database schema
├── public/               # Static assets
├── next.config.ts        # Next.js configuration
└── tailwind.config.ts    # Tailwind CSS configuration
```

## API Endpoints

### TTS (Text-to-Speech)
- **Endpoint**: `POST /api/tts`
- **Purpose**: Generate audio pronunciation for Japanese text

### Core API
- **Endpoint**: `GET /api`
- **Purpose**: General API health and status

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards
- Follow ESLint configuration
- Maintain TypeScript type safety
- Write clear, descriptive commit messages
- Test changes locally before submitting

## Code Quality

Run the linter to check code quality:
```bash
bun lint
```

## Deployment

The application is configured for standalone deployment with optimized static file handling. Build output includes:
- Standalone server executable
- Pre-optimized static files
- Public assets

Deploy the `.next/standalone` directory to your hosting environment.

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Support

For questions, issues, or feature requests, please open an issue in the repository or contact the development team.

---

**Built with ❤️ for Japanese language learners**
