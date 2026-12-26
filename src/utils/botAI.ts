import {
  BOARD_TILES,
  CARD_BY_ID,
  GOSPEL_CARD_IDS,
  ROW_CARD_IDS,
  STORY_SETS,
} from '../data/gameData';
import { GameAction, GameRoomState, Player } from '../types/game';
import { getPlayerWinProgress, getTradeOptionsForPlayer } from './gameLogic';

/**
 * Evaluates how valuable a card is to a given player so bots make
 * thoughtful, natural choices when moving from Church or trading.
 */
function scoreCardValueForPlayer(player: Player, cardId: string): number {
  const card = CARD_BY_ID[cardId];
  if (!card) return 0;

  const owned = new Set(player.ownedCardIds);
  let score = 10;

  // Gospels are always high priority (4-Gospel win condition)
  if (card.isGospel) {
    const gospelsOwned = GOSPEL_CARD_IDS.filter((id) => owned.has(id)).length;
    score += 35 + gospelsOwned * 22;
  }

  // Set completion synergy (3 Complete Sets win condition)
  const matchingSet = STORY_SETS.find((s) => s.id === card.setId);
  if (matchingSet) {
    const alreadyInSet = matchingSet.cardIds.filter(
      (id) => id !== cardId && owned.has(id)
    ).length;
    if (alreadyInSet === matchingSet.cardIds.length - 1) {
      score += 48; // Completes a set!
    } else if (alreadyInSet > 0) {
      score += 20;
    }
  }

  // Row completion synergy (Line Completion win condition)
  const rowCount = ROW_CARD_IDS[card.rowNumber].filter(
    (id) => id !== cardId && owned.has(id)
  ).length;
  score += rowCount * 8;

  return score;
}

/**
 * Computes the next action a Bot player should take, or returns null
 * if no bot currently needs to act.
 */
export function getNextBotAction(
  state: GameRoomState
): { action: GameAction; delayMs: number } | null {
  // 1. Turn-Order Roll Phase
  if (state.phase === 'ORDER_ROLL' && state.orderState) {
    const os = state.orderState;
    if (os.lockedOrder.length > 0) return null;
    const rollerId = os.contenderIds[os.currentRollerIndex];
    const roller = state.players.find((p) => p.id === rollerId);
    if (roller?.isBot) {
      return {
        action: { type: 'ROLL_ORDER_DICE', playerId: roller.id },
        delayMs: 850,
      };
    }
    return null;
  }

  if (state.phase !== 'PLAYING') return null;

  // 2. Incoming trade offer targeted at a bot
  if (state.pendingTrade && state.pendingTrade.status === 'awaiting_response') {
    const tr = state.pendingTrade;
    const target = state.players.find((p) => p.id === tr.toPlayerId);
    if (target?.isBot && tr.giveCardId && tr.wantCardId) {
      const receiveScore = scoreCardValueForPlayer(target, tr.giveCardId);
      const loseScore = scoreCardValueForPlayer(target, tr.wantCardId);
      // Friendly acceptance: accept if advantageous or close
      const accept = receiveScore >= loseScore - 10;
      return {
        action: { type: 'RESPOND_TRADE', playerId: target.id, accept },
        delayMs: 1100,
      };
    }
    return null;
  }

  // 3. Pending card offer for a bot
  if (state.pendingCardOffer) {
    const owner = state.players.find((p) => p.id === state.pendingCardOffer!.playerId);
    if (owner?.isBot) {
      return {
        action: {
          type: 'CLAIM_CARD',
          playerId: owner.id,
          cardId: state.pendingCardOffer.cardId,
        },
        delayMs: 950,
      };
    }
    return null;
  }

  // 4. Pending Challenge (Activity / Witness) for a bot
  if (state.pendingChallenge) {
    const player = state.players.find((p) => p.id === state.pendingChallenge!.playerId);
    if (player?.isBot) {
      if (state.pendingChallenge.rolledDie === null) {
        return {
          action: { type: 'ROLL_CHALLENGE_DIE', playerId: player.id },
          delayMs: 850,
        };
      }
      return {
        action: { type: 'COMPLETE_CHALLENGE', playerId: player.id },
        delayMs: 1650, // Leave time for humans to read the prompt
      };
    }
    return null;
  }

  // 5. Pending Church perpendicular move for a bot
  if (state.pendingChurchMove) {
    const player = state.players.find((p) => p.id === state.pendingChurchMove!.playerId);
    if (player?.isBot) {
      const allowed = state.pendingChurchMove.allowedTileIndices;
      let bestTile = allowed[0];
      let bestScore = -1;

      for (const idx of allowed) {
        const tile = BOARD_TILES[idx];
        let s = 5;
        if (tile.cardId && !state.cardOwners[tile.cardId]) {
          s = 25 + scoreCardValueForPlayer(player, tile.cardId);
        } else if (tile.kind === 'trade' && player.ownedCardIds.length > 0) {
          s = 14;
        } else if (tile.kind === 'activity' || tile.kind === 'witness') {
          s = 10;
        } else if (tile.kind === 'valley') {
          s = -50;
        }
        if (s > bestScore) {
          bestScore = s;
          bestTile = idx;
        }
      }

      return {
        action: {
          type: 'CHOOSE_CHURCH_TILE',
          playerId: player.id,
          targetTileIndex: bestTile,
        },
        delayMs: 1000,
      };
    }
    return null;
  }

  // 6. Pending Trade selection for a bot
  if (state.pendingTrade && state.pendingTrade.status === 'selecting') {
    const bot = state.players.find((p) => p.id === state.pendingTrade!.fromPlayerId);
    if (bot?.isBot) {
      const options = getTradeOptionsForPlayer(
        state,
        bot.id,
        state.pendingTrade.rowNumber
      );
      if (options.length === 0 || bot.ownedCardIds.length === 0) {
        return {
          action: { type: 'SKIP_TRADE', playerId: bot.id },
          delayMs: 800,
        };
      }

      // Find the card the bot wants most from eligible targets
      let bestTargetId = options[0].player.id;
      let bestWantId = options[0].eligibleCards[0];
      let bestWantScore = -1;
      for (const opt of options) {
        for (const cid of opt.eligibleCards) {
          const val = scoreCardValueForPlayer(bot, cid);
          if (val > bestWantScore) {
            bestWantScore = val;
            bestTargetId = opt.player.id;
            bestWantId = cid;
          }
        }
      }

      // Offer the card with the lowest synergy in the bot's own hand
      const sortedGive = [...bot.ownedCardIds].sort(
        (a, b) => scoreCardValueForPlayer(bot, a) - scoreCardValueForPlayer(bot, b)
      );
      const giveCardId = sortedGive[0];
      const giveScore = scoreCardValueForPlayer(bot, giveCardId);

      // Avoid making a clearly bad trade
      const progress = getPlayerWinProgress(bot);
      if (bestWantScore >= giveScore - 6 || progress.completedSets < 2) {
        return {
          action: {
            type: 'PROPOSE_TRADE',
            playerId: bot.id,
            toPlayerId: bestTargetId,
            giveCardId,
            wantCardId: bestWantId,
          },
          delayMs: 1100,
        };
      }

      return {
        action: { type: 'SKIP_TRADE', playerId: bot.id },
        delayMs: 800,
      };
    }
    return null;
  }

  // 7. Standard turn actions for active bot (Roll or End Turn)
  const activeId = state.turnOrder[state.activeTurnIndex];
  const activePlayer = state.players.find((p) => p.id === activeId);
  if (activePlayer?.isBot) {
    if (!state.hasRolledThisTurn || state.canRollAgain) {
      return {
        action: { type: 'ROLL_MAIN_DICE', playerId: activePlayer.id },
        delayMs: 900,
      };
    }
    return {
      action: { type: 'END_TURN', playerId: activePlayer.id },
      delayMs: 850,
    };
  }

  return null;
}
