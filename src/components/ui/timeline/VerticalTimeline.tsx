import styles from '@/styles/ui/timeline/verticalTimeline.module.css';
import type React from 'react';

export type VerticalTimelineItem = {
    id: string;
    marker?: string | number;
    header: React.ReactNode;
    body?: React.ReactNode;
    footer?: React.ReactNode;
    lineState?: 'normal' | 'broken';
    markerState?: 'normal' | 'broken';
};

type Props = {
    items: VerticalTimelineItem[];
};

export function VerticalTimeline({ items }: Props) {
    return (
        <div className={styles.timeline}>
            {items.map((item, idx) => (
                <div
                    key={item.id}
                    className={styles.item}
                    data-last={idx === items.length - 1}
                    data-line-state={item.lineState ?? 'normal'}
                    data-marker-state={item.markerState ?? 'normal'}
                >
                    <div className={styles.markerCol}>
                        <div className={styles.marker}>
                            {item.marker}
                        </div>
                        <div className={styles.line} />
                    </div>

                    <div className={styles.content}>
                        <div className={styles.header}>
                            {item.header}
                        </div>
                        {item.body ? (
                            <div className={styles.body}>
                                {item.body}
                            </div>
                        ) : null}
                        {item.footer ? (
                            <div className={styles.footer}>
                                {item.footer}
                            </div>
                        ) : null}
                    </div>
                </div>
            ))}
        </div>
    );
}
