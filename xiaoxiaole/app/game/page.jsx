'use client';

import { useState } from 'react';
import GameBoard from '@/components/GameBoard';
import styles from './game.module.css';

export default function GamePage() {
    const [gameState, setGameState] = useState('menu'); // 'menu', 'playing', 'gameover'
    const [playerName, setPlayerName] = useState('');
    const [isGuest, setIsGuest] = useState(false);
    const [finalScore, setFinalScore] = useState(0);
    const [currentScore, setCurrentScore] = useState(0);

    const handleStartGame = (guest = false) => {
        if (!guest && !playerName.trim()) {
            alert('请输入玩家名称！');
            return;
        }

        setIsGuest(guest);
        setGameState('playing');
        setFinalScore(0);
        setCurrentScore(0);

        // 如果是游客模式，保存到 localStorage
        if (guest) {
            setPlayerName('游客');
        } else {
            localStorage.setItem('playerName', playerName);
        }
    };

    const handleGameOver = (score) => {
        setFinalScore(score);
        setGameState('gameover');

        // 保存分数到 localStorage（游客模式）
        if (isGuest) {
            const guestScores = JSON.parse(localStorage.getItem('guestScores') || '[]');
            guestScores.push({
                name: '游客',
                score: score,
                date: new Date().toISOString()
            });
            // 只保留前10个最高分
            guestScores.sort((a, b) => b.score - a.score);
            localStorage.setItem('guestScores', JSON.stringify(guestScores.slice(0, 10)));
        }
    };

    const handleBackToMenu = () => {
        setGameState('menu');
        setPlayerName('');
    };

    const handlePlayAgain = () => {
        setGameState('playing');
        setCurrentScore(0);
    };

    return (
        <main className={styles.main}>
            {gameState === 'menu' && (
                <div className={styles.menu}>
                    <h1 className={styles.title}>🍬 消消乐</h1>
                    <p className={styles.subtitle}>Match 3 Game</p>

                    <div className={styles.menuContent}>
                        <div className={styles.inputGroup}>
                            <label htmlFor="playerName" className={styles.label}>
                                玩家名称
                            </label>
                            <input
                                id="playerName"
                                type="text"
                                className={styles.input}
                                placeholder="请输入你的名字"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleStartGame(false)}
                            />
                        </div>

                        <div className={styles.buttonGroup}>
                            <button
                                className={styles.primaryButton}
                                onClick={() => handleStartGame(false)}
                            >
                                开始游戏
                            </button>

                            <button
                                className={styles.secondaryButton}
                                onClick={() => handleStartGame(true)}
                            >
                                游客模式
                            </button>
                        </div>

                        <div className={styles.instructions}>
                            <h3>📖 游戏规则</h3>
                            <ul>
                                <li>点击相邻的两个糖果进行交换</li>
                                <li>连成3个或更多相同颜色即可消除</li>
                                <li>每次交换消耗1步，共30步</li>
                                <li>消除越多分数越高！</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {gameState === 'playing' && (
                <div className={styles.gameContainer}>
                    <div className={styles.header}>
                        <h2 className={styles.playerName}>
                            👤 {playerName}
                        </h2>
                        <button
                            className={styles.backButton}
                            onClick={handleBackToMenu}
                        >
                            返回主菜单
                        </button>
                    </div>

                    <GameBoard
                        onScoreChange={setCurrentScore}
                        onGameOver={handleGameOver}
                    />
                </div>
            )}

            {gameState === 'gameover' && (
                <div className={styles.gameOver}>
                    <h1 className={styles.gameOverTitle}>🎉 游戏结束</h1>

                    <div className={styles.finalScoreCard}>
                        <span className={styles.finalScoreLabel}>最终得分</span>
                        <span className={styles.finalScoreValue}>{finalScore}</span>
                    </div>

                    <div className={styles.playerInfo}>
                        <p>玩家：{playerName}</p>
                        {isGuest && <p className={styles.guestNotice}>💡 注册账号可保存成绩到排行榜</p>}
                    </div>

                    <div className={styles.buttonGroup}>
                        <button
                            className={styles.primaryButton}
                            onClick={handlePlayAgain}
                        >
                            再玩一次
                        </button>

                        <button
                            className={styles.secondaryButton}
                            onClick={handleBackToMenu}
                        >
                            返回主菜单
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}
