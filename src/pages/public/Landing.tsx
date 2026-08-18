import styles from '@/styles/public/landing.module.css';

import SyrianLogo from '@/assets/images/svg/Syrian_Government_Logo.svg';

import {
    MdAccountBalance,
    MdArrowForward,
    MdDescription,
    MdSecurity,
    MdBusinessCenter,
} from 'react-icons/md';

import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

import { FaMoon } from 'react-icons/fa';
import { AiFillSun } from 'react-icons/ai';

import { toggleTheme } from '@/theme/theme';

export default function LandingPage() {

    const navigate = useNavigate();

    const [theme, setTheme] = useState(
        localStorage.getItem('theme')
        ?? 'light-theme'
    );

    const handleToggleTheme = () => {

        toggleTheme();

        setTheme((prev) =>
            prev === 'dark-theme'
                ? 'light-theme'
                : 'dark-theme'
        );
    };

    return (
        <div className={styles.page}>

            {/* Navbar */}
            <header className={styles.navbar}>

                <div className={styles.logo_section}>
                    <img
                        src={SyrianLogo}
                        alt="Government"
                    />

                    <div>
                        <h2>
                            الحكومة السورية الرقمية
                        </h2>

                        <p>
                            منصة إدارة المعاملات الحكومية
                        </p>
                    </div>
                </div>

                <div className={styles.nav_actions}>

                    <button
                        className={styles.theme_btn}
                        onClick={handleToggleTheme}
                    >
                        {theme === 'dark-theme'
                            ?
                            <AiFillSun size={20}/>
                            :
                            <FaMoon size={18}/>
                        }
                    </button>

                    <button
                        className={styles.login_btn}
                        onClick={() => navigate('/login')}
                    >
                        تسجيل الدخول
                    </button>

                </div>

            </header>

            {/* Hero */}
            <section className={styles.hero}>

                <div className={styles.hero_content}>

                    <span className={styles.badge}>
                        منصة حكومية حديثة
                    </span>

                    <h1>
                        أتمتة المعاملات الحكومية
                        للمؤسسات السورية
                    </h1>

                    <p>
                        منصة رقمية حديثة تساعد الوزارات
                        والمؤسسات الحكومية السورية على
                        إدارة المعاملات إلكترونياً
                        بطريقة آمنة ومنظمة.
                    </p>

                    <button
                        className={styles.primary_btn}
                        onClick={() =>
                            navigate('/register')
                        }
                    >
                        تسجيل مؤسسة حكومية
                        <MdArrowForward />
                    </button>

                </div>

                <div className={styles.hero_card}>

                    <MdAccountBalance size={90} />

                    <h3>
                        تسجيل وزارة جديدة
                    </h3>

                    <p>
                        قم بإرسال طلب انضمام
                        للمنصة ليتم مراجعته
                        من قبل الإدارة المركزية.
                    </p>

                </div>

            </section>

            {/* About */}
            <section className={styles.section}>

                <div className={styles.section_title}>
                    <h2>
                        ما هي منصة المعاملات الحكومية؟
                    </h2>

                    <p>
                        نظام حكومي رقمي متكامل
                    </p>
                </div>

                <div className={styles.cards_grid}>

                    <div className={styles.info_card}>
                        <MdDescription size={34}/>
                        <h3>
                            أتمتة المعاملات
                        </h3>
                        <p>
                            تحويل المعاملات الورقية
                            إلى نظام إلكتروني متكامل.
                        </p>
                    </div>

                    <div className={styles.info_card}>
                        <MdSecurity size={34}/>
                        <h3>
                            أمان مرتفع
                        </h3>
                        <p>
                            حماية البيانات الحكومية
                            باستخدام الصلاحيات الهرمية.
                        </p>
                    </div>

                    <div className={styles.info_card}>
                        <MdBusinessCenter size={34}/>
                        <h3>
                            إدارة مؤسسات
                        </h3>
                        <p>
                            إمكانية إدارة الوزارات
                            والمؤسسات بشكل مركزي.
                        </p>
                    </div>

                </div>

            </section>

            {/* Workflow */}
            <section className={styles.workflow_section}>

                <div className={styles.section_title}>
                    <h2>
                        كيف تعمل المنصة؟
                    </h2>
                </div>

                <div className={styles.steps}>

                    {[
                        'تسجيل المؤسسة',
                        'مراجعة الطلب',
                        'قبول المؤسسة',
                        'إنشاء الحسابات',
                        'بدء المعاملات'
                    ].map((step, index) => (
                        <div
                            key={index}
                            className={styles.step_card}
                        >
                            <span>
                                {index + 1}
                            </span>

                            <h4>
                                {step}
                            </h4>
                        </div>
                    ))}

                </div>

            </section>

            {/* Preview Form - مثال بيانات التسجيل */}
            <section className={styles.preview_section}>

                <div className={styles.section_title}>
                    <h2>
                        مثال عن بيانات التسجيل
                    </h2>
                    <p>
                        البيانات المطلوبة لتسجيل مؤسسة حكومية جديدة
                    </p>
                </div>

                <div className={styles.preview_form}>

                    <div className={styles.preview_field}>
                        <label>اسم الوزارة أو المؤسسة</label>
                        <input
                            disabled
                            value="وزارة النقل"
                        />
                    </div>

                    <div className={styles.preview_field}>
                        <label>الرمز الحكومي</label>
                        <input
                            disabled
                            value="SYR-TRANS-001"
                        />
                    </div>

                    <div className={styles.preview_field}>
                        <label>البريد الإلكتروني الرسمي</label>
                        <input
                            disabled
                            value="transport@gov.sy"
                        />
                    </div>

                    <div className={styles.preview_field}>
                        <label>وصف كامل عن المؤسسة وعملها</label>
                        <textarea
                            disabled
                            value="وزارة مسؤولة عن تنظيم وإدارة قطاع النقل البري والجوي والبحري في الجمهورية العربية السورية، وتعمل على تطوير البنية التحتية لشبكات الطرق والمواصلات العامة."
                        />
                    </div>

                    <div className={styles.preview_field}>
                        <label>شعار المؤسسة</label>
                        <div className={styles.preview_docs}>
                            <span>🖼️ شعار وزارة النقل.svg</span>
                        </div>
                    </div>

                    <div className={styles.preview_field}>
                        <label>صور الوثائق الرسمية أو الكتاب التنفيذي</label>
                        <div className={styles.preview_docs}>
                            <span>📄 وثيقة رسمية 1.jpg</span>
                            <span>📄 وثيقة رسمية 2.jpg</span>
                            <span>📄 الكتاب التنفيذي.jpg</span>
                        </div>
                    </div>

                </div>

            </section>

            {/* CTA */}
            <section className={styles.cta_section}>

                <h2>
                    ابدأ رحلة التحول الرقمي
                </h2>

                <p>
                    قم بإرسال طلب إنشاء
                    مؤسسة حكومية جديدة
                </p>

                <button
                    className={styles.register_btn}
                    onClick={() =>
                        navigate('/register')
                    }
                >
                    تسجيل مؤسسة حكومية جديدة
                </button>

            </section>

            {/* Footer */}
            <footer className={styles.footer}>

                <p>
                    © منصة المعاملات الحكومية السورية
                </p>

                <span>
                    كلية الهندسة المعلوماتية —
                    جامعة حلب
                </span>

            </footer>

        </div>
    );
}