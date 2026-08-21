import styles from '@/styles/navigation/sidebar.module.css';

import {
    MdDashboard,
    MdBusiness,
    MdPendingActions,
    MdHistory,
    MdGroupOff,
    MdLogout
} from 'react-icons/md';

import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '@/services/auth.service';

export function Sidebar() {

    const navigate = useNavigate();

    const links = [
        {
            title: 'لوحة التحكم',
            path: '/admin',
            icon: <MdDashboard size={22}/>
        },
        {
            title: 'سجل المعاملات',
            path: '/admin/transaction-history',
            icon: <MdHistory size={22}/>
        },
        {
            title: 'طلبات المؤسسات',
            path: '/admin/institution-requests',
            icon: <MdPendingActions size={22}/>
        },
        {
            title: 'إدارة المؤسسات',
            path: '/admin/institutions',
            icon: <MdBusiness size={22}/>
        },
        {
            title: 'الموظفون المفرج عنهم',
            path: '/admin/unemployed-employees',
            icon: <MdGroupOff size={22}/>
        },
      
    ];

    const handleLogout = async () => {
        try {
            await logout();
        } catch {
            // ignore
        }
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <aside className={styles.sidebar}>

            <div className={styles.sidebar_content}>

                <div className={styles.logo_section}>
                    <h2>
                        الإدارة المركزية
                    </h2>

                    <p>
                        منصة الحكومة السورية
                    </p>
                </div>

                <nav className={styles.navigation}>

                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) =>
                                isActive
                                    ? `${styles.nav_item} ${styles.active}`
                                    : styles.nav_item
                            }
                        >
                            {link.icon}

                            <span>
                                {link.title}
                            </span>
                        </NavLink>
                    ))}

                </nav>

            </div>

            <button
                className={styles.logout_button}
                onClick={handleLogout}
            >
                <MdLogout size={20}/>
                تسجيل الخروج
            </button>

        </aside>
    );
}
