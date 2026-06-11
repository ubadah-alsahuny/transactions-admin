import styles from '@/styles/ui/modal.module.css';

type ConfirmationModalProps = {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onClose: () => void;
    loading?: boolean;
    variant?: 'default' | 'danger';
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
}: ConfirmationModalProps) {

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>

            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

                <h2>
                    {title}
                </h2>

                <p>
                    {description}
                </p>

                <div className={styles.actions}>

                    <button
                        className={styles.cancel_btn}
                        onClick={onClose}
                        disabled={loading}
                    >
                        {cancelText}
                    </button>

                    <button
                        className={`${styles.confirm_btn} ${variant === 'danger' ? styles.danger_btn : ''}`}
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? 'جاري التنفيذ...' : confirmText}
                    </button>

                </div>

            </div>

        </div>
    );
}