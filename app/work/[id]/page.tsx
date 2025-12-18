import React from 'react';
import { getWorkById, works } from '@/lib/data';
import styles from './page.module.css';

export async function generateStaticParams() {
    return works.map((work) => ({
        id: work.id,
    }));
}

export default async function WorkDetail(props: { params: { id: string } }) {
    const params = props.params;
    // params.id comes from the folder name [id]
    const id = params.id;
    const work = getWorkById(id);

    if (!work) {
        return (
            <div className={styles.container}>
                <h1 className={styles.title}>Work not found</h1>
                <p className={styles.description}>
                    The project you are looking for does not exist.
                </p>
                <a href="/" className={styles.backButton}>Back to Home</a>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.hero}>
                {/* Using standard img tag for simplicity with external URLs, 
            Next/Image requires config for external domains */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={work.imageUrl}
                    alt={work.title}
                    className={styles.heroImage}
                />
            </div>

            <header className={styles.header}>
                <h1 className={styles.title}>{work.title}</h1>
                <div className={styles.meta}>
                    <span>By {work.studentName}</span>
                    <span>•</span>
                    <span>{work.year}</span>
                </div>
            </header>

            <section className={styles.description}>
                <p>{work.description}</p>
            </section>

            <a href="/" className={styles.backButton}>← Back to List</a>
        </div>
    );
}
