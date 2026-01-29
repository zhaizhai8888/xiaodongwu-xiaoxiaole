// 道具类型
export const POWER_UPS = {
    BOMB: 'bomb',           // 炸弹：消除周围3x3区域
    RAINBOW: 'rainbow',     // 彩虹：可与任意动物匹配
    ROCKET: 'rocket',       // 火箭：消除整行或整列
    SHUFFLE: 'shuffle',     // 洗牌：重新打乱棋盘
};

// 道具价格（用分数购买）
export const POWER_UP_COSTS = {
    [POWER_UPS.BOMB]: 200,
    [POWER_UPS.RAINBOW]: 300,
    [POWER_UPS.ROCKET]: 250,
    [POWER_UPS.SHUFFLE]: 150,
};

// 道具描述
export const POWER_UP_DESCRIPTIONS = {
    [POWER_UPS.BOMB]: '💣 炸弹 - 消除周围3x3区域',
    [POWER_UPS.RAINBOW]: '🌈 彩虹 - 消除所有同类动物',
    [POWER_UPS.ROCKET]: '🚀 火箭 - 消除整行或整列',
    [POWER_UPS.SHUFFLE]: '🔀 洗牌 - 重新打乱棋盘',
};

// 使用炸弹道具
export function useBomb(board, row, col) {
    const affected = [];
    const newBoard = board.map(r => [...r]);

    // 消除 3x3 区域
    for (let r = Math.max(0, row - 1); r <= Math.min(7, row + 1); r++) {
        for (let c = Math.max(0, col - 1); c <= Math.min(7, col + 1); c++) {
            if (newBoard[r][c] !== null) {
                affected.push({ row: r, col: c });
                newBoard[r][c] = null;
            }
        }
    }

    return { board: newBoard, affected };
}

// 使用彩虹道具
export function useRainbow(board, row, col) {
    const targetAnimal = board[row][col];
    if (!targetAnimal) return { board, affected: [] };

    const affected = [];
    const newBoard = board.map(r => [...r]);

    // 消除所有相同类型的动物
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (newBoard[r][c] === targetAnimal) {
                affected.push({ row: r, col: c });
                newBoard[r][c] = null;
            }
        }
    }

    return { board: newBoard, affected };
}

// 使用火箭道具
export function useRocket(board, row, col, direction = 'horizontal') {
    const affected = [];
    const newBoard = board.map(r => [...r]);

    if (direction === 'horizontal') {
        // 消除整行
        for (let c = 0; c < 8; c++) {
            if (newBoard[row][c] !== null) {
                affected.push({ row, col: c });
                newBoard[row][c] = null;
            }
        }
    } else {
        // 消除整列
        for (let r = 0; r < 8; r++) {
            if (newBoard[r][col] !== null) {
                affected.push({ row: r, col });
                newBoard[r][col] = null;
            }
        }
    }

    return { board: newBoard, affected };
}

// 洗牌功能
export function shuffleBoard(board) {
    const animals = [];

    // 收集所有动物
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] !== null) {
                animals.push(board[r][c]);
            }
        }
    }

    // 打乱数组
    for (let i = animals.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [animals[i], animals[j]] = [animals[j], animals[i]];
    }

    // 重新分配
    const newBoard = [];
    let index = 0;

    for (let r = 0; r < 8; r++) {
        newBoard[r] = [];
        for (let c = 0; c < 8; c++) {
            newBoard[r][c] = animals[index++] || null;
        }
    }

    return newBoard;
}
