import styles from '@/styles/navigation/header_and_footer.module.css';

export function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.footer_container}>
                <h4>
                    © Syrian Transactions Platform
                </h4>

                <h5>
                    تم التطوير بواسطة طلاب كلية الهندسة المعلوماتية - جامعة حلب
                </h5>
            </div>
        </footer>
    );
}