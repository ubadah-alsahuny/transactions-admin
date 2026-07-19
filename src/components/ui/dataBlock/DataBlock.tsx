import styles from '@/styles/ui/dataBlock/dataBlock.module.css';

type Props = {
    title?: string;
    data?: Record<string, unknown> | null;
    emptyText?: string;
};

function splitDynamicKey(key: string) {
    if (key.includes(' ')) {
        return { prefix: null as string | null, label: key };
    }

    const patterns: RegExp[] = [
        /^([A-Z]{1,4}\d{1,4})([A-Za-z].*)$/,
        /^(\d{1,4})([A-Za-z].*)$/,
        /^([A-Z]{2,4})([A-Za-z].*)$/,
    ];

    for (const pattern of patterns) {
        const match = pattern.exec(key);
        if (!match) continue;

        const label = match[2].replace(
            /([a-z])([A-Z])/g,
            '$1 $2'
        );

        return { prefix: match[1], label };
    }

    return { prefix: null as string | null, label: key };
}

function formatValue(value: unknown) {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return String(value);
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    try {
        return JSON.stringify(value);
    } catch {
        return String(value);
    }
}

export function DataBlock({
    title,
    data,
    emptyText = 'لا يوجد بيانات',
}: Props) {
    const entries = data ? Object.entries(data) : [];

    return (
        <section className={styles.block}>
            {title ? (
                <div className={styles.header}>
                    <h4>{title}</h4>
                </div>
            ) : null}

            {entries.length === 0 ? (
                <div className={styles.empty}>
                    {emptyText}
                </div>
            ) : (
                <div className={styles.grid}>
                    {entries.map(([key, value]) => {
                        const { prefix, label } = splitDynamicKey(key);
                        return (
                            <div key={key} className={styles.item}>
                                <div className={styles.keyRow}>
                                    {prefix ? (
                                        <span className={styles.prefix}>
                                            {prefix}
                                        </span>
                                    ) : null}
                                    <span className={styles.key}>
                                        {label}
                                    </span>
                                </div>
                                <div className={styles.value}>
                                    {formatValue(value)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
