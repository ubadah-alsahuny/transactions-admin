import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
    MdGroupOff,
    MdCheckBox,
    MdCheckBoxOutlineBlank,
    MdWorkspaces,
} from 'react-icons/md';

import styles from '@/styles/admin/unemployedEmployees.module.css';

import { SelectableTable } from '@/components/ui/table/SelectableTable';
import { Pagination } from '@/components/ui/table/Pagination';
import { InstitutionSelect } from '@/components/ui/institutionSelect/InstitutionSelect';
import { InvalidationCards } from '@/components/ui/invalidationCards/InvalidationCards';
import { ConfirmationModal } from '@/components/ui/modal/ConfirmationModal';

import type { Institution } from '@/services/institutions.service';

import {
    listUnemployedEmployees,
    reassignEmployees,
    type UnemployedEmployee,
    type ReassignInvalidation,
} from '@/services/unemployedEmployees.service';

const PAGE_SIZE = 30;

const roleMap: Record<string, string> = {
    employee: 'موظف',
    manager: 'مدير',
    co_manager: 'مدير مساعد',
};

function formatDate(value: string | null) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('ar-SY');
}

export default function UnemployedEmployees() {

    const [employees, setEmployees] = useState<UnemployedEmployee[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [selectionMode, setSelectionMode] = useState(false);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null);

    const [showConfirm, setShowConfirm] = useState(false);
    const [reassigning, setReassigning] = useState(false);
    const [invalidations, setInvalidations] = useState<ReassignInvalidation[]>([]);
    const [draftInstitution, setDraftInstitution] = useState<Institution | null>(null);

    const fetchEmployees = useCallback(async (targetPage: number) => {
        try {
            setLoading(true);
            const res = await listUnemployedEmployees(targetPage, PAGE_SIZE);
            setEmployees(res.data.items || []);
            setTotal(res.data.pagination?.total ?? 0);
            setTotalPages(res.data.pagination?.totalPages ?? 1);
            return res.data;
        } catch {
            toast.error('فشل تحميل قائمة الموظفين المفرج عنهم');
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let ignore = false;

        async function load() {
            const res = await fetchEmployees(page);
            if (ignore) return;
            if (
                res &&
                res.pagination &&
                res.pagination.totalPages >= 1 &&
                page > res.pagination.totalPages
            ) {
                setPage(res.pagination.totalPages);
            }
        }

        load();

        return () => {
            ignore = true;
        };
    }, [page, fetchEmployees]);

    const handlePageChange = (targetPage: number) => {
        setPage(targetPage);
        setSelected(new Set());
    };

    const toggleSelectionMode = () => {
        setSelectionMode((prev) => !prev);
        setInvalidations([]);
    };

    const toggleId = (id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const dragSelect = (id: string) => {
        setSelected((prev) => {
            if (prev.has(id)) return prev;
            const next = new Set(prev);
            next.add(id);
            return next;
        });
    };

    const openConfirm = () => {
        if (selected.size === 0 || !selectedInstitution) return;
        setDraftInstitution(selectedInstitution);
        setInvalidations([]);
        setShowConfirm(true);
    };

    const handleConfirm = async () => {
        if (!draftInstitution) return;
        try {
            setReassigning(true);
            const res = await reassignEmployees(
                draftInstitution.id,
                Array.from(selected)
            );
            toast.success(res.data?.message || 'تمت إعادة التعيين بنجاح');
            setShowConfirm(false);
            setSelected(new Set());
            setInvalidations([]);
            await fetchEmployees(page);
        } catch (err: any) {
            const data = err?.response?.data;
            setShowConfirm(false);
            if (
                err?.response?.status === 422 &&
                Array.isArray(data?.invalidations)
            ) {
                setInvalidations(data.invalidations);
            } else {
                toast.error(data?.error || 'فشلت عملية إعادة التعيين');
            }
        } finally {
            setReassigning(false);
        }
    };

    return (
        <>
            <div className={styles.page_container}>

                <div className={styles.page_header}>
                    <div>
                        <h1>
                            الموظفون المفرج عنهم
                        </h1>
                        <p>
                            قائمة الموظفين غير المرتبطين بأي مؤسسة وإمكانية إعادة تعيينهم
                        </p>
                    </div>

                    <div className={styles.header_icon}>
                        <MdGroupOff size={22}/>
                    </div>
                </div>

                <div className={styles.controls_card}>
                    <div className={styles.topbar}>

                        <button
                            className={
                                selectionMode
                                    ? styles.select_btn_active
                                    : styles.select_btn
                            }
                            onClick={toggleSelectionMode}
                        >
                            {selectionMode
                                ? <MdCheckBox size={18}/>
                                : <MdCheckBoxOutlineBlank size={18}/>}
                            <span>
                                {selectionMode ? 'إيقاف تحديد الموظفين' : 'تحديد الموظفين'}
                            </span>
                        </button>

                        <InstitutionSelect
                            selected={selectedInstitution}
                            onChange={setSelectedInstitution}
                        />

                    </div>

                    <div className={styles.toolbar}>

                        <span className={styles.countInfo}>
                            {total > 0
                                ? `إجمالي الموظفين: ${total}`
                                : 'لا يوجد موظفون مفرج عنهم بعد'}
                        </span>

                        {selectionMode || selected.size > 0 ? (
                            <div className={styles.toolbar_actions}>
                                <span className={styles.selected_count}>
                                    تم تحديد {selected.size} موظف
                                </span>

                                <button
                                    className={styles.reassign_btn}
                                    onClick={openConfirm}
                                    disabled={selected.size === 0 || !selectedInstitution}
                                >
                                    <MdWorkspaces size={16}/>
                                    إعادة تعيين إلى المؤسسة
                                </button>

                                <button
                                    className={styles.clear_btn}
                                    onClick={() => setSelected(new Set())}
                                    disabled={selected.size === 0}
                                >
                                    مسح التحديد
                                </button>
                            </div>
                        ) : null}

                    </div>
                </div>

                {invalidations.length > 0 ? (
                    <InvalidationCards invalidations={invalidations}/>
                ) : null}

                <div className={styles.table_card}>

                    <div className={styles.table_wrapper}>
                        <SelectableTable
                            headers={[
                                'الموظف',
                                'البريد الإلكتروني',
                                'الدور',
                                'تاريخ التعيين',
                                'آخر مؤسسة',
                            ]}
                            data={employees}
                            getId={(item) => item.user_id}
                            getKey={(item) => item.user_id}
                            selectable={selectionMode}
                            selected={selected}
                            onToggle={toggleId}
                            onDragSelect={dragSelect}
                            renderRow={(item) => (
                                <>
                                    <td className={styles.name_cell}>
                                        {item.full_name}
                                    </td>
                                    <td className={styles.muted_cell}>
                                        {item.email || '—'}
                                    </td>
                                    <td>
                                        <span className={styles.role_badge}>
                                            {roleMap[item.role ?? ''] || item.role || '—'}
                                        </span>
                                    </td>
                                    <td className={styles.muted_cell}>
                                        {formatDate(item.hired_at)}
                                    </td>
                                    <td className={styles.muted_cell}>
                                        {item.last_institution_name || '—'}
                                    </td>
                                </>
                            )}
                        />

                        {loading ? (
                            <div className={styles.empty_state}>
                                جاري التحميل...
                            </div>
                        ) : employees.length === 0 ? (
                            <div className={styles.empty_state}>
                                لا يوجد موظفون مفرج عنهم حالياً
                            </div>
                        ) : null}
                    </div>

                    <div className={styles.pagination_row}>
                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </div>

                </div>

            </div>

            <ConfirmationModal
                isOpen={showConfirm}
                title="إعادة تعيين الموظفين"
                description={`هل أنت متأكد من إعادة تعيين ${selected.size} موظف إلى "${draftInstitution?.name}"؟`}
                confirmText="إعادة التعيين"
                cancelText="إلغاء"
                loading={reassigning}
                onClose={() => setShowConfirm(false)}
                onConfirm={handleConfirm}
            />
        </>
    );
}