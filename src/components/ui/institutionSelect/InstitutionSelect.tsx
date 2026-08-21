import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    MdArrowDropDown,
    MdBusiness,
    MdCheck,
    MdGroups,
} from 'react-icons/md';

import styles from '@/styles/ui/institutionSelect/institutionSelect.module.css';

import { listInstitutions, type Institution } from '@/services/institutions.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';

interface InstitutionSelectProps {
    selected: Institution | null;
    onChange: (institution: Institution) => void;
    disabled?: boolean;
}

const PAGE_SIZE = 10;
const SCROLL_THRESHOLD = 60;

export function InstitutionSelect({
    selected,
    onChange,
    disabled = false,
}: InstitutionSelectProps) {

    const [open, setOpen] = useState(false);
    const [institutions, setInstitutions] = useState<Institution[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(false);
    const [error, setError] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const loadingMoreRef = useRef(false);

    const toggleOpen = () => {
        const next = !open;
        setOpen(next);
        if (next) {
            setLoading(true);
            setError(false);
            fetchFirstPage();
        }
    };

    const fetchFirstPage = useCallback(async () => {
        try {
            const res = await listInstitutions(undefined, 1, PAGE_SIZE);
            const items = res.data.items || [];
            setInstitutions(items);
            setPage(res.data.pagination?.page ?? 1);
            setHasMore(items.length > 0);
            setError(false);
        } catch {
            setError(true);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadMore = async () => {
        if (loadingMoreRef.current || !hasMore) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
        try {
            const nextPage = page + 1;
            const res = await listInstitutions(undefined, nextPage, PAGE_SIZE);
            const items = res.data.items || [];
            setInstitutions((prev) => [...prev, ...items]);
            setPage(res.data.pagination?.page ?? nextPage);
            if (items.length === 0) {
                setHasMore(false);
            }
            setError(false);
        } catch {
            setHasMore(false);
        } finally {
            loadingMoreRef.current = false;
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
        const el = event.currentTarget;
        if (
            el.scrollTop + el.clientHeight >= el.scrollHeight - SCROLL_THRESHOLD
        ) {
            loadMore();
        }
    };

    const selectInstitution = (institution: Institution) => {
        onChange(institution);
        setOpen(false);
    };

    return (
        <div
            ref={containerRef}
            className={styles.container}
            data-open={open}
        >
            <button
                type="button"
                className={`${styles.trigger} ${
                    selected ? styles.triggerActive : ''
                }`}
                onClick={toggleOpen}
                disabled={disabled}
            >
                <MdBusiness size={16} />
                <span className={styles.triggerLabel}>
                    {selected ? selected.name : 'اختر المؤسسة المستهدفة'}
                </span>
                <MdArrowDropDown
                    size={20}
                    className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
                />
            </button>

            {open ? (
                <div className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <span>المؤسسات</span>
                        <span className={styles.panelHint}>
                            <MdGroups size={13} />
                            {institutions.length} مؤسسة معروضة
                        </span>
                    </div>

                    {loading ? (
                        <div className={styles.stateMsg}>جاري التحميل...</div>
                    ) : error ? (
                        <div className={styles.stateMsg}>
                            تعذر تحميل المؤسسات
                        </div>
                    ) : institutions.length === 0 ? (
                        <div className={styles.stateMsg}>
                            لا توجد مؤسسات
                        </div>
                    ) : (
                        <>
                            <div
                                className={styles.tableScroll}
                                onScroll={handleScroll}
                            >
                                <table className={styles.subTable}>
                                    <thead>
                                    <tr>
                                        <th>المؤسسة</th>
                                        <th>الأقسام</th>
                                        <th>الحالة</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {institutions.map((institution) => {
                                        const isActive = selected?.id === institution.id;
                                        return (
                                            <tr
                                                key={institution.id}
                                                className={
                                                    isActive ? styles.rowActive : undefined
                                                }
                                                onClick={() =>
                                                    selectInstitution(institution)
                                                }
                                            >
                                                <td className={styles.nameCell}>
                                                    <span className={styles.nameText}>
                                                        {institution.name}
                                                    </span>
                                                    {isActive ? (
                                                        <MdCheck
                                                            size={15}
                                                            className={styles.rowCheck}
                                                        />
                                                    ) : null}
                                                </td>
                                                <td className={styles.sectionsCell}>
                                                    {institution.sections_count}
                                                </td>
                                                <td className={styles.statusCell}>
                                                    <span
                                                        className={`${styles.statusBadge} ${
                                                            institution.status === 'active'
                                                                ? styles.statusActive
                                                                : styles.statusPending
                                                        }`}
                                                    >
                                                        {mapInstitutionStatus(institution.status)}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>
                            </div>

                            <div className={styles.panelFooter}>
                                {loadingMore ? (
                                    <span className={styles.loadingMore}>
                                        جاري تحميل المزيد...
                                    </span>
                                ) : !hasMore ? (
                                    <span className={styles.endOfList}>
                                        تم عرض جميع المؤسسات
                                    </span>
                                ) : (
                                    <span className={styles.scrollHint}>
                                        مرّر للأسفل لعرض المزيد
                                    </span>
                                )}
                            </div>
                        </>
                    )}
                </div>
            ) : null}
        </div>
    );
}