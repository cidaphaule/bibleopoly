import {
  BOARD_TILES,
  CARD_BY_ID,
  GOSPEL_CARD_IDS,
  ROW_CARD_IDS,
  STORY_SETS,
} from '../data/gameData.ts';
import type {
  GameAction,
  GameRoomState,
  LogEntry,
  OrderMode,
  Player,
  RowNumber,
  WinInfo,
} from '../types/game.ts';

export const VALLEY_TILE_INDEX = 18; // Tile 19: LEMBAH (row=0, col=9)

export function generateRoomCode(): string {
  const words = ['IMAN', 'KASIH', 'DAMAI', 'TERANG', 'HARAP', 'YESUS', 'INJIL'];
  const prefix = words[Math.floor(Math.random() * words.length)].slice(0, 4);
  const digits = String(Math.floor(10 + Math.random() * 90));
  return `${prefix}${digits}`.slice(0, 6);
}

export function createLog(
  textId: string,
  textEn: string,
  tone: LogEntry['tone'] = 'info'
): LogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    textId,
    textEn,
    tone,
  };
}

export function rollDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function rollTwoDice(): [number, number] {
  return [rollDie(), rollDie()];
}

export function getPerpendicularChurchTargets(churchTileIndex: number): number[] {
  const origin = BOARD_TILES[churchTileIndex];
  if (!origin) return [];
  return BOARD_TILES.filter(
    (tile) =>
      tile.index !== churchTileIndex &&
      (tile.gridRow === origin.gridRow || tile.gridCol === origin.gridCol)
  ).map((tile) => tile.index);
}

export function getPlayerWinProgress(player: Player): {
  completedSets: number;
  completedSetIds: string[];
  bestRowCount: number;
  bestRowNumber: RowNumber;
  rowCounts: Record<RowNumber, number>;
  gospelsCount: number;
} {
  const owned = new Set(player.ownedCardIds);

  const completedSetIds = STORY_SETS.filter((set) =>
    set.cardIds.every((id) => owned.has(id))
  ).map((s) => s.id);

  const rowCounts: Record<RowNumber, number> = {
    1: ROW_CARD_IDS[1].filter((id) => owned.has(id)).length,
    2: ROW_CARD_IDS[2].filter((id) => owned.has(id)).length,
    3: ROW_CARD_IDS[3].filter((id) => owned.has(id)).length,
    4: ROW_CARD_IDS[4].filter((id) => owned.has(id)).length,
  };

  let bestRowNumber: RowNumber = 1;
  let bestRowCount = rowCounts[1];
  ([2, 3, 4] as RowNumber[]).forEach((r) => {
    if (rowCounts[r] > bestRowCount) {
      bestRowCount = rowCounts[r];
      bestRowNumber = r;
    }
  });

  const gospelsCount = GOSPEL_CARD_IDS.filter((id) => owned.has(id)).length;

  return {
    completedSets: completedSetIds.length,
    completedSetIds,
    bestRowCount,
    bestRowNumber,
    rowCounts,
    gospelsCount,
  };
}

export function checkVictory(state: GameRoomState): WinInfo | null {
  for (const player of state.players) {
    const progress = getPlayerWinProgress(player);
    if (progress.gospelsCount === 4) {
      return {
        winnerId: player.id,
        winnerName: player.name,
        condition: 'four_gospels',
        detailId: 'Berhasil mengumpulkan keempat Injil: Matius, Markus, Lukas, dan Yohanes!',
        detailEn: 'Collected all four Gospels: Matthew, Mark, Luke, and John!',
      };
    }
    if (progress.bestRowCount === 6) {
      return {
        winnerId: player.id,
        winnerName: player.name,
        condition: 'line_completion',
        detailId: `Berhasil melengkapi seluruh 6 kartu di Baris ${progress.bestRowNumber}!`,
        detailEn: `Completed all 6 cards along Row ${progress.bestRowNumber}!`,
      };
    }
    if (progress.completedSets >= 3) {
      return {
        winnerId: player.id,
        winnerName: player.name,
        condition: 'three_sets',
        detailId: `Berhasil mengumpulkan ${progress.completedSets} set kartu lengkap!`,
        detailEn: `Collected ${progress.completedSets} complete card sets!`,
      };
    }
  }
  return null;
}

export function getTradeOptionsForPlayer(
  state: GameRoomState,
  fromPlayerId: string,
  rowNumber: RowNumber
) {
  const allowedRowCards = new Set(ROW_CARD_IDS[rowNumber]);
  const targets = state.players
    .filter((p) => p.id !== fromPlayerId)
    .map((p) => ({
      player: p,
      eligibleCards: p.ownedCardIds.filter((cid) => allowedRowCards.has(cid)),
    }))
    .filter((entry) => entry.eligibleCards.length > 0);
  return targets;
}

function appendLog(state: GameRoomState, log: LogEntry): LogEntry[] {
  return [log, ...state.logs].slice(0, 60);
}

function advanceToNextTurn(state: GameRoomState): GameRoomState {
  if (state.turnOrder.length === 0) return state;
  let nextIdx = (state.activeTurnIndex + 1) % state.turnOrder.length;
  let logs = state.logs;
  const players = state.players.map((p) => ({ ...p }));

  // Auto-skip players currently resting in the Valley (at most one full cycle guard)
  let safety = 0;
  while (safety < state.turnOrder.length) {
    const pid = state.turnOrder[nextIdx];
    const pIdx = players.findIndex((p) => p.id === pid);
    if (pIdx >= 0 && players[pIdx].skipTurns > 0) {
      players[pIdx].skipTurns -= 1;
      players[pIdx].consecutiveDoubles = 0;
      logs = [
        createLog(
          `${players[pIdx].name} beristirahat di Lembah dan melewatkan 1 giliran.`,
          `${players[pIdx].name} rests in the Valley and skips 1 turn.`,
          'warning'
        ),
        ...logs,
      ].slice(0, 60);
      nextIdx = (nextIdx + 1) % state.turnOrder.length;
      safety += 1;
      continue;
    }
    break;
  }

  return {
    ...state,
    players,
    logs,
    activeTurnIndex: nextIdx,
    hasRolledThisTurn: false,
    canRollAgain: false,
    pendingCardOffer: null,
    pendingChallenge: null,
    pendingChurchMove: null,
    pendingTrade: null,
  };
}

function applyLandingEffect(
  state: GameRoomState,
  playerId: string,
  tileIndex: number
): GameRoomState {
  const tile = BOARD_TILES[tileIndex];
  const player = state.players.find((p) => p.id === playerId);
  if (!tile || !player) return state;

  let nextState: GameRoomState = {
    ...state,
    pendingCardOffer: null,
    pendingChallenge: null,
    pendingChurchMove: null,
    pendingTrade: null,
  };

  if (tile.kind === 'story' || tile.kind === 'gospel') {
    const cardId = tile.cardId;
    if (cardId && !nextState.cardOwners[cardId]) {
      const card = CARD_BY_ID[cardId];
      nextState.pendingCardOffer = {
        playerId,
        cardId,
        tileIndex,
      };
      nextState.logs = appendLog(
        nextState,
        createLog(
          `${player.name} berhenti di ${tile.nameId} — kartu ${card.nameId} tersedia!`,
          `${player.name} landed on ${tile.nameEn} — ${card.nameEn} card is available!`,
          'card'
        )
      );
    } else if (cardId) {
      const owner = nextState.players.find((p) => p.id === nextState.cardOwners[cardId]);
      nextState.logs = appendLog(
        nextState,
        createLog(
          `${player.name} berhenti di ${tile.nameId} (sudah dimiliki ${owner?.name ?? 'pemain lain'}).`,
          `${player.name} landed on ${tile.nameEn} (already owned by ${owner?.name ?? 'another player'}).`,
          'info'
        )
      );
    }
  } else if (tile.kind === 'valley') {
    nextState.players = nextState.players.map((p) =>
      p.id === playerId ? { ...p, skipTurns: 1, consecutiveDoubles: 0 } : p
    );
    nextState.canRollAgain = false;
    nextState.logs = appendLog(
      nextState,
      createLog(
        `${player.name} masuk ke Lembah dan akan melewatkan 1 giliran berikutnya.`,
        `${player.name} stopped at the Valley and will skip 1 turn.`,
        'warning'
      )
    );
  } else if (tile.kind === 'church') {
    const allowed = getPerpendicularChurchTargets(tileIndex);
    nextState.pendingChurchMove = {
      playerId,
      fromTileIndex: tileIndex,
      allowedTileIndices: allowed,
    };
    nextState.logs = appendLog(
      nextState,
      createLog(
        `${player.name} tiba di Gereja! Bebas pindah ke kotak yang tegak lurus.`,
        `${player.name} arrived at Church! Free to move to a perpendicular space.`,
        'info'
      )
    );
  } else if (tile.kind === 'activity' || tile.kind === 'witness') {
    nextState.pendingChallenge = {
      playerId,
      kind: tile.kind,
      rolledDie: null,
    };
    nextState.logs = appendLog(
      nextState,
      createLog(
        `${player.name} berhenti di ${tile.nameId} — saatnya kocok 1 dadu tantangan!`,
        `${player.name} landed on ${tile.nameEn} — roll 1 die for the challenge!`,
        'info'
      )
    );
  } else if (tile.kind === 'trade') {
    const tradeTargets = getTradeOptionsForPlayer(nextState, playerId, tile.rowNumber);
    if (player.ownedCardIds.length === 0 || tradeTargets.length === 0) {
      nextState.logs = appendLog(
        nextState,
        createLog(
          `${player.name} berhenti di Bertukar (Baris ${tile.rowNumber}), namun belum ada kartu yang bisa ditukar — lanjut otomatis.`,
          `${player.name} landed on Trade (Row ${tile.rowNumber}), but no eligible cards can be traded — skipped automatically.`,
          'info'
        )
      );
    } else {
      nextState.pendingTrade = {
        id: `trade-${Date.now()}`,
        fromPlayerId: playerId,
        toPlayerId: null,
        rowNumber: tile.rowNumber,
        giveCardId: null,
        wantCardId: null,
        status: 'selecting',
      };
      nextState.logs = appendLog(
        nextState,
        createLog(
          `${player.name} berhenti di Bertukar (Baris ${tile.rowNumber}).`,
          `${player.name} landed on Trade (Row ${tile.rowNumber}).`,
          'card'
        )
      );
    }
  } else if (tile.kind === 'start') {
    nextState.logs = appendLog(
      nextState,
      createLog(
        `${player.name} berhenti tepat di START!`,
        `${player.name} landed right on START!`,
        'info'
      )
    );
  }

  return nextState;
}

export function sortOrderWithTieDetection(
  state: GameRoomState,
  rolls: Record<string, number>,
  contenderIds: string[],
  mode: OrderMode
): { resolved: boolean; lockedOrder: string[]; tiedIds: string[] } {
  const sorted = [...contenderIds].sort((a, b) =>
    mode === 'highest' ? (rolls[b] ?? 0) - (rolls[a] ?? 0) : (rolls[a] ?? 0) - (rolls[b] ?? 0)
  );

  // Check if any adjacent pair shares the exact same roll value
  const valueCounts: Record<number, string[]> = {};
  for (const id of sorted) {
    const val = rolls[id] ?? 0;
    if (!valueCounts[val]) valueCounts[val] = [];
    valueCounts[val].push(id);
  }

  const tiedIds = Object.values(valueCounts)
    .filter((group) => group.length > 1)
    .flat();

  if (tiedIds.length > 0) {
    return { resolved: false, lockedOrder: sorted, tiedIds };
  }
  return { resolved: true, lockedOrder: sorted, tiedIds: [] };
}

export function applyGameAction(state: GameRoomState, action: GameAction): GameRoomState {
  const now = Date.now();
  let next: GameRoomState = { ...state, updatedAt: now };

  switch (action.type) {
    case 'SET_ORDER_MODE': {
      if (state.phase !== 'LOBBY') return state;
      return { ...next, orderMode: action.mode };
    }

    case 'TOGGLE_READY': {
      if (state.phase !== 'LOBBY') return state;
      return {
        ...next,
        players: state.players.map((p) =>
          p.id === action.playerId ? { ...p, isReady: !p.isReady } : p
        ),
      };
    }

    case 'UPDATE_PLAYER_COLOR': {
      if (state.phase !== 'LOBBY') return state;
      const taken = state.players.some(
        (p) => p.id !== action.playerId && p.color === action.color
      );
      if (taken) return state;
      return {
        ...next,
        players: state.players.map((p) =>
          p.id === action.playerId ? { ...p, color: action.color } : p
        ),
      };
    }

    case 'ADD_LOCAL_PLAYER': {
      if (state.phase !== 'LOBBY' || state.players.length >= 4) return state;
      const newPlayer: Player = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: action.name.trim(),
        color: action.color,
        isHost: false,
        isReady: true,
        isOnline: true,
        position: 0,
        skipTurns: 0,
        consecutiveDoubles: 0,
        ownedCardIds: [],
      };
      return {
        ...next,
        players: [...state.players, newPlayer],
      };
    }

    case 'ADD_BOT': {
      if (state.phase !== 'LOBBY' || state.players.length >= 4) return state;
      const botNames = ['Bot Daniel', 'Bot Hana', 'Bot Gabriel', 'Bot Debora'];
      const usedNames = new Set(state.players.map((p) => p.name));
      const botName =
        action.name?.trim() ||
        botNames.find((n) => !usedNames.has(n)) ||
        `Bot ${state.players.length + 1}`;
      const allColors: Player['color'][] = ['crimson', 'sapphire', 'emerald', 'amber'];
      const usedColors = new Set(state.players.map((p) => p.color));
      const botColor =
        action.color && !usedColors.has(action.color)
          ? action.color
          : allColors.find((c) => !usedColors.has(c)) || 'sapphire';
      const newBot: Player = {
        id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: botName,
        color: botColor,
        isHost: false,
        isReady: true,
        isOnline: true,
        isBot: true,
        position: 0,
        skipTurns: 0,
        consecutiveDoubles: 0,
        ownedCardIds: [],
      };
      return {
        ...next,
        players: [...state.players, newBot],
        logs: appendLog(
          next,
          createLog(
            `${botName} bergabung ke ruangan.`,
            `${botName} joined the room.`,
            'info'
          )
        ),
      };
    }

    case 'REMOVE_LOCAL_PLAYER': {
      if (state.phase !== 'LOBBY') return state;
      if (action.targetPlayerId === state.hostId) return state;
      return {
        ...next,
        players: state.players.filter((p) => p.id !== action.targetPlayerId),
      };
    }

    case 'START_ORDER_PHASE': {
      if (state.phase !== 'LOBBY' || action.byPlayerId !== state.hostId) return state;
      const ids = state.players.map((p) => p.id);
      return {
        ...next,
        phase: 'ORDER_ROLL',
        players: state.players.map((p) => ({
          ...p,
          orderRollDice: null,
          orderRollTotal: null,
          orderTieBreak: null,
        })),
        orderState: {
          mode: state.orderMode,
          contenderIds: ids,
          currentRollerIndex: 0,
          lockedOrder: [],
          round: 1,
          lastRoll: null,
          tieNote: null,
        },
        logs: appendLog(
          next,
          createLog(
            `Fase penentuan giliran dimulai (${state.orderMode === 'highest' ? 'Dadu Terbesar' : 'Dadu Terkecil'}).`,
            `Turn order roll started (${state.orderMode === 'highest' ? 'Highest Roll' : 'Lowest Roll'}).`,
            'info'
          )
        ),
      };
    }

    case 'ROLL_ORDER_DICE': {
      if (state.phase !== 'ORDER_ROLL' || !state.orderState) return state;
      const os = state.orderState;
      if (os.lockedOrder.length > 0) return state;
      const currentRollerId = os.contenderIds[os.currentRollerIndex];
      if (action.playerId !== currentRollerId) return state;

      const dice = rollTwoDice();
      const total = dice[0] + dice[1];
      const roller = state.players.find((p) => p.id === action.playerId);

      const updatedPlayers = state.players.map((p) => {
        if (p.id !== action.playerId) return p;
        if (os.round === 1) {
          return { ...p, orderRollDice: dice, orderRollTotal: total };
        }
        return { ...p, orderRollDice: dice, orderTieBreak: total };
      });

      let logs = appendLog(
        next,
        createLog(
          `${roller?.name ?? 'Pemain'} melempar dadu penentu: ${dice[0]} + ${dice[1]} = ${total}.`,
          `${roller?.name ?? 'Player'} rolled for turn order: ${dice[0]} + ${dice[1]} = ${total}.`,
          'dice'
        )
      );

      // More contenders left in this round?
      if (os.currentRollerIndex + 1 < os.contenderIds.length) {
        return {
          ...next,
          players: updatedPlayers,
          diceRollSeq: next.diceRollSeq + 1,
          lastDice: dice,
          orderState: {
            ...os,
            currentRollerIndex: os.currentRollerIndex + 1,
            lastRoll: { playerId: action.playerId, dice, total },
          },
          logs,
        };
      }

      // End of round — evaluate ordering & check for ties
      const compareScores = (p: Player): number => {
        const primary = p.orderRollTotal ?? 0;
        const secondary = p.orderTieBreak ?? 0;
        return primary * 100 + secondary;
      };

      const scoreGroups: Record<number, Player[]> = {};
      for (const p of updatedPlayers) {
        const key = compareScores(p);
        if (!scoreGroups[key]) scoreGroups[key] = [];
        scoreGroups[key].push(p);
      }

      const tiedGroup = Object.values(scoreGroups).find((g) => g.length > 1);
      if (tiedGroup) {
        const tiedIds = tiedGroup.map((p) => p.id);
        const tiedNames = tiedGroup.map((p) => p.name).join(', ');
        // Reset tie-break for tied players if moving into next round
        const resetPlayers = updatedPlayers.map((p) =>
          tiedIds.includes(p.id) ? { ...p, orderTieBreak: null } : p
        );
        logs = appendLog(
          { ...next, logs },
          createLog(
            `Skor seri untuk ${tiedNames}! Tie-breaker otomatis dimulai.`,
            `Tie detected for ${tiedNames}! Automatic tie-breaker started.`,
            'warning'
          )
        );
        return {
          ...next,
          players: resetPlayers,
          diceRollSeq: next.diceRollSeq + 1,
          lastDice: dice,
          orderState: {
            ...os,
            contenderIds: tiedIds,
            currentRollerIndex: 0,
            round: os.round + 1,
            lastRoll: { playerId: action.playerId, dice, total },
            tieNote: {
              id: `Seri: ${tiedNames}. Lempar ulang tie-breaker!`,
              en: `Tie: ${tiedNames}. Re-roll for tie-breaker!`,
            },
          },
          logs,
        };
      }

      // All distinct! Lock final order.
      const finalOrder = [...updatedPlayers]
        .sort((a, b) =>
          os.mode === 'highest'
            ? compareScores(b) - compareScores(a)
            : compareScores(a) - compareScores(b)
        )
        .map((p) => p.id);

      const orderNames = finalOrder
        .map((id, i) => `${i + 1}. ${updatedPlayers.find((p) => p.id === id)?.name}`)
        .join(' · ');

      logs = appendLog(
        { ...next, logs },
        createLog(
          `Urutan giliran dikunci: ${orderNames}`,
          `Turn order locked: ${orderNames}`,
          'win'
        )
      );

      return {
        ...next,
        players: updatedPlayers,
        turnOrder: finalOrder,
        diceRollSeq: next.diceRollSeq + 1,
        lastDice: dice,
        orderState: {
          ...os,
          lockedOrder: finalOrder,
          lastRoll: { playerId: action.playerId, dice, total },
          tieNote: null,
        },
        logs,
      };
    }

    case 'BEGIN_GAME_FROM_ORDER': {
      if (state.phase !== 'ORDER_ROLL' || !state.orderState?.lockedOrder.length) {
        return state;
      }
      const firstPlayer = state.players.find((p) => p.id === state.turnOrder[0]);
      return {
        ...next,
        phase: 'PLAYING',
        activeTurnIndex: 0,
        hasRolledThisTurn: false,
        canRollAgain: false,
        orderState: null,
        logs: appendLog(
          next,
          createLog(
            `Permainan dimulai! Giliran pertama: ${firstPlayer?.name ?? ''}.`,
            `Game started! First turn: ${firstPlayer?.name ?? ''}.`,
            'info'
          )
        ),
      };
    }

    case 'ROLL_MAIN_DICE': {
      if (state.phase !== 'PLAYING') return state;
      const activeId = state.turnOrder[state.activeTurnIndex];
      if (action.playerId !== activeId) return state;
      if (state.hasRolledThisTurn && !state.canRollAgain) return state;
      if (
        state.pendingCardOffer ||
        state.pendingChallenge ||
        state.pendingChurchMove ||
        state.pendingTrade
      ) {
        return state;
      }

      const player = state.players.find((p) => p.id === activeId);
      if (!player) return state;

      const dice = rollTwoDice();
      const total = dice[0] + dice[1];
      const isDouble = dice[0] === dice[1];
      const newDoubleStreak = isDouble ? player.consecutiveDoubles + 1 : 0;

      // 3x consecutive doubles -> straight to Valley!
      if (newDoubleStreak >= 3) {
        const players = state.players.map((p) =>
          p.id === activeId
            ? {
                ...p,
                position: VALLEY_TILE_INDEX,
                skipTurns: 1,
                consecutiveDoubles: 0,
              }
            : p
        );
        return {
          ...next,
          players,
          lastDice: dice,
          diceRollSeq: next.diceRollSeq + 1,
          hasRolledThisTurn: true,
          canRollAgain: false,
          logs: appendLog(
            next,
            createLog(
              `${player.name} mendapat dadu kembar 3× berturut-turut (${dice[0]}:${dice[1]})! Langsung masuk ke Lembah & lewatkan 1 giliran.`,
              `${player.name} rolled doubles 3 times in a row (${dice[0]}:${dice[1]})! Sent straight to the Valley and skips 1 turn.`,
              'warning'
            )
          ),
        };
      }

      const newPos = (player.position + total) % BOARD_TILES.length;
      const players = state.players.map((p) =>
        p.id === activeId
          ? { ...p, position: newPos, consecutiveDoubles: newDoubleStreak }
          : p
      );

      let updated: GameRoomState = {
        ...next,
        players,
        lastDice: dice,
        diceRollSeq: next.diceRollSeq + 1,
        hasRolledThisTurn: true,
        canRollAgain: isDouble,
        logs: appendLog(
          next,
          createLog(
            `${player.name} melempar ${dice[0]} + ${dice[1]} = ${total}${isDouble ? ' (Kembar!)' : ''} → menuju ${BOARD_TILES[newPos].nameId}.`,
            `${player.name} rolled ${dice[0]} + ${dice[1]} = ${total}${isDouble ? ' (Doubles!)' : ''} → moved to ${BOARD_TILES[newPos].nameEn}.`,
            'dice'
          )
        ),
      };

      updated = applyLandingEffect(updated, activeId, newPos);
      return updated;
    }

    case 'CLAIM_CARD': {
      if (!state.pendingCardOffer) return state;
      if (state.pendingCardOffer.playerId !== action.playerId) return state;
      const cardId = action.cardId;
      if (state.cardOwners[cardId]) return { ...next, pendingCardOffer: null };

      const card = CARD_BY_ID[cardId];
      const player = state.players.find((p) => p.id === action.playerId);
      if (!card || !player) return state;

      const updated: GameRoomState = {
        ...next,
        cardOwners: { ...state.cardOwners, [cardId]: action.playerId },
        players: state.players.map((p) =>
          p.id === action.playerId
            ? { ...p, ownedCardIds: [...p.ownedCardIds, cardId] }
            : p
        ),
        pendingCardOffer: null,
        logs: appendLog(
          next,
          createLog(
            `${player.name} mengambil kartu ${card.nameId} (${card.verseRefId}).`,
            `${player.name} claimed the ${card.nameEn} card (${card.verseRefEn}).`,
            'card'
          )
        ),
      };

      const win = checkVictory(updated);
      if (win) {
        return {
          ...updated,
          phase: 'VICTORY',
          winInfo: win,
          logs: appendLog(
            updated,
            createLog(
              `🎉 ${win.winnerName} memenangkan permainan! ${win.detailId}`,
              `🎉 ${win.winnerName} won the game! ${win.detailEn}`,
              'win'
            )
          ),
        };
      }
      return updated;
    }

    case 'SKIP_CARD': {
      if (!state.pendingCardOffer || state.pendingCardOffer.playerId !== action.playerId) {
        return state;
      }
      return { ...next, pendingCardOffer: null };
    }

    case 'CHOOSE_CHURCH_TILE': {
      if (!state.pendingChurchMove || state.pendingChurchMove.playerId !== action.playerId) {
        return state;
      }
      if (!state.pendingChurchMove.allowedTileIndices.includes(action.targetTileIndex)) {
        return state;
      }
      const player = state.players.find((p) => p.id === action.playerId);
      const targetTile = BOARD_TILES[action.targetTileIndex];
      const updated: GameRoomState = {
        ...next,
        players: state.players.map((p) =>
          p.id === action.playerId ? { ...p, position: action.targetTileIndex } : p
        ),
        pendingChurchMove: null,
        logs: appendLog(
          next,
          createLog(
            `${player?.name ?? 'Pemain'} berpindah dari Gereja ke ${targetTile.nameId}.`,
            `${player?.name ?? 'Player'} moved from Church to ${targetTile.nameEn}.`,
            'info'
          )
        ),
      };
      return applyLandingEffect(updated, action.playerId, action.targetTileIndex);
    }

    case 'ROLL_CHALLENGE_DIE': {
      if (!state.pendingChallenge || state.pendingChallenge.playerId !== action.playerId) {
        return state;
      }
      const die = rollDie();
      const player = state.players.find((p) => p.id === action.playerId);
      return {
        ...next,
        pendingChallenge: {
          ...state.pendingChallenge,
          rolledDie: die,
        },
        logs: appendLog(
          next,
          createLog(
            `${player?.name ?? 'Pemain'} mengocok dadu ${state.pendingChallenge.kind === 'activity' ? 'Aktivitas' : 'Bersaksi'}: angka ${die}.`,
            `${player?.name ?? 'Player'} rolled the ${state.pendingChallenge.kind === 'activity' ? 'Activity' : 'Witness'} die: ${die}.`,
            'dice'
          )
        ),
      };
    }

    case 'COMPLETE_CHALLENGE': {
      if (!state.pendingChallenge || state.pendingChallenge.playerId !== action.playerId) {
        return state;
      }
      return { ...next, pendingChallenge: null };
    }

    case 'PROPOSE_TRADE': {
      if (!state.pendingTrade || state.pendingTrade.fromPlayerId !== action.playerId) {
        return state;
      }
      const rowAllowed = new Set(ROW_CARD_IDS[state.pendingTrade.rowNumber]);
      if (!rowAllowed.has(action.wantCardId)) return state;
      if (state.cardOwners[action.giveCardId] !== action.playerId) return state;
      if (state.cardOwners[action.wantCardId] !== action.toPlayerId) return state;

      const fromP = state.players.find((p) => p.id === action.playerId);
      const toP = state.players.find((p) => p.id === action.toPlayerId);
      const giveC = CARD_BY_ID[action.giveCardId];
      const wantC = CARD_BY_ID[action.wantCardId];

      return {
        ...next,
        pendingTrade: {
          ...state.pendingTrade,
          toPlayerId: action.toPlayerId,
          giveCardId: action.giveCardId,
          wantCardId: action.wantCardId,
          status: 'awaiting_response',
        },
        logs: appendLog(
          next,
          createLog(
            `${fromP?.name} menawarkan tukar ${giveC?.nameId} ↔ ${wantC?.nameId} kepada ${toP?.name}.`,
            `${fromP?.name} offered to trade ${giveC?.nameEn} ↔ ${wantC?.nameEn} with ${toP?.name}.`,
            'card'
          )
        ),
      };
    }

    case 'SKIP_TRADE': {
      if (!state.pendingTrade || state.pendingTrade.fromPlayerId !== action.playerId) {
        return state;
      }
      return { ...next, pendingTrade: null };
    }

    case 'RESPOND_TRADE': {
      const tr = state.pendingTrade;
      if (!tr || tr.status !== 'awaiting_response') return state;
      if (!tr.toPlayerId || !tr.giveCardId || !tr.wantCardId) return state;
      if (action.playerId !== tr.toPlayerId) return state;

      const fromP = state.players.find((p) => p.id === tr.fromPlayerId);
      const toP = state.players.find((p) => p.id === tr.toPlayerId);
      const giveC = CARD_BY_ID[tr.giveCardId];
      const wantC = CARD_BY_ID[tr.wantCardId];

      if (!action.accept) {
        return {
          ...next,
          pendingTrade: null,
          logs: appendLog(
            next,
            createLog(
              `${toP?.name} menolak tawaran tukar dari ${fromP?.name}.`,
              `${toP?.name} declined the trade offer from ${fromP?.name}.`,
              'info'
            )
          ),
        };
      }

      const newOwners = {
        ...state.cardOwners,
        [tr.giveCardId]: tr.toPlayerId,
        [tr.wantCardId]: tr.fromPlayerId,
      };

      const newPlayers = state.players.map((p) => {
        if (p.id === tr.fromPlayerId) {
          return {
            ...p,
            ownedCardIds: p.ownedCardIds
              .filter((id) => id !== tr.giveCardId)
              .concat(tr.wantCardId!),
          };
        }
        if (p.id === tr.toPlayerId) {
          return {
            ...p,
            ownedCardIds: p.ownedCardIds
              .filter((id) => id !== tr.wantCardId)
              .concat(tr.giveCardId!),
          };
        }
        return p;
      });

      const updated: GameRoomState = {
        ...next,
        cardOwners: newOwners,
        players: newPlayers,
        pendingTrade: null,
        logs: appendLog(
          next,
          createLog(
            `Tukar kartu berhasil: ${fromP?.name} (${giveC?.nameId}) ↔ ${toP?.name} (${wantC?.nameId}).`,
            `Trade completed: ${fromP?.name} (${giveC?.nameEn}) ↔ ${toP?.name} (${wantC?.nameEn}).`,
            'card'
          )
        ),
      };

      const win = checkVictory(updated);
      if (win) {
        return {
          ...updated,
          phase: 'VICTORY',
          winInfo: win,
          logs: appendLog(
            updated,
            createLog(
              `🎉 ${win.winnerName} memenangkan permainan! ${win.detailId}`,
              `🎉 ${win.winnerName} won the game! ${win.detailEn}`,
              'win'
            )
          ),
        };
      }
      return updated;
    }

    case 'END_TURN': {
      if (state.phase !== 'PLAYING') return state;
      const activeId = state.turnOrder[state.activeTurnIndex];
      if (action.playerId !== activeId) return state;
      if (!state.hasRolledThisTurn) return state;
      if (state.canRollAgain) return state;
      if (
        state.pendingCardOffer ||
        state.pendingChallenge ||
        state.pendingChurchMove ||
        state.pendingTrade
      ) {
        return state;
      }
      return advanceToNextTurn(next);
    }

    case 'HOST_RESET_GAME': {
      if (action.byPlayerId !== state.hostId) return state;
      return {
        ...next,
        phase: 'LOBBY',
        players: state.players.map((p) => ({
          ...p,
          isReady: p.id === state.hostId,
          position: 0,
          skipTurns: 0,
          consecutiveDoubles: 0,
          ownedCardIds: [],
          orderRollDice: null,
          orderRollTotal: null,
          orderTieBreak: null,
        })),
        turnOrder: [],
        activeTurnIndex: 0,
        hasRolledThisTurn: false,
        canRollAgain: false,
        lastDice: null,
        orderState: null,
        cardOwners: {},
        pendingCardOffer: null,
        pendingChallenge: null,
        pendingChurchMove: null,
        pendingTrade: null,
        winInfo: null,
        logs: [
          createLog(
            'Host mereset permainan. Siap memulai babak baru!',
            'Host reset the game. Ready for a new round!',
            'info'
          ),
        ],
      };
    }

    default:
      return state;
  }
}

export function createInitialRoom(
  roomCode: string,
  hostPlayer: { id: string; name: string; color: Player['color'] },
  orderMode: OrderMode = 'highest',
  transportMode: GameRoomState['transportMode'] = 'broadcast'
): GameRoomState {
  return {
    roomCode: roomCode.toUpperCase(),
    hostId: hostPlayer.id,
    phase: 'LOBBY',
    orderMode,
    players: [
      {
        id: hostPlayer.id,
        name: hostPlayer.name,
        color: hostPlayer.color,
        isHost: true,
        isReady: true,
        isOnline: true,
        position: 0,
        skipTurns: 0,
        consecutiveDoubles: 0,
        ownedCardIds: [],
      },
    ],
    turnOrder: [],
    activeTurnIndex: 0,
    hasRolledThisTurn: false,
    canRollAgain: false,
    lastDice: null,
    diceRollSeq: 0,
    orderState: null,
    cardOwners: {},
    pendingCardOffer: null,
    pendingChallenge: null,
    pendingChurchMove: null,
    pendingTrade: null,
    winInfo: null,
    logs: [
      createLog(
        `Ruangan ${roomCode.toUpperCase()} dibuat oleh ${hostPlayer.name}.`,
        `Room ${roomCode.toUpperCase()} created by ${hostPlayer.name}.`,
        'info'
      ),
    ],
    updatedAt: Date.now(),
    transportMode,
  };
}
