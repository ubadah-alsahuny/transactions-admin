import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '@/styles/public/registration.module.css';
import SyrianLogo from '@/assets/images/svg/Syrian_Government_Logo.svg';
import { submitRegistration } from '@/services/institutionRegistration.service';
import { FaMoon } from 'react-icons/fa';
import { AiFillSun } from 'react-icons/ai';
import { MdArrowBack } from 'react-icons/md';
import { toggleTheme } from '@/theme/theme';

const ACCEPTED_TYPES = ['image/jpeg'];
const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_FILES = 3;

export default function InstitutionRegistration() {

    const [institutionLogo, setInstitutionLogo] = useState<File | null>(null);
    const [logoName, setLogoName] = useState('');
    const [logoPreview, setLogoPreview] = useState<string>(''); // جديد للمعاينة
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [governmentCode, setGovernmentCode] = useState('');
    const [description, setDescription] = useState('');
    const [photos, setPhotos] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [theme, setTheme] = useState(
        localStorage.getItem('theme') ?? 'light-theme'
    );

    const handleToggleTheme = () => {
        toggleTheme();
        setTheme(prev =>
            prev === 'dark-theme' ? 'light-theme' : 'dark-theme'
        );
    };

    function handleFiles(files: FileList | null) {
        if (!files) return;

        const valid: File[] = [];
        const newPreviews: string[] = [];
        let errorMsg = '';

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            if (!ACCEPTED_TYPES.includes(file.type)) {
                errorMsg = 'يُسمح فقط بملفات JPG';
                continue;
            }
            if (file.size > MAX_FILE_SIZE) {
                errorMsg = 'الملف كبير جداً (الحد الأقصى 4MB)';
                continue;
            }
            if (photos.length + valid.length >= MAX_FILES) break;

            valid.push(file);
            newPreviews.push(URL.createObjectURL(file));
        }

        if (errorMsg && valid.length === 0) {
            setError(errorMsg);
            return;
        }

        setError('');
        setPhotos(prev => [...prev, ...valid]);
        setPreviews(prev => [...prev, ...newPreviews]);
    }

    function removePhoto(index: number) {
        setPhotos(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => {
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    }

    function validateEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function handleLogo(file: File | null) {
        if (!file) return;

        if (file.type !== 'image/svg+xml') {
            setError('يسمح فقط بملفات SVG للشعار');
            return;
        }

        setInstitutionLogo(file);
        setLogoName(file.name);
        
        // إنشاء معاينة للـ SVG
        const reader = new FileReader();
        reader.onload = (e) => {
            setLogoPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
        
        setError('');
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSuccess(false);

        if (!name.trim()) {
            setError('يرجى إدخال اسم المؤسسة');
            return;
        }
        if (!governmentCode.trim()) {
            setError('يرجى إدخال الرمز الحكومي');
            return;
        }
        if (!email.trim()) {
            setError('يرجى إدخال البريد الإلكتروني');
            return;
        }
        if (!validateEmail(email.trim())) {
            setError('يرجى إدخال بريد إلكتروني صحيح');
            return;
        }
        if (!description.trim()) {
            setError('يرجى إدخال وصف المؤسسة');
            return;
        }
        if (photos.length === 0) {
            setError('يرجى رفع صورة واحدة على الأقل');
            return;
        }

        if (!institutionLogo) {
            setError('يرجى رفع شعار المؤسسة بصيغة SVG');
            return;
        }

        try {
            setLoading(true);
            await submitRegistration({ 
                name: name.trim(), 
                email: email.trim(),
                governmentCode: governmentCode.trim(),
                description: description.trim(), 
                photos,
                logo: institutionLogo
            });
            setSuccess(true);
            setName('');
            setEmail('');
            setGovernmentCode('');
            setDescription('');
            setPhotos([]);
            setPreviews([]);
            setInstitutionLogo(null);
            setLogoName('');
            setLogoPreview('');
        } catch (err: any) {
            setError(err?.response?.data?.error || 'فشل إرسال الطلب. حاول مرة أخرى.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={styles.page}>

            {/* Left Side - Branding */}
            <div className={styles.registration_branding}>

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
                        تسجيل مؤسسة
                        حكومية جديدة
                    </h1>

                    <p>
                        قم بتقديم طلب انضمام مؤسستك
                        إلى منصة إدارة المعاملات الحكومية
                        لتبدأ رحلة التحول الرقمي.
                    </p>

                </div>

            </div>

            {/* Right Side - Form */}
            <div className={styles.registration_section}>

                <button
                    className={styles.theme_button}
                    onClick={handleToggleTheme}
                    title={theme === 'dark-theme' ? 'الوضع الفاتح' : 'الوضع المظلم'}
                >
                    {theme === 'dark-theme' ? (
                        <AiFillSun size={20} />
                    ) : (
                        <FaMoon size={18} />
                    )}
                </button>

                <div className={styles.registration_card}>

                    <h2>
                        طلب تسجيل جديد
                    </h2>

                    <p>
                        تعبئة بيانات المؤسسة الحكومية
                    </p>

                    {success ? (
                        <>
                            <div className={styles.success}>
                                تم إرسال طلب التسجيل بنجاح. سيتم مراجعته من قبل الإدارة المركزية.
                            </div>

                            <div className={styles.footer_text}>
                                <Link to="/">
                                    العودة إلى صفحة تسجيل الدخول
                                </Link>
                            </div>
                        </>
                    ) : (
                        <form className={styles.form} onSubmit={handleSubmit}>

                            <div className={styles.input_group}>

                                <label>اسم المؤسسة</label>

                                <input
                                    type="text"
                                    placeholder="مثال: وزارة النقل"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />

                                <span className={styles.field_hint}>
                                    الاسم الرسمي الكامل للمؤسسة أو الوزارة الحكومية
                                </span>

                            </div>

                            <div className={styles.input_group}>

                                <label>الرمز الحكومي</label>

                                <input
                                    type="text"
                                    placeholder="مثال: SYR-TRANS-001"
                                    value={governmentCode}
                                    onChange={(e) => setGovernmentCode(e.target.value)}
                                    required
                                />

                                <span className={styles.field_hint}>
                                    الرمز الحكومي الفريد الخاص بالمؤسسة
                                </span>

                            </div>

                            <div className={styles.input_group}>

                                <label>البريد الإلكتروني</label>

                                <input
                                    type="email"
                                    placeholder="example@gov.sy"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />

                                <span className={styles.field_hint}>
                                    البريد الإلكتروني الرسمي للمؤسسة لاستلام إشعارات الطلب
                                </span>

                            </div>

                            <div className={styles.input_group}>

                                <label>الوصف</label>

                                <textarea
                                    placeholder="مثال: وزارة مسؤولة عن تنظيم وإدارة قطاع النقل البري والجوي والبحري..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                />

                                <span className={styles.field_hint}>
                                    وصف تفصيلي لعمل الوزارة والمهام والخدمات التي تقدمها
                                </span>

                            </div>

                            <div className={styles.input_group}>

                                <label>شعار المؤسسة (SVG)</label>

                                <div
                                    className={styles.file_upload_area}
                                    onClick={() => logoInputRef.current?.click()}
                                >

                                    {logoPreview ? (
                                        <div className={styles.logo_preview_container}>
                                            <img 
                                                src={logoPreview} 
                                                alt="شعار المؤسسة" 
                                                className={styles.logo_preview}
                                            />
                                            <span className={styles.logo_name}>{logoName}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className={styles.file_upload_icon}>
                                                🖼️
                                            </div>

                                            <div className={styles.file_upload_text}>
                                                اضغط لاختيار شعار المؤسسة
                                            </div>

                                            <div className={styles.file_upload_hint}>
                                                يسمح فقط بملفات SVG
                                            </div>
                                        </>
                                    )}

                                </div>

                                <input
                                    ref={logoInputRef}
                                    type="file"
                                    accept=".svg,image/svg+xml"
                                    style={{ display: 'none' }}
                                    onChange={(e) =>
                                        handleLogo(
                                            e.target.files?.[0] || null
                                        )
                                    }
                                />

                            </div>

                            <div className={styles.input_group}>

                                <label>الصور المرفقة ({photos.length}/{MAX_FILES})</label>

                                <div
                                    className={`${styles.file_upload_area} ${photos.length > 0 ? styles.has_files : ''}`}
                                    onClick={() => fileInputRef.current?.click()}
                                >

                                    <div className={styles.file_upload_icon}>
                                        📎
                                    </div>

                                    <div className={styles.file_upload_text}>
                                        {photos.length > 0
                                            ? 'اضغط لإضافة المزيد من الصور'
                                            : 'اضغط لاختيار الصور'}
                                    </div>

                                    <div className={styles.file_upload_hint}>
                                        JPG فقط، حتى 3 صور، 4MB كحد أقصى لكل صورة
                                    </div>

                                </div>

                                <span className={styles.field_hint}>
                                    صور عن الوثائق الرسمية أو الكتاب التنفيذي الخاص بالمؤسسة
                                </span>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".jpg,.jpeg"
                                    multiple
                                    style={{ display: 'none' }}
                                    onChange={(e) => handleFiles(e.target.files)}
                                />

                                {photos.length > 0 && (
                                    <div className={styles.file_previews}>
                                        {previews.map((src, i) => (
                                            <div key={i} className={styles.file_preview}>
                                                <img src={src} alt={`photo ${i + 1}`} />
                                                <button
                                                    type="button"
                                                    className={styles.file_preview_remove}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removePhoto(i);
                                                    }}
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                            </div>

                            {error && (
                                <div className={styles.error}>
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className={styles.submit_button}
                                disabled={loading}
                            >
                                {loading ? 'جاري الإرسال...' : 'إرسال طلب التسجيل'}
                            </button>

                        </form>
                    )}

                </div>

            </div>

        </div>
    );
}