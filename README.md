# Family Games Platform with Tournaments & Payments

A comprehensive family games platform featuring 9 classic board games with real-money tournaments, subscriptions, and Lenco payment integration.

## 🎮 Games Available

1. **Connect 4** - Classic strategy game with full game engine
2. **Ludo** - Race your tokens to the finish
3. **Snakes & Ladders** - Classic board game with twists
4. **Scrabble** - Word-building game
5. **Chess** - Ultimate strategy game
6. **Draughts/Checkers** - Capture and crown pieces
7. **Sudoku** - Logic puzzle game
8. **Tic Tac Toe** - Quick matches with full game engine
9. **Dominoes** - Match numbers tile game

## 🏆 Features

### Tournament System
- Multiple tournament types: Knockout, Round Robin, Swiss
- Entry fees and prize pools
- Skill-based matching (beginner, intermediate, advanced)
- Premium-only exclusive tournaments
- Automatic participant management
- Prize distribution system

### Subscription Plans
- **Basic (Free)**: Access to all games, practice mode, free tournaments
- **Premium (K50/month)**: 5 free tournament entries, 10% discount, exclusive tournaments
- **Pro (K150/month)**: Unlimited entries, 20% discount, VIP access, priority matchmaking

### Payment Integration (Lenco)
- Mobile money collections (Airtel, MTN for Zambia; Airtel, TNM for Malawi)
- Secure payment processing via Lenco API
- Real-time payment status tracking
- Webhook support for payment notifications
- Automatic wallet balance updates

### User Features
- User authentication (register, login, logout)
- Profile management with skill level (ELO-style rating)
- Wallet system for managing funds
- Tournament participation tracking
- Game history and statistics
- Notifications system

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/              # Authentication endpoints
│   │   │   ├── register/      # User registration
│   │   │   ├── login/         # User login
│   │   │   ├── logout/        # User logout
│   │   │   └── me/            # Get current user
│   │   ├── payments/           # Payment processing
│   │   │   ├── initiate/      # Initiate Lenco payment
│   │   │   ├── [reference]/   # Payment status check
│   │   │   └── webhook/       # Lenco webhook handler
│   │   ├── subscriptions/      # Subscription management
│   │   ├── tournaments/       # Tournament system
│   │   └── subscription-plans/ # Available plans
│   └── page.tsx              # Landing page
├── lib/
│   ├── db.ts                 # Prisma client
│   ├── lenco.ts              # Lenco payment integration
│   └── games/                # Game engines
│       ├── tic-tac-toe.ts    # Tic Tac Toe engine
│       └── connect-4.ts      # Connect 4 engine
└── components/
    └── ui/                   # shadcn/ui components

prisma/
├── schema.prisma             # Database schema
└── seed.ts                  # Database seed script
```

## 🗄️ Database Schema

### Core Models
- **User** - User accounts with authentication, wallet, skill level
- **Game** - Available games with metadata
- **Tournament** - Tournaments with entry fees and prizes
- **TournamentParticipant** - Tournament participants and results
- **SubscriptionPlan** - Subscription tier definitions
- **Subscription** - User subscriptions
- **Payment** - Payment transactions
- **GameMatch** - Individual game matches
- **LeaderboardEntry** - Leaderboard rankings
- **Notification** - User notifications

## 💳 Payment Flow (Lenco)

### 1. Initiate Payment
```
POST /api/payments/initiate
{
  "type": "subscription|tournament_entry|wallet_topup",
  "amount": 50,
  "phone": "260XXXXXXXXX",
  "operator": "airtel|mtn",
  "country": "zm|mw"
}
```

### 2. Complete Payment
User authorizes payment on their phone via mobile money

### 3. Payment Confirmation
- Webhook updates payment status
- User wallet/subscription automatically updated
- Tournament entry confirmed
- Notifications sent

## 🎯 Tournament Flow

### 1. View Tournaments
```
GET /api/tournaments?gameId=xxx&status=upcoming
```

### 2. Join Tournament
```
POST /api/tournaments/[id]/join
```

### 3. Pay Entry Fee (if required)
```
POST /api/payments/initiate
{
  "type": "tournament_entry",
  "amount": 5,
  "tournamentId": "xxx"
}
```

### 4. Participate
- Play matches
- Track progress
- Win prizes!

## 🎲 Game Engines

### Tic Tac Toe
- Full game state management
- Move validation
- Win/draw detection
- Undo functionality
- AI opponent (minimax algorithm)

### Connect 4
- Full game state management
- Column-based moves
- Win detection (horizontal, vertical, diagonal)
- AI opponent (minimax with alpha-beta pruning)

## 🔧 Setup & Configuration

### Environment Variables
```env
DATABASE_URL="file:./dev.db"
LENCO_API_KEY="your-lenco-api-key"
NODE_ENV="development"
```

### Database Setup
```bash
# Push schema to database
bun run db:push

# Seed initial data
bun prisma/seed.ts
```

### Run Development Server
```bash
bun run dev
```

## 🚀 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Payments
- `POST /api/payments/initiate` - Initiate payment
- `GET /api/payments/[reference]/status` - Check payment status
- `POST /api/payments/webhook` - Lenco webhook

### Subscriptions
- `GET /api/subscription-plans` - Get available plans
- `GET /api/subscriptions` - Get user subscriptions
- `POST /api/subscriptions` - Create subscription

### Tournaments
- `GET /api/tournaments` - List tournaments
- `GET /api/tournaments/[id]` - Get tournament details
- `POST /api/tournaments/[id]/join` - Join tournament

## 📊 Business Model

Based on research of platforms like Chess.com, MPL, and Skillz:

### Revenue Streams
1. **Tournament Entry Fees** - 10% platform commission
2. **Subscriptions** - Monthly recurring revenue
3. **Premium Tournaments** - Higher entry fees

### Pricing Strategy
- Entry fees: K5-K100 range
- Subscription: K0-K150/month
- Prizes: 70-90% of entry fees distributed

### Key Features
- Skill-based gaming (not gambling)
- Fair play enforcement
- Secure payments
- Instant withdrawals (future feature)

## 🔐 Security

- Password hashing with bcryptjs
- Secure session management via HTTP-only cookies
- Lenco API for secure payment processing
- Input validation on all endpoints
- SQL injection prevention via Prisma ORM

## 🌐 Lenco Payment Integration

### Supported Operators
- **Zambia**: Airtel, MTN
- **Malawi**: Airtel, TNM

### Payment Methods
- Mobile money collections
- Automatic operator detection from phone number
- Real-time status tracking
- Webhook notifications

## 📱 Frontend Features

### Landing Page
- Game showcase with descriptions
- Feature highlights
- Tournament examples
- Subscription pricing
- How it works section

### Responsive Design
- Mobile-first approach
- Tailwind CSS styling
- shadcn/ui components
- Light/dark mode support

## 🔄 Next Steps for Production

### Game Engines
- Complete implementations for all 9 games
- Add multiplayer WebSocket integration
- Implement game matchmaking

### Frontend
- User dashboard
- Game lobby UI
- Tournament bracket visualization
- Live game interface
- Leaderboards

### Backend
- WebSocket mini-service for real-time gaming
- Tournament bracket generation
- Automatic prize distribution
- Leaderboard calculations
- Push notifications

### Payment
- Lenco card payments
- Withdrawal functionality
- Transaction history
- Refund handling

## 📝 Notes

- Game engines for Tic Tac Toe and Connect 4 are fully implemented with AI
- Database is seeded with sample games, subscription plans, and tournaments
- Lenco integration uses mobile money collections API
- All API routes are ready for frontend integration
- Secure cookie-based authentication implemented

## 🤝 Contributing

This is a comprehensive foundation for a family games platform. Key components are in place:
- Complete database schema
- Authentication system
- Payment integration
- Tournament system
- Game engines (partial)
- Beautiful landing page

The platform is ready for:
- Frontend development
- Additional game implementations
- WebSocket integration for multiplayer
- Production deployment
