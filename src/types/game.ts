export type Language = 'id' | 'en';
export type ThemeMode = 'light' | 'dark';

export type OrderMode = 'highest' | 'lowest';

export type GamePhase =
  | 'LOBBY'
  | 'ORDER_ROLL'
  | 'PLAYING'
  | 'VICTORY';

export type TileKind =
  | 'start'
  | 'story'
  | 'gospel'
  | 'church'
  | 'valley'
  | 'activity'
  | 'trade'
  | 'witness';

export type CardSetId =
  | 'nubuatan'
  | 'janji_keturunan'
  | 'kelahiran'
  | 'tiga_majus'
  | 'lima_roti'
  | 'awal_pelayanan'
  | 'kemenangan'
  | 'perjamuan'
  | 'gospel';

export type RowNumber = 1 | 2 | 3 | 4;

export type PawnColorId = 'crimson' | 'sapphire' | 'emerald' | 'amber';

export interface PawnColor {
  id: PawnColorId;
  labelId: string;
  labelEn: string;
  hex: string;
  ring: string;
}

export interface BoardTile {
  id: string;
  index: number; // 0..35 (1-based display is index + 1)
  rowNumber: RowNumber; // Side / row on the board
  gridRow: number; // 0..9
  gridCol: number; // 0..9
  kind: TileKind;
  nameId: string;
  nameEn: string;
  setId?: CardSetId;
  cardId?: string;
  bandColor?: string;
  labelShortId?: string;
  labelShortEn?: string;
}

export interface EvangelismCard {
  id: string;
  number: number; // 1..24
  setId: CardSetId;
  rowNumber: RowNumber; // 1..4 (where its tile sits on the board)
  isGospel: boolean;
  nameId: string;
  nameEn: string;
  setLabelId: string;
  setLabelEn: string;
  verseRefId: string;
  verseRefEn: string;
  messageId: string;
  messageEn: string;
  imagePath: string;
  frontGradient: string;
  frontTextDark: boolean;
  bandColor: string;
}

export interface ChallengeItem {
  die: number; // 1..6
  id: string;
  en: string;
}

export interface Player {
  id: string;
  name: string;
  color: PawnColorId;
  isHost: boolean;
  isReady: boolean;
  isOnline: boolean;
  isBot?: boolean;
  position: number; // 0..35
  skipTurns: number; // > 0 when stopped in Valley
  consecutiveDoubles: number;
  ownedCardIds: string[];
  lastSeen?: number;
  orderRollTotal?: number | null;
  orderRollDice?: [number, number] | null;
  orderTieBreak?: number | null;
}

export interface OrderPhaseState {
  mode: OrderMode;
  contenderIds: string[]; // Players still needing to roll (initially all; narrowed on tie-break)
  currentRollerIndex: number; // Index inside contenderIds
  lockedOrder: string[]; // Final player IDs in play order
  round: number; // 1 = initial, 2+ = tie-breaker
  lastRoll?: {
    playerId: string;
    dice: [number, number];
    total: number;
  } | null;
  tieNote?: { id: string; en: string } | null;
}

export interface PendingCardOffer {
  playerId: string;
  cardId: string;
  tileIndex: number;
}

export interface PendingChallenge {
  playerId: string;
  kind: 'activity' | 'witness';
  rolledDie: number | null;
}

export interface PendingChurchMove {
  playerId: string;
  fromTileIndex: number;
  allowedTileIndices: number[];
}

export interface PendingTrade {
  id: string;
  fromPlayerId: string;
  toPlayerId: string | null;
  rowNumber: RowNumber;
  giveCardId: string | null;
  wantCardId: string | null;
  status: 'selecting' | 'awaiting_response';
}

export interface LogEntry {
  id: string;
  timestamp: number;
  textId: string;
  textEn: string;
  tone?: 'info' | 'card' | 'dice' | 'warning' | 'win';
}

export interface WinInfo {
  winnerId: string;
  winnerName: string;
  condition: 'three_sets' | 'line_completion' | 'four_gospels';
  detailId: string;
  detailEn: string;
}

export interface GameRoomState {
  roomCode: string;
  hostId: string;
  phase: GamePhase;
  orderMode: OrderMode;
  players: Player[];
  turnOrder: string[]; // Ordered player IDs
  activeTurnIndex: number;
  hasRolledThisTurn: boolean;
  canRollAgain: boolean; // True on doubles (before 3rd consecutive)
  lastDice: [number, number] | null;
  diceRollSeq: number; // Incremented every roll to trigger animation
  orderState: OrderPhaseState | null;
  cardOwners: Record<string, string>; // cardId -> playerId
  pendingCardOffer: PendingCardOffer | null;
  pendingChallenge: PendingChallenge | null;
  pendingChurchMove: PendingChurchMove | null;
  pendingTrade: PendingTrade | null;
  winInfo: WinInfo | null;
  logs: LogEntry[];
  updatedAt: number;
  transportMode?: 'websocket' | 'firebase' | 'broadcast';
}

export type GameAction =
  | { type: 'SET_ORDER_MODE'; mode: OrderMode }
  | { type: 'TOGGLE_READY'; playerId: string }
  | { type: 'START_ORDER_PHASE'; byPlayerId: string }
  | { type: 'ROLL_ORDER_DICE'; playerId: string }
  | { type: 'BEGIN_GAME_FROM_ORDER' }
  | { type: 'ROLL_MAIN_DICE'; playerId: string }
  | { type: 'CLAIM_CARD'; playerId: string; cardId: string }
  | { type: 'SKIP_CARD'; playerId: string }
  | { type: 'CHOOSE_CHURCH_TILE'; playerId: string; targetTileIndex: number }
  | { type: 'ROLL_CHALLENGE_DIE'; playerId: string }
  | { type: 'COMPLETE_CHALLENGE'; playerId: string }
  | { type: 'PROPOSE_TRADE'; playerId: string; toPlayerId: string; giveCardId: string; wantCardId: string }
  | { type: 'SKIP_TRADE'; playerId: string }
  | { type: 'RESPOND_TRADE'; playerId: string; accept: boolean }
  | { type: 'END_TURN'; playerId: string }
  | { type: 'HOST_RESET_GAME'; byPlayerId: string }
  | { type: 'UPDATE_PLAYER_COLOR'; playerId: string; color: PawnColorId }
  | { type: 'ADD_LOCAL_PLAYER'; name: string; color: PawnColorId }
  | { type: 'ADD_BOT'; color?: PawnColorId; name?: string }
  | { type: 'REMOVE_LOCAL_PLAYER'; targetPlayerId: string };
