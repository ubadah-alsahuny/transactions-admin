import styles from '@/styles/auth/login.module.css';

import SyrianLogo from '@/assets/images/svg/Syrian_Government_Logo.svg';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { FaMoon } from 'react-icons/fa';
import { AiFillSun } from 'react-icons/ai';
import { MdArrowBack } from 'react-icons/md';

import { toggleTheme } from '@/theme/theme';

import api from '@/api/axios';

export default function Login() {

    const navigate = useNavigate();

    const [theme, setTheme] = useState(
        localStorage.getItem('theme')
        ?? 'light-theme'
    );

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState('');

    const handleToggleTheme = () => {

        toggleTheme();

        setTheme(prev =>
            prev === 'dark-theme'
                ? 'light-theme'
                : 'dark-theme'
        );
    };

    const handleSubmit = async (
        e: React.FormEvent
    ) => {

        e.preventDefault();

        try {

            setLoading(true);
            setError('');

            const response =
                await api.post(
                    '/super-admin/login',
                    {
                        email,
                        password
                    }
                );

            console.log(
                'LOGIN RESPONSE:',
                response.data
            );

            const user =
                response.data.data;

            // حفظ التوكن
            localStorage.setItem(
                'token',
                user.token
            );

            // حفظ بيانات المستخدم
            localStorage.setItem(
                'user',
                JSON.stringify(user)
            );

            // الذهاب للوحة التحكم
            navigate('/admin');

        } catch (err: any) {

            console.error(err);

            setError(
                err.response?.data?.error
                ??
                'فشل تسجيل الدخول'
            );
        } finally {

            setLoading(false);
        }
    };

    return (
        <div className={styles.login_page}>

            {/* Left Side */}
            <div className={styles.login_branding}>

                <button
                    className={styles.back_button}
                    onClick={() => navigate('/')}
                >
                    <MdArrowBack />
                    العودة للرئيسية
                </button>

                <div className={styles.branding_content}>

                    <img
                        src={SyrianLogo}
                        alt="Syrian Government"
                        className={styles.logo}
                    />

                    <span className={styles.badge}>
                        الحكومة السورية الرقمية
                    </span>

                    <h1>
                        منصة إدارة
                        المعاملات الحكومية
                    </h1>

                    <p>
                        نظام حكومي رقمي متكامل
                        لإدارة المؤسسات الحكومية
                        والمعاملات بشكل آمن وحديث.
                    </p>

                </div>

            </div>

            {/* Right Side */}
            <div className={styles.login_section}>

                <button
                    className={styles.theme_button}
                    onClick={handleToggleTheme}
                >
                    {theme === 'dark-theme'
                        ?
                        <AiFillSun size={20}/>
                        :
                        <FaMoon size={18}/>
                    }
                </button>

                <div className={styles.login_card}>

                    <h2>
                        تسجيل الدخول
                    </h2>

                    <p>
                        تسجيل دخول الإدارة المركزية
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className={styles.form}
                    >

                        <div className={styles.input_group}>
                            <label>
                                البريد الإلكتروني
                            </label>

                            <input
                                type="email"
                                placeholder="admin@gov.sy"
                                value={email}
                                onChange={(e) =>
                                    setEmail(
                                        e.target.value
                                    )
                                }
                            />
                        </div>

                        <div className={styles.input_group}>
                            <label>
                                كلمة المرور
                            </label>

                            <input
                                type="password"
                                placeholder="********"
                                value={password}
                                onChange={(e) =>
                                    setPassword(
                                        e.target.value
                                    )
                                }
                            />
                        </div>

                        {error && (
                            <p
                                style={{
                                    color: 'red',
                                    marginBottom: '10px'
                                }}
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className={styles.login_button}
                            disabled={loading}
                        >
                            {loading
                                ? 'جارِ تسجيل الدخول...'
                                : 'تسجيل الدخول'}
                        </button>

                    </form>

                    <div className={styles.footer_text}>
                        كلية الهندسة المعلوماتية
                        — جامعة حلب
                    </div>

                </div>

            </div>

        </div>
    );
}