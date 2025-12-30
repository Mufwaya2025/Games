import { Server } from 'socket.io'

const PORT = 3003

const io = new Server(PORT, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

console.log(`🎮 Game Socket Service running on port ${PORT}`)

// Store active games and players
const games = new Map<string, GameRoom>()
const players = new Map<string, Player>()

interface GameRoom {
  id: string
  gameType: string
  players: Map<string, PlayerInfo>
  gameState: any
  status: 'waiting' | 'playing' | 'completed'
  createdAt: Date
}

interface PlayerInfo {
  id: string
  userId: string
  name: string
  isReady: boolean
}

interface Player {
  socketId: string
  userId: string
  name: string
  currentRoomId: string | null
}

// Handle connections
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`)

  // Player joins/authenticates
  socket.on('player:join', ({ userId, name }: { userId: string; name: string }) => {
    players.set(socket.id, {
      socketId: socket.id,
      userId,
      name,
      currentRoomId: null
    })

    socket.emit('player:connected', { socketId: socket.id })
    console.log(`Player authenticated: ${name} (${userId})`)
  })

  // Create a new game room
  socket.on('room:create', ({ gameType, roomName, maxPlayers }: any) => {
    const player = players.get(socket.id)
    if (!player) {
      socket.emit('error', { message: 'Not authenticated' })
      return
    }

    const roomId = `game-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`

    const room: GameRoom = {
      id: roomId,
      gameType,
      players: new Map(),
      gameState: initializeGameState(gameType),
      status: 'waiting',
      createdAt: new Date()
    }

    // Add creator as first player
    room.players.set(socket.id, {
      id: socket.id,
      userId: player.userId,
      name: player.name,
      isReady: true
    })

    player.currentRoomId = roomId
    games.set(roomId, room)

    socket.join(roomId)

    socket.emit('room:created', {
      roomId,
      gameType,
      roomName,
      players: Array.from(room.players.values()),
      status: room.status
    })

    console.log(`Room created: ${roomId} (${gameType}) by ${player.name}`)
  })

  // Join an existing room
  socket.on('room:join', ({ roomId }: { roomId: string }) => {
    const player = players.get(socket.id)
    if (!player) {
      socket.emit('error', { message: 'Not authenticated' })
      return
    }

    const room = games.get(roomId)
    if (!room) {
      socket.emit('error', { message: 'Room not found' })
      return
    }

    if (room.status !== 'waiting') {
      socket.emit('error', { message: 'Room is not accepting new players' })
      return
    }

    // Check if room is full
    const maxPlayers = getMaxPlayers(room.gameType)
    if (room.players.size >= maxPlayers) {
      socket.emit('error', { message: 'Room is full' })
      return
    }

    // Add player to room
    room.players.set(socket.id, {
      id: socket.id,
      userId: player.userId,
      name: player.name,
      isReady: true
    })

    player.currentRoomId = roomId
    socket.join(roomId)

    // Notify all players in room
    io.to(roomId).emit('room:updated', {
      roomId,
      players: Array.from(room.players.values()),
      status: room.status
    })

    // Notify new player
    socket.emit('room:joined', {
      roomId,
      gameType: room.gameType,
      players: Array.from(room.players.values()),
      gameState: room.gameState,
      status: room.status
    })

    console.log(`Player ${player.name} joined room ${roomId}`)
  })

  // Start game
  socket.on('game:start', () => {
    const player = players.get(socket.id)
    if (!player || !player.currentRoomId) return

    const room = games.get(player.currentRoomId)
    if (!room) return

    // Check if minimum players are present
    const minPlayers = getMinPlayers(room.gameType)
    if (room.players.size < minPlayers) {
      socket.emit('error', { message: `Need at least ${minPlayers} players to start` })
      return
    }

    // Start the game
    room.status = 'playing'
    room.gameState = updateGameForStart(room.gameType, room.gameState, room.players)

    io.to(player.currentRoomId).emit('game:started', {
      gameState: room.gameState,
      players: Array.from(room.players.values())
    })

    console.log(`Game started in room ${player.currentRoomId}`)
  })

  // Game move/action
  socket.on('game:move', (moveData: any) => {
    const player = players.get(socket.id)
    if (!player || !player.currentRoomId) return

    const room = games.get(player.currentRoomId)
    if (!room || room.status !== 'playing') return

    // Process the move
    const result = processMove(room.gameType, room.gameState, socket.id, moveData)

    if (result.error) {
      socket.emit('error', { message: result.error })
      return
    }

    room.gameState = result.gameState

    // Broadcast updated game state to all players
    io.to(player.currentRoomId).emit('game:updated', {
      gameState: room.gameState,
      lastMove: { playerId: socket.id, move: moveData }
    })

    // Check for game over
    if (result.winner) {
      room.status = 'completed'

      io.to(player.currentRoomId).emit('game:over', {
        winner: result.winner,
        gameState: room.gameState
      })

      console.log(`Game over in room ${player.currentRoomId}. Winner: ${result.winner}`)
    }
  })

  // Player ready/unready
  socket.on('player:ready', ({ isReady }: { isReady: boolean }) => {
    const player = players.get(socket.id)
    if (!player || !player.currentRoomId) return

    const room = games.get(player.currentRoomId)
    if (!room) return

    const playerInfo = room.players.get(socket.id)
    if (playerInfo) {
      playerInfo.isReady = isReady

      io.to(player.currentRoomId).emit('player:ready', {
        playerId: socket.id,
        isReady
      })
    }
  })

  // Leave room
  socket.on('room:leave', () => {
    const player = players.get(socket.id)
    if (!player) return

    if (player.currentRoomId) {
      leaveRoom(socket.id, player.currentRoomId)
    }
  })

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`)

    const player = players.get(socket.id)
    if (player && player.currentRoomId) {
      leaveRoom(socket.id, player.currentRoomId)
    }

    players.delete(socket.id)
  })
})

function leaveRoom(socketId: string, roomId: string) {
  const room = games.get(roomId)
  if (!room) return

  const player = players.get(socketId)
  if (player) {
    player.currentRoomId = null
  }

  room.players.delete(socketId)
  socketId = socketId as any
  io.to(roomId).emit('player:left', { playerId: socketId })

  // Remove room if empty
  if (room.players.size === 0) {
    games.delete(roomId)
    console.log(`Room removed: ${roomId}`)
  } else {
    io.to(roomId).emit('room:updated', {
      roomId,
      players: Array.from(room.players.values()),
      status: room.status
    })
  }
}

// Helper functions for game state management
function initializeGameState(gameType: string): any {
  switch (gameType) {
    case 'tic-tac-toe':
      return {
        board: Array(9).fill(null),
        currentPlayer: 'X',
        moves: []
      }
    case 'connect-4':
      return {
        board: Array(6).fill(null).map(() => Array(7).fill(null)),
        currentPlayer: 'red',
        moves: []
      }
    case 'snakes-and-ladders':
      return {
        players: {},
        currentPlayer: 0,
        positions: [1, 1],
        snakes: { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 },
        ladders: { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 }
      }
    default:
      return {}
  }
}

function updateGameForStart(gameType: string, gameState: any, players: Map<string, PlayerInfo>): any {
  switch (gameType) {
    case 'snakes-and-ladders':
      return {
        ...gameState,
        positions: Array.from({ length: players.size }, () => 1),
        currentPlayer: 0
      }
    default:
      return gameState
  }
}

function processMove(gameType: string, gameState: any, playerId: string, moveData: any): any {
  switch (gameType) {
    case 'tic-tac-toe':
      return processTicTacToeMove(gameState, playerId, moveData)
    case 'connect-4':
      return processConnect4Move(gameState, playerId, moveData)
    case 'snakes-and-ladders':
      return processSnakesLaddersMove(gameState, playerId, moveData)
    default:
      return { gameState, error: 'Game type not implemented' }
  }
}

function processTicTacToeMove(gameState: any, playerId: string, moveData: any): any {
  const { board, currentPlayer } = gameState
  const { index } = moveData

  if (board[index] !== null) {
    return { gameState, error: 'Cell already occupied' }
  }

  board[index] = currentPlayer

  // Check for winner
  const winningLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ]

  let winner = null
  for (const line of winningLines) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      winner = board[a]
      break
    }
  }

  // Check for draw
  const isDraw = !winner && board.every((cell: any) => cell !== null)

  return {
    gameState: {
      ...gameState,
      board,
      currentPlayer: currentPlayer === 'X' ? 'O' : 'X'
    },
    winner: winner || (isDraw ? 'draw' : null)
  }
}

function processConnect4Move(gameState: any, playerId: string, moveData: any): any {
  const { board, currentPlayer } = gameState
  const { column } = moveData

  // Find the lowest empty row in the column
  let row = -1
  for (let r = board.length - 1; r >= 0; r--) {
    if (board[r][column] === null) {
      row = r
      break
    }
  }

  if (row === -1) {
    return { gameState, error: 'Column is full' }
  }

  board[row][column] = currentPlayer

  // Check for winner
  const winner = checkConnect4Winner(board, currentPlayer)

  return {
    gameState: {
      ...gameState,
      board,
      currentPlayer: currentPlayer === 'red' ? 'yellow' : 'red'
    },
    winner
  }
}

function checkConnect4Winner(board: any[][], player: string): string | null {
  const rows = board.length
  const cols = board[0].length

  // Check horizontal
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols - 3; c++) {
      if (board[r][c] === player &&
          board[r][c+1] === player &&
          board[r][c+2] === player &&
          board[r][c+3] === player) {
        return player
      }
    }
  }

  // Check vertical
  for (let r = 0; r < rows - 3; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c] === player &&
          board[r+1][c] === player &&
          board[r+2][c] === player &&
          board[r+3][c] === player) {
        return player
      }
    }
  }

  // Check diagonal (positive slope)
  for (let r = 3; r < rows; r++) {
    for (let c = 0; c < cols - 3; c++) {
      if (board[r][c] === player &&
          board[r-1][c+1] === player &&
          board[r-2][c+2] === player &&
          board[r-3][c+3] === player) {
        return player
      }
    }
  }

  // Check diagonal (negative slope)
  for (let r = 0; r < rows - 3; r++) {
    for (let c = 0; c < cols - 3; c++) {
      if (board[r][c] === player &&
          board[r+1][c+1] === player &&
          board[r+2][c+2] === player &&
          board[r+3][c+3] === player) {
        return player
      }
    }
  }

  return null
}

function processSnakesLaddersMove(gameState: any, playerId: string, moveData: any): any {
  const { dice } = moveData
  const { positions, snakes, ladders, currentPlayer } = gameState

  // Roll dice
  const roll = dice || Math.floor(Math.random() * 6) + 1
  let newPosition = positions[currentPlayer] + roll

  // Check for snake
  if (snakes[newPosition]) {
    newPosition = snakes[newPosition]
  }

  // Check for ladder
  if (ladders[newPosition]) {
    newPosition = ladders[newPosition]
  }

  positions[currentPlayer] = newPosition

  // Check for winner (reached 100)
  const winner = newPosition >= 100 ? currentPlayer : null

  return {
    gameState: {
      ...gameState,
      positions,
      currentPlayer: (currentPlayer + 1) % positions.length
    },
    winner
  }
}

function getMaxPlayers(gameType: string): number {
  const maxPlayers: Record<string, number> = {
    'tic-tac-toe': 2,
    'connect-4': 2,
    'snakes-and-ladders': 4,
    'chess': 2,
    'draughts-checkers': 2,
    'dominoes': 4,
    'ludo': 4,
    'scrabble': 4
  }
  return maxPlayers[gameType] || 2
}

function getMinPlayers(gameType: string): number {
  const minPlayers: Record<string, number> = {
    'tic-tac-toe': 2,
    'connect-4': 2,
    'snakes-and-ladders': 2,
    'chess': 2,
    'draughts-checkers': 2,
    'dominoes': 2,
    'ludo': 2,
    'scrabble': 2
  }
  return minPlayers[gameType] || 2
}
