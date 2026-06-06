import styles from '@/styles/navigation/header_and_footer.module.css';

import SyrianLogo from '@/assets/images/svg/Syrian_Government_Logo.svg';

import { FaMoon } from 'react-icons/fa';
import { AiFillSun } from 'react-icons/ai';
// import { MdAdminPanelSettings } from 'react-icons/md';

import { toggleTheme } from '@/theme/theme';
import { useState } from 'react';

export function Header() {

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
        <header className={styles.header}>

            <div className={styles.header_container}>

                <div className={styles.logo_section}>

                    <img
                        src={SyrianLogo}
                        alt="Syrian Government"
                        className={styles.logo}
                    />

                    <div>

                        <h2
                            className={
                                styles.platform_title
                            }
                        >
                            منصة إدارة المعاملات الحكومية
                        </h2>

                        <p
                            className={
                                styles.platform_subtitle
                            }
                        >
                            الإدارة المركزية
                        </p>

                    </div>

                </div>

                <div className={styles.actions_section}>

                    <button
                        className={styles.icon_button}
                        onClick={
                            handleToggleTheme
                        }
                    >

                        {theme === 'dark-theme'
                            ?
                            <AiFillSun size={20}/>
                            :
                            <FaMoon size={18}/>
                        }

                    </button>

                 

                </div>

            </div>

        </header>
    );
}