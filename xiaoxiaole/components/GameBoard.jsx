'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import styles from './GameBoard.module.css';
import {
    generateBoard,
    canSwap,
    swapCandies,
    findAllMatches,
    removeMatches,
    applyGravity,
    fillEmptySpaces,
    calculateScore,
    hasPossibleMoves,
    BOARD_SIZE
} from '@/lib/gameLogic';
import { audioManager } from '@/lib/audioManager';
import {
    POWER_UPS,
    POWER_UP_COSTS,
    POWER_UP_DESCRIPTIONS,
    useBomb,
    useRainbow,
    useRocket,
    shuffleBoard
} from '@/lib/powerUps';

export default function GameBoard({ onScoreChange, onGameOver }) {
    const [board, setBoard] = useState([]);
    const [score, setScore] = useState(0);
    const [moves, setMoves] = useState(30);
    const [isProcessing, setIsProcessing] = useState(false);
    const [animatingCells, setAnimatingCells] = useState(new Set());
    const [explodingCells, setExplodingCells] = useState(new Set());
    const [combo, setCombo] = useState(0);
    const [isMuted, setIsMuted] = useState(false);

    // 拖拽状态
    const [dragStart, setDragStart] = useState(null);
    const [dragCurrent, setDragCurrent] = useState(null);
    const [dragPixelPosition, setDragPixelPosition] = useState(null);
    const boardRef = useRef(null);

    // 道具状态
    const [selectedPowerUp, setSelectedPowerUp] = useState(null);
    const [showReward, setShowReward] = useState(null);
    const [inventory, setInventory] = useState({
        [POWER_UPS.BOMB]: 1,
        [POWER_UPS.RAINBOW]: 0,
        [POWER_UPS.ROCKET]: 0,
        [POWER_UPS.SHUFFLE]: 1,
    });

    // 初始化棋盘和音乐
    useEffect(() => {
        setBoard(generateBoard());
        audioManager.initBackgroundMusic();
    }, []);

    // 切换静音
    const toggleMute = () => {
        const muted = audioManager.toggleMute();
        setIsMuted(muted);
    };

    // 处理连锁反应
    const processCascade = useCallback(async (currentBoard, isInitialMatch = false) => {
        let newBoard = currentBoard;
        let totalNewScore = 0;
        let hasMatches = true;
        let currentCombo = isInitialMatch ? 0 : combo;

        while (hasMatches) {
            await new Promise(resolve => setTimeout(resolve, 300));

            const matches = findAllMatches(newBoard);

            if (matches.length === 0) {
                hasMatches = false;
                break;
            }

            // 爆炸动画：标记要消除的格子
            const matchKeys = new Set(matches.map(m => `${m.row}-${m.col}`));
            setExplodingCells(matchKeys);
            audioManager.playSound('match');

            await new Promise(resolve => setTimeout(resolve, 600));

            setAnimatingCells(matchKeys);
            await new Promise(resolve => setTimeout(resolve, 200));

            // 移除匹配
            newBoard = removeMatches(newBoard, matches);
            setBoard(newBoard);

            // 计算分数（带连击加成）
            const baseScore = calculateScore(matches);
            const comboBonus = Math.floor(baseScore * (currentCombo * 0.2));
            const newScore = baseScore + comboBonus;
            totalNewScore += newScore;
            currentCombo += 1;
            setCombo(currentCombo);

            // 显示奖励
            if (comboBonus > 0) {
                setShowReward({ type: 'combo', value: comboBonus, combo: currentCombo });
                setTimeout(() => setShowReward(null), 1500);
            }

            await new Promise(resolve => setTimeout(resolve, 200));

            // 应用重力
            newBoard = applyGravity(newBoard);
            setBoard(newBoard);

            await new Promise(resolve => setTimeout(resolve, 300));

            // 填充空位
            newBoard = fillEmptySpaces(newBoard);
            setBoard(newBoard);

            setAnimatingCells(new Set());
            setExplodingCells(new Set());
        }

        // 重置连击
        if (hasMatches === false && currentCombo > 0) {
            setTimeout(() => setCombo(0), 1000);
        }

        if (totalNewScore > 0) {
            const newTotalScore = score + totalNewScore;
            setScore(newTotalScore);
            if (onScoreChange) {
                onScoreChange(newTotalScore);
            }
        }

        return newBoard;
    }, [score, combo, onScoreChange]);

    // 获取格子位置
    const getCellPosition = (e) => {
        if (!boardRef.current) return null;

        const rect = boardRef.current.getBoundingClientRect();
        const x = e.clientX || (e.touches && e.touches[0]?.clientX);
        const y = e.clientY || (e.touches && e.touches[0]?.clientY);

        if (!x || !y) return null;

        const cellSize = rect.width / BOARD_SIZE;
        const col = Math.floor((x - rect.left) / cellSize);
        const row = Math.floor((y - rect.top) / cellSize);

        if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
            return { row, col, pixelX: x, pixelY: y };
        }
        return null;
    };

    // 开始拖拽
    const handleDragStart = (row, col) => (e) => {
        if (isProcessing) return;

        // 如果选择了道具，使用道具
        if (selectedPowerUp) {
            usePowerUp(row, col);
            return;
        }

        e.preventDefault();
        const pos = getCellPosition(e);
        setDragStart({ row, col });
        setDragCurrent({ row, col });
        if (pos) {
            setDragPixelPosition({ x: pos.pixelX, y: pos.pixelY });
        }
    };

    // 拖拽移动
    const handleDragMove = (e) => {
        if (!dragStart || isProcessing) return;
        e.preventDefault();

        const pos = getCellPosition(e);
        if (pos) {
            setDragCurrent({ row: pos.row, col: pos.col });
            setDragPixelPosition({ x: pos.pixelX, y: pos.pixelY });
        }
    };

    // 结束拖拽
    const handleDragEnd = async (e) => {
        if (!dragStart || !dragCurrent || isProcessing) {
            setDragStart(null);
            setDragCurrent(null);
            setDragPixelPosition(null);
            return;
        }

        e.preventDefault();

        // 检查是否是有效的交换
        if (dragStart.row === dragCurrent.row && dragStart.col === dragCurrent.col) {
            setDragStart(null);
            setDragCurrent(null);
            setDragPixelPosition(null);
            return;
        }

        if (!canSwap(dragStart, dragCurrent)) {
            setDragStart(null);
            setDragCurrent(null);
            setDragPixelPosition(null);
            return;
        }

        setIsProcessing(true);
        setMoves(prev => prev - 1);

        // 交换小动物
        audioManager.playSound('swap');
        let newBoard = swapCandies(board, dragStart, dragCurrent);
        setBoard(newBoard);

        await new Promise(resolve => setTimeout(resolve, 300));

        // 检查是否有匹配
        const matches = findAllMatches(newBoard);

        if (matches.length === 0) {
            // 没有匹配：交换回来
            await new Promise(resolve => setTimeout(resolve, 200));
            newBoard = swapCandies(newBoard, dragStart, dragCurrent);
            setBoard(newBoard);
            setDragStart(null);
            setDragCurrent(null);
            setDragPixelPosition(null);
            setIsProcessing(false);
            setMoves(prev => prev + 1); // 恢复步数
        } else {
            // 有匹配：处理连锁反应
            setDragStart(null);
            setDragCurrent(null);
            setDragPixelPosition(null);
            newBoard = await processCascade(newBoard, true);

            // 检查是否还有可能的移动
            if (moves - 1 <= 0 || !hasPossibleMoves(newBoard)) {
                if (onGameOver) {
                    onGameOver(score);
                }
            }

            setIsProcessing(false);
        }
    };

    // 使用道具
    const usePowerUp = async (row, col) => {
        if (!selectedPowerUp || isProcessing) return;
        if (inventory[selectedPowerUp] <= 0) return;

        setIsProcessing(true);
        let result;

        audioManager.playSound('powerup');

        switch (selectedPowerUp) {
            case POWER_UPS.BOMB:
                result = useBomb(board, row, col);
                break;
            case POWER_UPS.RAINBOW:
                result = useRainbow(board, row, col);
                break;
            case POWER_UPS.ROCKET:
                // 简单实现：默认消除行
                result = useRocket(board, row, col, 'horizontal');
                break;
            case POWER_UPS.SHUFFLE:
                result = { board: shuffleBoard(board), affected: [] };
                break;
        }

        if (result) {
            // 减少道具数量
            setInventory(prev => ({
                ...prev,
                [selectedPowerUp]: prev[selectedPowerUp] - 1
            }));

            setSelectedPowerUp(null);

            if (result.affected && result.affected.length > 0) {
                const affectedKeys = new Set(result.affected.map(m => `${m.row}-${m.col}`));
                setExplodingCells(affectedKeys);
                audioManager.playSound('bomb');

                await new Promise(resolve => setTimeout(resolve, 600));
                setExplodingCells(new Set());
            }

            setBoard(result.board);
            await new Promise(resolve => setTimeout(resolve, 300));

            // 应用重力和填充
            let newBoard = applyGravity(result.board);
            setBoard(newBoard);
            await new Promise(resolve => setTimeout(resolve, 300));

            newBoard = fillEmptySpaces(newBoard);
            setBoard(newBoard);
            await new Promise(resolve => setTimeout(resolve, 300));

            // 处理连锁
            newBoard = await processCascade(newBoard, true);
        }

        setIsProcessing(false);
    };

    // 购买道具
    const buyPowerUp = (powerUpType) => {
        const cost = POWER_UP_COSTS[powerUpType];
        if (score >= cost) {
            setScore(prev => prev - cost);
            setInventory(prev => ({
                ...prev,
                [powerUpType]: (prev[powerUpType] || 0) + 1
            }));
            audioManager.playSound('powerup');
            setShowReward({ type: 'purchase', value: powerUpType });
            setTimeout(() => setShowReward(null), 1500);
        }
    };

    // 计算拖拽箭头
    const getDragArrow = () => {
        if (!dragStart || !dragCurrent || !boardRef.current) return null;
        if (dragStart.row === dragCurrent.row && dragStart.col === dragCurrent.col) return null;

        const rect = boardRef.current.getBoundingClientRect();
        const cellSize = rect.width / BOARD_SIZE;

        const x1 = dragStart.col * cellSize + cellSize / 2;
        const y1 = dragStart.row * cellSize + cellSize / 2;
        const x2 = dragCurrent.col * cellSize + cellSize / 2;
        const y2 = dragCurrent.row * cellSize + cellSize / 2;

        // 计算角度
        const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;

        // 计算距离
        const distance = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));

        return { x1, y1, x2, y2, angle, distance };
    };

    const dragArrow = getDragArrow();

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.scoreBoard}>
                    <div className={styles.scoreItem}>
                        <span className={styles.label}>分数</span>
                        <span className={styles.value}>{score}</span>
                    </div>
                    <div className={styles.scoreItem}>
                        <span className={styles.label}>剩余步数</span>
                        <span className={styles.value}>{moves}</span>
                    </div>
                    {combo > 1 && (
                        <div className={styles.comboIndicator}>
                            🔥 {combo}x Combo!
                        </div>
                    )}
                </div>

                <button
                    className={styles.muteButton}
                    onClick={toggleMute}
                    title={isMuted ? "开启音效" : "关闭音效"}
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>
            </div>

            {/* 道具栏 */}
            <div className={styles.powerUpBar}>
                {Object.values(POWER_UPS).map(powerUp => (
                    <div key={powerUp} className={styles.powerUpSlot}>
                        <button
                            className={`${styles.powerUpButton} ${selectedPowerUp === powerUp ? styles.selected : ''}`}
                            onClick={() => setSelectedPowerUp(selectedPowerUp === powerUp ? null : powerUp)}
                            disabled={inventory[powerUp] <= 0}
                        >
                            {powerUp === POWER_UPS.BOMB && '💣'}
                            {powerUp === POWER_UPS.RAINBOW && '🌈'}
                            {powerUp === POWER_UPS.ROCKET && '🚀'}
                            {powerUp === POWER_UPS.SHUFFLE && '🔀'}
                            <span className={styles.powerUpCount}>{inventory[powerUp]}</span>
                        </button>
                        <button
                            className={styles.buyButton}
                            onClick={() => buyPowerUp(powerUp)}
                            title={`购买 (${POWER_UP_COSTS[powerUp]}分)`}
                            disabled={score < POWER_UP_COSTS[powerUp]}
                        >
                            +
                        </button>
                    </div>
                ))}
            </div>

            {/* 奖励提示 */}
            {showReward && (
                <div className={styles.rewardPopup}>
                    {showReward.type === 'combo' && (
                        <div className={styles.rewardText}>
                            🔥 {showReward.combo}x Combo! +{showReward.value}
                        </div>
                    )}
                    {showReward.type === 'purchase' && (
                        <div className={styles.rewardText}>
                            ✨ 购买成功！
                        </div>
                    )}
                </div>
            )}

            <div
                ref={boardRef}
                className={styles.board}
                onMouseMove={handleDragMove}
                onMouseUp={handleDragEnd}
                onMouseLeave={handleDragEnd}
                onTouchMove={handleDragMove}
                onTouchEnd={handleDragEnd}
            >
                {/* 拖拽箭头 */}
                {dragArrow && dragArrow.distance > 10 && (
                    <svg className={styles.dragArrow}>
                        <defs>
                            <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style={{ stopColor: '#ffd700', stopOpacity: 0.9 }} />
                                <stop offset="100%" style={{ stopColor: '#ff6b9d', stopOpacity: 0.9 }} />
                            </linearGradient>
                            <filter id="arrowGlow">
                                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                                <feMerge>
                                    <feMergeNode in="coloredBlur" />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                        </defs>

                        {/* 箭头主体线条 */}
                        <line
                            x1={dragArrow.x1}
                            y1={dragArrow.y1}
                            x2={dragArrow.x2}
                            y2={dragArrow.y2}
                            stroke="url(#arrowGradient)"
                            strokeWidth="6"
                            strokeLinecap="round"
                            filter="url(#arrowGlow)"
                            className={styles.arrowLine}
                        />

                        {/* 箭头头部 */}
                        <polygon
                            points={`
                        ${dragArrow.x2},${dragArrow.y2}
                        ${dragArrow.x2 - 15 * Math.cos((dragArrow.angle - 25) * Math.PI / 180)},${dragArrow.y2 - 15 * Math.sin((dragArrow.angle - 25) * Math.PI / 180)}
                        ${dragArrow.x2 - 15 * Math.cos((dragArrow.angle + 25) * Math.PI / 180)},${dragArrow.y2 - 15 * Math.sin((dragArrow.angle + 25) * Math.PI / 180)}
                      `}
                            fill="url(#arrowGradient)"
                            filter="url(#arrowGlow)"
                            className={styles.arrowHead}
                        />
                    </svg>
                )}

                {board.map((row, rowIndex) => (
                    <div key={rowIndex} className={styles.row}>
                        {row.map((animal, colIndex) => {
                            const isExploding = explodingCells.has(`${rowIndex}-${colIndex}`);
                            const isAnimating = animatingCells.has(`${rowIndex}-${colIndex}`);
                            const isDragging = dragStart?.row === rowIndex && dragStart?.col === colIndex;
                            const isDragTarget = dragCurrent?.row === rowIndex && dragCurrent?.col === colIndex && !isDragging;

                            return (
                                <div
                                    key={`${rowIndex}-${colIndex}`}
                                    className={`${styles.cell} ${isDragging ? styles.dragging : ''} ${isDragTarget ? styles.dragTarget : ''} ${isExploding ? styles.exploding : ''} ${isAnimating ? styles.matched : ''} ${selectedPowerUp ? styles.powerUpMode : ''}`}
                                    onMouseDown={handleDragStart(rowIndex, colIndex)}
                                    onTouchStart={handleDragStart(rowIndex, colIndex)}
                                >
                                    {animal && (
                                        <div className={`${styles.animal} ${styles[animal]}`}>
                                            <div className={styles.animalEmoji}>
                                                {animal === 'dog' && '🐶'}
                                                {animal === 'cat' && '🐱'}
                                                {animal === 'rabbit' && '🐰'}
                                                {animal === 'bear' && '🐻'}
                                                {animal === 'pig' && '🐷'}
                                                {animal === 'bird' && '🐦'}
                                            </div>
                                        </div>
                                    )}
                                    {isExploding && (
                                        <div className={styles.explosion}>
                                            💥
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}
