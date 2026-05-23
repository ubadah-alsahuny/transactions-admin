import styles from '@/styles/ui/modal.module.css';

type ConfirmationModalProps = {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onClose: () => void;
};

export function ConfirmationModal({
    isOpen,
    title,
    description,
    confirmText = 'تأكيد',
    cancelText = 'إلغاء',
    onConfirm,
    onClose
}: ConfirmationModalProps) {

    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>

            <div className={styles.modal}>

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
                    >
                        {cancelText}
                    </button>

                    <button
                        className={styles.confirm_btn}
                        onClick={onConfirm}
                    >
                        {confirmText}
                    </button>

                </div>

            </div>

        </div>
    );
}