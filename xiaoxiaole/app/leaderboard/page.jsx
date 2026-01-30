'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './leaderboard.module.css';

export default function LeaderboardPage() {
    const [scores, setScores] = useState([]);

    useEffect(() => {
        // 从 localStorage 加载游客分数
        const guestScores = JSON.parse(localStorage.getItem('guestScores') || '[]');
        setScores(guestScores);
    }, []);

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <h1 className={styles.title}>🏆 排行榜</h1>
                <p className={styles.subtitle}>Top Scores</p>

                <div className={styles.leaderboard}>
                    {scores.length === 0 ? (
                        <div className={styles.emptyState}>
                            <p className={styles.emptyText}>暂无记录</p>
                            <p className={styles.emptyHint}>开始游戏创建你的第一条记录！</p>
                        </div>
                    ) : (
                        <div className={styles.scoreList}>
                            {scores.map((entry, index) => (
                                <div
                                    key={index}
                                    className={`${styles.scoreItem} ${index < 3 ? styles[`rank${index + 1}`] : ''}`}
                                >
                                    <div className={styles.rank}>
                                        {index === 0 && '🥇'}
                                        {index === 1 && '🥈'}
                                        {index === 2 && '🥉'}
                                        {index > 2 && `#${index + 1}`}
                                    </div>
                                    <div className={styles.playerInfo}>
                                        <span className={styles.playerName}>{entry.name}</span>
                                        <span className={styles.date}>
                                            {new Date(entry.date).toLocaleDateString('zh-CN')}
                                        </span>
                                    </div>
                                    <div className={styles.score}>{entry.score}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.actions}>
                    <Link href="/game">
                        <button className={styles.primaryButton}>
                            开始游戏
                        </button>
                    </Link>
                    <Link href="/">
                        <button className={styles.secondaryButton}>
                            返回首页
                        </button>
                    </Link>
                </div>
            </div>
        </main>
    );
}
