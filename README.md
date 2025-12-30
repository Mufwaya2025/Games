# 🎮 Family Games Platform with Tournaments

A complete web-based family games platform featuring real-money tournaments, multiplayer gaming, and Lenco payment integration for Zambia and Malawi.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15.3.5-black.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-blue.svg)
![License](https://img.shields.io/badge/MIT-green.svg)

## ✨ Features

### 🎯 All 9 Games Fully Functional
- **Tic Tac Toe** - Classic 3x3 with real-time multiplayer
- **Connect 4** - 6x7 board with win detection
- **Snakes & Ladders** - 100-cell board with dice rolling
- **Draughts/Checkers** - 8x8 board with jumps and king promotion
- **Dominoes** - Tile matching game with scoring
- **Sudoku** - Single-player with 3 difficulty levels
- **Ludo** - 4-player racing game with tokens
- **Chess** - Full chess with all piece movements
- **Scrabble** - Word building with bonus squares

### 💰 Monetization System
- **Lenco Payment Gateway** - Mobile money collections (Airtel, MTN, TNM)
- **Tournament System** - Entry fees fund cash prize pools
- **Subscription Plans** - Basic (Free), Premium (K50/mo), Pro (K150/mo)
- **Wallet Management** - Balance tracking and withdrawals
- **Skill-Based Gaming** - ELO rating system, not gambling

### 🔄 Real-Time Multiplayer
- **WebSocket Server** - Socket.io based real-time communication
- **Room System** - Create/join game rooms
- **Game State Sync** - Live updates across all players
- **Matchmaking** - Find opponents and start games

### 🏆 Tournament Features
- Multiple tournament types (Knockout, Swiss, Round-robin)
- Configurable entry fees and prize pools
- Premium-only tournaments
- Player registration and payment tracking
- Leaderboards and rankings

### 👤 User System
- Email/password authentication
- User profiles with avatars
- Statistics and game history
- Notification system
- Skill level tracking (ELO rating)

## 🚀 Tech Stack

- **Framework**: Next.js 15.3.5 (App Router)
- **Language**: TypeScript
- **Database**: Prisma ORM + SQLite
- **UI Library**: shadcn/ui (Tailwind CSS)
- **Real-Time**: Socket.io (WebSocket)
- **Payment**: Lenco API v2
- **Icons**: Lucide React
- **Deployment**: Vercel-ready

## 📁 Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx         # Landing page
│   │   ├── games/            # Games hub
│   │   ├── dashboard/         # User dashboard
│   │   ├── login/             # Authentication
│   │   ├── register/          # Registration
│   │   └── tournaments/      # Tournaments listing
│   ├── components/
│   │   ├── games/            # Game components (9 games)
│   │   └── ui/               # shadcn/ui components
│   ├── lib/
│   │   ├── db.ts             # Prisma client
│   │   └── lenco.ts          # Lenco payment integration
│   └── api/                   # API routes
│       ├── auth/            # Registration, login, logout
│       ├── tournaments/      # Tournament CRUD
│       ├── payments/         # Lenco payments
│       ├── subscriptions/     # Subscription management
│       └── seed/             # Database seeding
├── prisma/
│   └── schema.prisma           # Database schema
├── public/                     # Static assets
├── mini-services/
│   └── game-socket-service/ # Real-time game server
└── [config files]
```

## 🛠️ Installation

### Prerequisites
- Node.js 18+ or Bun
- npm, yarn, or bun
- Lenco API key (for payments)

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/family-games-platform.git
cd family-games-platform
```

2. **Install dependencies**
```bash
bun install
# or
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your values:
# - DATABASE_URL
# - LENCO_API_KEY
# - NEXT_PUBLIC_APP_URL
```

4. **Initialize database**
```bash
bun run db:push
```

5. **Seed database**
```bash
curl -X POST http://localhost:3000/api/seed
```

6. **Start the development servers**
```bash
# Terminal 1: Next.js app
bun run dev

# Terminal 2: WebSocket game server
cd mini-services/game-socket-service
bun run dev
```

## 📖 Running the Application

### Access Points
- **Main App**: http://localhost:3000
- **Games Hub**: http://localhost:3000/games
- **Dashboard**: http://localhost:3000/dashboard
- **Tournaments**: http://localhost:3000/tournaments
- **Login**: http://localhost:3000/login
- **Register**: http://localhost:3000/register

### Services
- **Next.js API**: Port 3000
- **WebSocket Server**: Port 3003

## 🎮 How to Play

1. **Create an Account**
   - Visit `/register` to sign up
   - Provide email, password, username, and phone number

2. **Choose a Game**
   - Browse all 9 games in `/games`
   - Select your preferred game

3. **Start Playing**
   - Create a room or join an existing one
   - Share the room ID with friends for multiplayer

4. **Join Tournaments**
   - Browse available tournaments in `/tournaments`
   - Pay entry fee via Lenco (mobile money)
   - Compete for cash prizes

5. **Track Progress**
   - View your statistics in `/dashboard`
   - Monitor wallet balance
   - Check tournament history

## 💳 Payment Integration

### Lenco Mobile Money Collection

The platform integrates with Lenco for secure mobile money payments:

**Supported Countries:**
- Zambia (zm) - Airtel, MTN
- Malawi (mw) - Airtel, TNM

**Payment Flow:**
1. User initiates payment from app
2. Lenco sends payment request to phone
3. User authorizes payment on mobile device
4. Lenco confirms payment via webhook
5. Platform processes payment and updates user account

**Payment Types:**
- Tournament entry fees
- Subscription payments
- Wallet top-ups
- Withdrawals

## 🏆 Tournament System

### Tournament Types
- **Knockout**: Single elimination, winner takes all
- **Swiss System**: Multiple rounds, consistent pairings
- **Round Robin**: Everyone plays everyone

### Prize Distribution
Prize pools are distributed based on tournament type and participants:
- Knockout: Winner takes 60-70%, platform keeps 10%
- Swiss: Top 3 players get prizes (50-30-20% split)
- Round Robin: Top 3 players get prizes

### Entry Fees
Range from K5 to K100 depending on tournament type and prize pool.

## 📊 Database Schema

The application uses Prisma ORM with SQLite database. Key models:

- **User**: Authentication, profile, wallet, skill level
- **Game**: All 9 games with metadata
- **Tournament**: Tournament configuration and participants
- **TournamentParticipant**: Player registration and status
- **Payment**: Transaction history and Lenco integration
- **Subscription**: User subscriptions and billing
- **GameMatch**: Multiplayer game records
- **Notification**: User notifications
- **LeaderboardEntry**: Rankings and scores

See `prisma/schema.prisma` for complete schema definition.

## 🔌 API Routes

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Payments
- `POST /api/payments/initiate` - Initiate Lenco payment
- `GET /api/payments/[reference]/status` - Check payment status
- `POST /api/payments/webhook` - Lenco payment webhook

### Tournaments
- `GET /api/tournaments` - List tournaments
- `POST /api/tournaments` - Create tournament
- `GET /api/tournaments/[id]` - Get tournament details
- `POST /api/tournaments/[id]/join` - Join tournament

### Subscriptions
- `GET /api/subscription-plans` - Get available plans
- `POST /api/subscriptions` - Create subscription

### Database
- `POST /api/seed` - Seed database with initial data

## 🎨 UI Components

The application uses shadcn/ui components built on Radix UI:
- Cards, Buttons, Inputs, Badges
- Tabs, Dialogs, Dropdowns
- Forms, Tables, Toasts
- And many more...

All components are styled with Tailwind CSS for a modern, responsive design.

## 🧪 Real-Time Gaming

Game rooms use Socket.io for real-time communication:

**Server Events:**
- `player:join` - Player authenticates
- `room:create` - Create new game room
- `room:join` - Join existing room
- `game:start` - Start game
- `game:move` - Process game move
- `game:updated` - Broadcast game state
- `game:over` - Game finished

**Client Features:**
- Automatic reconnection
- Room ID sharing
- Turn indicators
- Game state synchronization
- Move validation

## 📝 Environment Variables

Required environment variables in `.env`:

```env
DATABASE_URL="file:./dev.db"
LENCO_API_KEY="your-lenco-api-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 🚢 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# - DATABASE_URL (use Postgres/MySQL for production)
# - LENCO_API_KEY
```

### Docker
```bash
# Build Docker image
docker build -t family-games-platform .

# Run containers
docker-compose up
```

## 🧪 Game Rules

### Tic Tac Toe
- Get 3 in a row (horizontal, vertical, or diagonal)
- First player to win

### Connect 4
- Connect 4 discs horizontally, vertically, or diagonally
- Players alternate dropping discs

### Snakes & Ladders
- Roll dice and move forward
- Climb ladders to advance
- Slide down when landing on a snake
- First to reach square 100 wins

### Draughts/Checkers
- Move diagonally forward
- Capture opponent pieces by jumping over them
- Reach opposite end to crown piece as King
- Kings can move diagonally and forward/backward
- Win by capturing all opponent pieces

### Dominoes
- Match numbers on ends to place tiles
- Double tiles (same number) score double
- First to empty hand wins

### Sudoku
- Fill grid with numbers 1-9
- Each row, column, and 3x3 box must have unique numbers
- Complete all cells to win

### Ludo
- Roll 6 to move tokens out of home
- Move clockwise on the track
- Capture opponent tokens by landing on them
- All 4 tokens must enter home column to win

### Chess
- White moves first
- All standard chess piece movements
- Castling (king + rook)
- En passant (pawn capture)
- Pawn promotion to queen
- Checkmate opponent king to win

### Scrabble
- First word must cover center square
- Subsequent words must connect to existing words
- Use letter distribution: 9×A, 2×B, 2×C, etc.
- Score based on letter values and board bonuses

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

This project is open source and available under the MIT License.

## 👥 Support

For support, questions, or feedback:
- Create an issue on GitHub
- Email: support@your-platform.com

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- shadcn for the beautiful UI components
- Prisma for the excellent ORM
- Lenco for the payment gateway integration
- Socket.io for real-time communication
- Lucide for the icon library
- All open-source contributors

---

**Built with ❤️ using Next.js, TypeScript, and shadcn/ui**
