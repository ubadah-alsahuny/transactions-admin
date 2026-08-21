import { MdChevronRight, MdChevronLeft } from 'react-icons/md';
import styles from '@/styles/ui/table/pagination.module.css';

interface PaginationProps {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
    if (totalPages <= 1) return null;

    const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
    const sorted = Array.from(pages)
        .filter((p) => p >= 1 && p <= totalPages)
        .sort((a, b) => a - b);

    const items: (number | 'ellipsis')[] = [];
    let prev = 0;
    for (const p of sorted) {
        if (p - prev > 1) items.push('ellipsis');
        items.push(p);
        prev = p;
    }

    return (
        <div className={styles.pagination}>
            <button
                className={styles.pageBtn}
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
            >
                <MdChevronRight size={18} />
            </button>

            {items.map((item, index) =>
                item === 'ellipsis' ? (
                    <span key={`e-${index}`} className={styles.ellipsis}>
                        ...
                    </span>
                ) : (
                    <button
                        key={item}
                        className={`${styles.pageBtn} ${
                            item === page ? styles.activePage : ''
                        }`}
                        onClick={() => onPageChange(item)}
                    >
                        {item}
                    </button>
                )
            )}

            <button
                className={styles.pageBtn}
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
            >
                <MdChevronLeft size={18} />
            </button>

            <span className={styles.info}>
                صفحة {page} من {totalPages}
            </span>
        </div>
    );
}