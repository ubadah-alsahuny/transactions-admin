import { useState, useEffect } from 'react';
import styles from '@/styles/ui/modal.module.css';

type ConfirmationModalProps = {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: (reason?: string) => void;
    onClose: () => void;
    loading?: boolean;
    variant?: 'default' | 'danger';

    showReasonInput?: boolean;
};

export function ConfirmationModal({

    isOpen,

    title,

    description,

    confirmText = 'تأكيد',

    cancelText = 'إلغاء',

    onConfirm,

    onClose,

    loading = false,

    variant = 'default',

    showReasonInput = false,

}: ConfirmationModalProps) {

    const [reason, setReason] = useState('');

    useEffect(() => {
        if (isOpen) {
            setReason('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (

        <div
            className={styles.overlay}
            onClick={onClose}
        >

            <div
                className={styles.modal}
                onClick={(e) => e.stopPropagation()}
            >

                <h2>
                    {title}
                </h2>

                <p>
                    {description}
                </p>

                {
                    showReasonInput && (

                        <textarea

                            className={styles.reason_input}

                            placeholder="اكتب سبب الرفض (اختياري)..."

                            value={reason}

                            onChange={(e) =>
                                setReason(e.target.value)
                            }

                            rows={5}

                        />

                    )
                }

                <div className={styles.actions}>

                    <button
                        className={styles.cancel_btn}
                        onClick={onClose}
                        disabled={loading}
                    >
                        {cancelText}
                    </button>

                    <button

                        className={`${styles.confirm_btn} ${
                            variant === 'danger'
                                ? styles.danger_btn
                                : ''
                        }`}

                        onClick={() => onConfirm(reason)}

                        disabled={loading}

                    >
                        {
                            loading
                                ? 'جاري التنفيذ...'
                                : confirmText
                        }
                    </button>

                </div>

            </div>

        </div>

    );
}