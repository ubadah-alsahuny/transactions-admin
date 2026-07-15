import { Outlet } from 'react-router-dom';

import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/navigation/Footer';
import { Sidebar } from '@/components/navigation/Sidebar';

import styles from '@/styles/layouts/layouts.module.css';

export default function AdminLayout() {
    return (
        <div className={styles.layouts_container}>

            <Sidebar />

            <div className={styles.main_wrapper}>
                <Header />
                <main className={styles.page_container}>
                    <Outlet />
                </main>
                <Footer />
            </div>

        </div>
    );
}
