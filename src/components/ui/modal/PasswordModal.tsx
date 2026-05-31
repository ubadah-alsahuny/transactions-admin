// src/components/ui/modal/PasswordModal.tsx
import { useState } from 'react';
import styles from './PasswordModal.module.css';

type PasswordModalProps = {
    isOpen: boolean;
    title: string;
    onClose: () => void;
    onConfirm: (password: string, passwordConfirmation: string) => void;
    loading?: boolean;
};

export function PasswordModal({ isOpen, title, onClose, onConfirm, loading = false }: PasswordModalProps) {
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!password) {
            setError('يرجى إدخال كلمة المرور الجديدة');
            return;
        }
        if (password !== passwordConfirmation) {
            setError('كلمة المرور غير متطابقة');
            return;
        }

        onConfirm(password, passwordConfirmation);
    };

    const handleClose = () => {
        setPassword('');
        setPasswordConfirmation('');
        setError('');
        onClose();
    };

    return (
        <div className={styles.overlay} onClick={handleClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2>{title}</h2>

                <form onSubmit={handleSubmit}>
                    <div className={styles.input_group}>
                        <label>كلمة المرور الجديدة</label>
                        <input
                            type="password"
                            placeholder="أدخل كلمة المرور الجديدة"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className={styles.input_group}>
                        <label>تأكيد كلمة المرور</label>
                        <input
                            type="password"
                            placeholder="أعد إدخال كلمة المرور"
                            value={passwordConfirmation}
                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                        />
                    </div>

                    {error && <p className={styles.error}>{error}</p>}

                    <div className={styles.actions}>
                        <button type="button" onClick={handleClose} className={styles.cancel_btn}>
                            إلغاء
                        </button>
                        <button type="submit" className={styles.confirm_btn} disabled={loading}>
                            {loading ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}