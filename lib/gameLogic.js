// 小动物类型
export const ANIMAL_TYPES = ['dog', 'cat', 'rabbit', 'bear', 'pig', 'bird'];
export const BOARD_SIZE = 8;

// 生成随机小动物类型
export function getRandomAnimal() {
    return ANIMAL_TYPES[Math.floor(Math.random() * ANIMAL_TYPES.length)];
}

// 生成初始棋盘（确保没有初始匹配）
export function generateBoard() {
    const board = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
        board[row] = [];
        for (let col = 0; col < BOARD_SIZE; col++) {
            let animal = getRandomAnimal();

            // 确保初始棋盘没有3个连续相同的小动物
            while (
                (col >= 2 && board[row][col - 1] === animal && board[row][col - 2] === animal) ||
                (row >= 2 && board[row - 1][col] === animal && board[row - 2][col] === animal)
            ) {
                animal = getRandomAnimal();
            }

            board[row][col] = animal;
        }
    }

    return board;
}

// 检查是否可以交换（必须是相邻的）
export function canSwap(pos1, pos2) {
    const rowDiff = Math.abs(pos1.row - pos2.row);
    const colDiff = Math.abs(pos1.col - pos2.col);

    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

// 交换两个小动物
export function swapCandies(board, pos1, pos2) {
    const newBoard = board.map(row => [...row]);
    const temp = newBoard[pos1.row][pos1.col];
    newBoard[pos1.row][pos1.col] = newBoard[pos2.row][pos2.col];
    newBoard[pos2.row][pos2.col] = temp;
    return newBoard;
}

// 检查指定位置的匹配
export function checkMatchesAt(board, row, col) {
    const animal = board[row][col];
    if (!animal) return [];

    const matches = [{ row, col }];

    // 检查水平方向
    let left = col - 1;
    while (left >= 0 && board[row][left] === animal) {
        matches.push({ row, col: left });
        left--;
    }

    let right = col + 1;
    while (right < BOARD_SIZE && board[row][right] === animal) {
        matches.push({ row, col: right });
        right++;
    }

    // 如果水平方向少于3个，重置
    if (matches.length < 3) {
        matches.length = 1;
    }

    const verticalMatches = [{ row, col }];

    // 检查垂直方向
    let up = row - 1;
    while (up >= 0 && board[up][col] === animal) {
        verticalMatches.push({ row: up, col });
        up--;
    }

    let down = row + 1;
    while (down < BOARD_SIZE && board[down][col] === animal) {
        verticalMatches.push({ row: down, col });
        down++;
    }

    // 合并水平和垂直匹配
    if (verticalMatches.length >= 3) {
        verticalMatches.forEach(match => {
            if (!matches.some(m => m.row === match.row && m.col === match.col)) {
                matches.push(match);
            }
        });
    }

    return matches.length >= 3 ? matches : [];
}

// 检查整个棋盘的所有匹配
export function findAllMatches(board) {
    const allMatches = [];
    const matched = new Set();

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const key = `${row},${col}`;
            if (!matched.has(key)) {
                const matches = checkMatchesAt(board, row, col);
                if (matches.length > 0) {
                    matches.forEach(m => {
                        const matchKey = `${m.row},${m.col}`;
                        if (!matched.has(matchKey)) {
                            allMatches.push(m);
                            matched.add(matchKey);
                        }
                    });
                }
            }
        }
    }

    return allMatches;
}

// 移除匹配的小动物
export function removeMatches(board, matches) {
    const newBoard = board.map(row => [...row]);
    matches.forEach(({ row, col }) => {
        newBoard[row][col] = null;
    });
    return newBoard;
}

// 应用重力（让小动物下落）
export function applyGravity(board) {
    const newBoard = board.map(row => [...row]);

    for (let col = 0; col < BOARD_SIZE; col++) {
        // 从下往上处理每一列
        let emptyRow = BOARD_SIZE - 1;

        for (let row = BOARD_SIZE - 1; row >= 0; row--) {
            if (newBoard[row][col] !== null) {
                if (row !== emptyRow) {
                    newBoard[emptyRow][col] = newBoard[row][col];
                    newBoard[row][col] = null;
                }
                emptyRow--;
            }
        }
    }

    return newBoard;
}

// 填充空位
export function fillEmptySpaces(board) {
    const newBoard = board.map(row => [...row]);

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            if (newBoard[row][col] === null) {
                newBoard[row][col] = getRandomAnimal();
            }
        }
    }

    return newBoard;
}

// 计算分数
export function calculateScore(matches) {
    // 基础分数：每个小动物10分
    // 额外奖励：超过3个的每个额外小动物+20分
    const baseScore = matches.length * 10;
    const bonusScore = matches.length > 3 ? (matches.length - 3) * 20 : 0;
    return baseScore + bonusScore;
}

// 检查是否有可能的移动
export function hasPossibleMoves(board) {
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            // 检查向右交换
            if (col < BOARD_SIZE - 1) {
                const testBoard = swapCandies(board, { row, col }, { row, col: col + 1 });
                if (findAllMatches(testBoard).length > 0) {
                    return true;
                }
            }

            // 检查向下交换
            if (row < BOARD_SIZE - 1) {
                const testBoard = swapCandies(board, { row, col }, { row: row + 1, col });
                if (findAllMatches(testBoard).length > 0) {
                    return true;
                }
            }
        }
    }

    return false;
}
