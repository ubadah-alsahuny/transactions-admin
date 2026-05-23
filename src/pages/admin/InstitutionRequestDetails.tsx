import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from '@/styles/admin/institutionRequestDetails.module.css';

import {
    MdBusiness,
    MdDescription,
    MdCalendarMonth,
    MdCheckCircle,
    MdCancel,
} from 'react-icons/md';

import { getRequestDetails, approveRequest, rejectRequest } from '@/services/institutionRequests.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';

type RequestData = {
    id: string;
    name: string;
    description?: string;
    status: string;
    paragraph_photos?: { photos: string[] };
    created_at: string;
};

export default function InstitutionRequestDetails() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [request, setRequest] = useState<RequestData | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        let ignore = false;

        async function fetchDetails() {
            try {
                setLoading(true);
                const res = await getRequestDetails(id!);
                if (ignore) return;
                setRequest(res.data);
            } catch {
                if (!ignore) {
                    alert('فشل تحميل تفاصيل الطلب');
                    navigate('/admin/institution-requests');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        if (id) fetchDetails();

        return () => {
            ignore = true;
        };
    }, [id]);

    async function handleApprove() {
        if (!request) return;
        setActionLoading(true);
        try {
            await approveRequest(request.id);
            alert('تم قبول الطلب بنجاح');
            navigate('/admin/institution-requests');
        } catch (err: any) {
            alert(err?.response?.data?.error || 'فشل قبول الطلب');
        } finally {
            setActionLoading(false);
        }
    }

    async function handleReject() {
        if (!request) return;
        setActionLoading(true);
        try {
            await rejectRequest(request.id);
            alert('تم رفض الطلب');
            navigate('/admin/institution-requests');
        } catch (err: any) {
            alert(err?.response?.data?.error || 'فشل رفض الطلب');
        } finally {
            setActionLoading(false);
        }
    }

    if (loading) {
        return (
            <div className={styles.page_container} style={{ textAlign: 'center', padding: '3rem' }}>
                جاري التحميل...
            </div>
        );
    }

    if (!request) return null;

    return (
        <div className={styles.page_container}>

            {/* Header */}
            <div className={styles.page_header}>
                <div>
                    <h1>
                        تفاصيل طلب المؤسسة
                    </h1>

                    <p>
                        مراجعة طلب الانضمام إلى منصة المعاملات الحكومية
                    </p>
                </div>

                <span className={styles.status_badge}>
                    {mapInstitutionStatus(request.status)}
                </span>
            </div>

            <div className={styles.content_grid}>

                {/* Details */}
                <div className={styles.details_card}>

                    <div className={styles.card_header}>
                        <h2>
                            معلومات المؤسسة
                        </h2>
                    </div>

                    <div className={styles.info_grid}>

                        <div className={styles.info_item}>
                            <MdBusiness size={22}/>
                            <div>
                                <p>اسم المؤسسة</p>
                                <h4>{request.name}</h4>
                            </div>
                        </div>

                        {request.description && (
                            <div className={styles.info_item}>
                                <MdDescription size={22}/>
                                <div>
                                    <p>الوصف</p>
                                    <h4>{request.description}</h4>
                                </div>
                            </div>
                        )}

                        <div className={styles.info_item}>
                            <MdCalendarMonth size={22}/>
                            <div>
                                <p>تاريخ تقديم الطلب</p>
                                <h4>{new Date(request.created_at).toLocaleDateString('ar-SY')}</h4>
                            </div>
                        </div>

                    </div>

                    {/* Photos */}
                    {request.paragraph_photos?.photos && request.paragraph_photos.photos.length > 0 && (
                        <div className={styles.notes_section}>
                            <h3>الصور المرفقة</h3>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                                {request.paragraph_photos.photos.map((photo, idx) => (
                                    <img
                                        key={idx}
                                        src={`${import.meta.env.VITE_API_URL.replace('/api', '')}/${photo}`}
                                        alt={`صورة ${idx + 1}`}
                                        style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px' }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                {/* Actions */}
                <div className={styles.actions_card}>

                    <h3>
                        إجراءات الطلب
                    </h3>

                    <button
                        className={styles.approve_btn}
                        onClick={handleApprove}
                        disabled={actionLoading}
                    >
                        <MdCheckCircle size={20}/>
                        قبول الطلب
                    </button>

                    <button
                        className={styles.reject_btn}
                        onClick={handleReject}
                        disabled={actionLoading}
                    >
                        <MdCancel size={20}/>
                        رفض الطلب
                    </button>

                    {/* Timeline */}
                    <div className={styles.timeline}>

                        <h4>
                            سجل الطلب
                        </h4>

                        <div className={styles.timeline_item}>
                            <span></span>
                            <p>
                                تم إنشاء الطلب بتاريخ {new Date(request.created_at).toLocaleDateString('ar-SY')}
                            </p>
                        </div>

                        <div className={styles.timeline_item}>
                            <span></span>
                            <p>
                                الطلب بانتظار مراجعة الإدارة
                            </p>
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}