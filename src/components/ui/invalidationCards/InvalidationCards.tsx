import { MdErrorOutline } from 'react-icons/md';

import styles from '@/styles/ui/invalidationCards/invalidationCards.module.css';

import type { ReassignInvalidation } from '@/services/unemployedEmployees.service';

interface InvalidationCardsProps {
    invalidations: ReassignInvalidation[];
}

export function InvalidationCards({ invalidations }: InvalidationCardsProps) {
    if (invalidations.length === 0) return null;

    return (
        <section className={styles.section}>
            <div className={styles.header}>
                <MdErrorOutline size={20} className={styles.headerIcon} />
                <div>
                    <h3>
                        تعذر إعادة تعيين بعض الموظفين
                    </h3>
                    <p>
                        مراجعة السبب لكل سجل من السجلات التالية
                    </p>
                </div>
            </div>

            <div className={styles.cards}>
                {invalidations.map((item, index) => (
                    <div
                        key={item.employeeId || index}
                        className={styles.card}
                    >
                        <div className={styles.cardTop}>
                            <span className={styles.codeBadge}>
                                {item.code}
                            </span>
                            <span className={styles.roleBadge}>
                                {item.role || 'بدون دور'}
                            </span>
                        </div>

                        <h4>
                            {item.fullName || 'موظف غير معروف'}
                        </h4>

                        <p className={styles.reason}>
                            {item.reason}
                        </p>

                        {item.currentInstitutionName ? (
                            <div className={styles.meta}>
                                المؤسسة الحالية:{' '}
                                <span>
                                    {item.currentInstitutionName}
                                </span>
                            </div>
                        ) : null}
                    </div>
                ))}
            </div>
        </section>
    );
}