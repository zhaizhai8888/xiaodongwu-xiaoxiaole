import Link from 'next/link'
import styles from './page.module.css'

export default function Home() {
    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <h1 className={styles.title}>🍬 消消乐游戏</h1>
                <p className={styles.subtitle}>Match 3 Game</p>

                <div className={styles.buttonGroup}>
                    <Link href="/game">
                        <button className={styles.primaryButton}>
                            开始游戏
                        </button>
                    </Link>
                    <Link href="/leaderboard">
                        <button className={styles.secondaryButton}>
                            查看排行榜
                        </button>
                    </Link>
                </div>
            </div>
        </main>
    )
}
