import { Outlet } from 'react-router-dom';

import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/navigation/Footer';
import { Sidebar } from '@/components/navigation/Sidebar';

import styles from '@/styles/layouts/layouts.module.css';

export default function AdminLayout() {
    return (
        <div className={styles.layouts_container}>

            <Header />

            <div className={styles.content_wrapper}>

                <Sidebar />

                <main className={styles.page_container}>
                    <Outlet />
                </main>

            </div>

            <Footer />

        </div>
    );
}