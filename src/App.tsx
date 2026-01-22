import React, { useState } from 'react';
import {
    FileText, Car, CheckCircle, AlertCircle, ArrowRight, ArrowLeft,
    Globe, Search, Lock, RefreshCw, Phone, User
} from 'lucide-react';
import api from './api/api';
import { ProgressBar } from './components/ProgressBar';
import { FileUpload } from './components/FileUpload';

const COLORS = {
    primary: '#3398D3',
    secondary: '#5FB24D',
    accent: '#F9B520',
    bg: '#F4F7FA',
};

const TRANSLATIONS = {
    EN: {
        appTitle: 'Vehicle Transfer Issue Portal',
        homeTitle: 'Welcome to Tax Administration Services',
        homeSubtitle: 'Resolve your vehicle transfer issues efficiently and securely.',
        btnNew: 'Report New Issue',
        btnTrack: 'Track Status',
        step1: 'Identities & Security',
        step2: 'Vehicle & Issue',
        step3: 'Documents',
        next: 'Next Step',
        back: 'Previous',
        submit: 'Submit Request',
        sendCode: 'Send Code',
        codeSent: 'Code sent',
        enterCode: 'Enter 4-digit OTP',
        verify: 'Verify',
        verified: 'Verified',
        sellerTin: 'Seller TIN',
        buyerTin: 'Buyer TIN',
        phone: 'Phone Number',
        plate: 'Plate Number',
        issueType: 'Reason for Issue',
        desc: 'Description',
        upload: 'Upload Proof',
        trackTitle: 'Check Request Status',
        trackPlaceholder: 'Enter Request ID (e.g., REQ-2026-...)',
        checkBtn: 'Check Status',
        notFound: 'Request not found.',
        issues: {
            seller_missing: 'Seller is missing / Unreachable',
            arrears: 'Outstanding Tax Arrears',
            system_error: 'System Data Mismatch',
            court_case: 'Vehicle under court case',
            other: 'Other'
        }
    },
    FR: {
        appTitle: 'Portail des Problèmes de Mutation',
        homeTitle: 'Bienvenue aux Services Fiscaux',
        homeSubtitle: 'Résolvez vos problèmes de transfert de véhicule efficacement.',
        btnNew: 'Signaler un Problème',
        btnTrack: 'Suivre le Statut',
        step1: 'Identités & Sécurité',
        step2: 'Véhicule & Problème',
        step3: 'Documents',
        next: 'Suivant',
        back: 'Précédent',
        submit: 'Soumettre',
        sendCode: 'Envoyer Code',
        codeSent: 'Code envoyé',
        enterCode: 'Entrez le code à 4 chiffres',
        verify: 'Vérifier',
        verified: 'Vérifié',
        sellerTin: 'NIF Vendeur',
        buyerTin: 'NIF Acheteur',
        phone: 'Numéro de Téléphone',
        plate: 'Plaque d\'immatriculation',
        issueType: 'Type de Problème',
        desc: 'Description',
        upload: 'Télécharger Preuves',
        trackTitle: 'Vérifier le Statut',
        trackPlaceholder: 'ID de la Demande (ex: REQ-2026-...)',
        checkBtn: 'Vérifier',
        notFound: 'Demande non trouvée.',
        issues: {
            seller_missing: 'Vendeur introuvable',
            arrears: 'Arriérés d\'impôts',
            system_error: 'Erreur système',
            court_case: 'Affaire judiciaire',
            other: 'Autre'
        }
    },
    RW: {
        appTitle: 'Ikibazo cya Mutation',
        homeTitle: 'Murakaza neza',
        homeSubtitle: 'Kemura ibibazo byo guhererekanya ibinyabiziga mu buryo bwizewe.',
        btnNew: 'Menyekanisha Ikibazo',
        btnTrack: 'Kurikirana',
        step1: 'Imyirondoro',
        step2: 'Ikinyabiziga',
        step3: 'Inyandiko',
        next: 'Komeza',
        back: 'Subira Inyuma',
        submit: 'Ohereza',
        sendCode: 'Ohereza Code',
        codeSent: 'Code yoherejwe',
        enterCode: 'Andika imibare 4',
        verify: 'Emeza',
        verified: 'Byemejwe',
        sellerTin: 'TIN y\'ugurisha',
        buyerTin: 'TIN y\'ugura',
        phone: 'Telefone',
        plate: 'Nimero ya Plaques',
        issueType: 'Impamvu',
        desc: 'Sobanura',
        upload: 'Shyiramo Inyandiko',
        trackTitle: 'Reba Uko Bigeze',
        trackPlaceholder: 'Nimero y\'ubusabe (urugero: REQ-...)',
        checkBtn: 'Reba',
        notFound: 'Ntabwo tubonye ubu busabe.',
        issues: {
            seller_missing: 'Ugurisha yabuze',
            arrears: 'Ibirarane',
            system_error: 'Amakuru adahura',
            court_case: 'Ikinyabiziga kiri mu manza',
            other: 'Ibindi'
        }
    }
};

export default function App() {
    const [lang, setLang] = useState<'EN' | 'FR' | 'RW'>('EN');
    const [view, setView] = useState<'HOME' | 'NEW' | 'TRACK'>('HOME');
    const [step, setStep] = useState(1);

    const [otpSent, setOtpSent] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [isOtpVerified, setIsOtpVerified] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        sellerTin: '', buyerTin: '', phone: '', plate: '', issue: 'seller_missing', description: ''
    });
    const [files, setFiles] = useState<File[]>([]);
    const [reqNumber, setReqNumber] = useState<string | null>(null);

    const [trackId, setTrackId] = useState('');
    const [trackResult, setTrackResult] = useState<any>(null);

    const t = TRANSLATIONS[lang];

    const resetFlow = () => {
        setView('HOME');
        setStep(1);
        setFormData({ sellerTin: '', buyerTin: '', phone: '', plate: '', issue: 'seller_missing', description: '' });
        setFiles([]);
        setOtpSent(false);
        setIsOtpVerified(false);
        setOtpCode('');
        setReqNumber(null);
        setError('');
        setTrackId('');
        setTrackResult(null);
    };

    const handleSendOtp = async () => {
        if (!formData.phone || formData.phone.length < 9) {
            setError('Please enter a valid phone number (e.g., 078...)');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await api.post('/otp/send', {
                phone: formData.phone
            });
            setOtpSent(true);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (otpCode.length !== 4) {
            setError('Please enter the 4-digit code');
            return;
        }

        setVerifying(true);
        setError('');

        try {
            await api.post('/otp/verify', {
                phone: formData.phone,
                code: Number(otpCode)
            });
            setIsOtpVerified(true);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid or expired code');
        } finally {
            setVerifying(false);
        }
    };

    const handleSubmit = async () => {
        if (files.length === 0) {
            setError('Please upload at least one supporting document');
            return;
        }

        setLoading(true);
        setError('');

        const formDataToSend = new FormData();
        formDataToSend.append('sellerTin', formData.sellerTin);
        formDataToSend.append('buyerTin', formData.buyerTin);
        formDataToSend.append('phone', formData.phone);
        formDataToSend.append('plate', formData.plate.toUpperCase());
        formDataToSend.append('issue', formData.issue);  // your backend uses 'issue' not 'issueType'
        formDataToSend.append('description', formData.description);

        files.forEach((file) => {
            formDataToSend.append('file', file);  // backend expects 'file' (singular), multiple allowed
        });

        try {
            const response = await api.post('/issues', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Assuming your backend returns { requestId: "REQ-2026-XXXX" }
            setReqNumber(response.data.requestNumber || 'Unknown');
            setStep(4);
        } catch (err: any) {
            const msg = err.response?.data?.message || err.response?.data || 'Submission failed';
            setError(typeof msg === 'object' ? JSON.stringify(msg) : msg);
        } finally {
            setLoading(false);
        }
    };

    const handleTrack = async () => {
        if (!trackId.trim()) {
            setError('Please enter a Request ID');
            return;
        }

        setLoading(true);
        setError('');
        setTrackResult(null);

        try {
            const response = await api.get(`/issues/${trackId.trim().toUpperCase()}`);
            setTrackResult(response.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Request not found or server error');
            setTrackResult(null);
        } finally {
            setLoading(false);
        }
    };

    const renderHome = () => (
        <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-10 max-w-lg w-full text-center border-t-4" style={{ borderColor: COLORS.accent }}>
                <div className="w-20 h-20 rounded-full bg-blue-500 mx-auto mb-6 flex items-center justify-center shadow-lg">
                    <FileText size={40} className="text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-3">{t.homeTitle}</h2>
                <p className="text-gray-600 mb-8">{t.homeSubtitle}</p>
                <div className="space-y-4">
                    <button onClick={() => setView('NEW')} className="w-full py-4 rounded-xl text-white font-bold text-lg shadow-md hover:shadow-lg transition" style={{ backgroundColor: COLORS.primary }}>
                        <AlertCircle className="inline mr-3" size={24} /> {t.btnNew}
                    </button>
                    <button onClick={() => setView('TRACK')} className="w-full py-4 rounded-xl font-bold text-lg border-2 border-blue-500 text-blue-600 hover:bg-blue-50 transition" style={{ borderColor: COLORS.primary, color: COLORS.primary }}>
                        <Search className="inline mr-3" size={24} /> {t.btnTrack}
                    </button>
                </div>
            </div>
        </div>
    );

    const renderNewRequest = () => (
        <div className="max-w-3xl w-full mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                {step < 4 && (
                    <div className="bg-gray-50 p-6 border-b">
                        <ProgressBar currentStep={step} lang={lang} t={t} />
                    </div>
                )}

                <div className="p-8 sm:p-12">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                            <AlertCircle size={18} /> {error}
                        </div>
                    )}

                    {/* Step 1 */}
                    {step === 1 && (
                        <div className="space-y-8">
                            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg flex gap-3">
                                <Lock size={20} className="text-blue-600 flex-shrink-0" />
                                <p className="text-sm text-blue-800">To ensure security, please verify your phone number. This acts as your temporary login.</p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block font-bold text-gray-700 mb-2">{t.sellerTin}</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-4 text-gray-400" size={20} />
                                        <input type="text" className="w-full pl-12 pr-4 py-4 rounded-lg border border-gray-300 focus:border-blue-500 outline-none"
                                               value={formData.sellerTin} onChange={e => setFormData({...formData, sellerTin: e.target.value})} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block font-bold text-gray-700 mb-2">{t.buyerTin}</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-4 text-gray-400" size={20} />
                                        <input type="text" className="w-full pl-12 pr-4 py-4 rounded-lg border border-gray-300 focus:border-blue-500 outline-none"
                                               value={formData.buyerTin} onChange={e => setFormData({...formData, buyerTin: e.target.value})} />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-gray-700 mb-2">{t.phone}</label>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <Phone className="absolute left-4 top-4 text-gray-400" size={20} />
                                        <input type="tel" placeholder="078..." disabled={isOtpVerified} className="w-full pl-12 pr-4 py-4 rounded-lg border border-gray-300 focus:border-blue-500 outline-none"
                                               value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                                        {isOtpVerified && <CheckCircle className="absolute right-4 top-4 text-green-500" size={24} />}
                                    </div>
                                    {!isOtpVerified && (
                                        <button onClick={handleSendOtp} disabled={otpSent} className="px-8 py-4 rounded-lg font-bold text-white shadow" style={{ backgroundColor: otpSent ? '#94a3b8' : COLORS.primary }}>
                                            {otpSent ? t.codeSent : t.sendCode}
                                        </button>
                                    )}
                                </div>

                                {otpSent && !isOtpVerified && (
                                    <div className="mt-6 p-6 bg-yellow-50 rounded-lg border border-yellow-300">
                                        <p className="text-sm font-bold text-yellow-800 mb-3">{t.enterCode}</p>
                                        <div className="flex gap-3 items-center">
                                            <input type="text" maxLength={4} placeholder="----" className="w-32 px-4 py-3 text-center text-2xl font-mono border border-yellow-400 rounded-lg"
                                                   value={otpCode} onChange={e => setOtpCode(e.target.value)} />
                                            <button onClick={handleVerifyOtp} disabled={verifying} className="px-8 py-3 rounded-lg font-bold text-white shadow" style={{ backgroundColor: COLORS.secondary }}>
                                                {verifying ? '...' : t.verify}
                                            </button>
                                        </div>
                                        <p className="text-xs text-yellow-700 mt-3">* Demo: Use code <strong>1234</strong></p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Step 2 */}
                    {step === 2 && (
                        <div className="space-y-8">
                            <div>
                                <label className="block font-bold text-gray-700 mb-2">{t.plate}</label>
                                <div className="relative">
                                    <Car className="absolute left-4 top-4 text-gray-400" size={24} />
                                    <input type="text" placeholder="RAD..." className="w-full pl-14 pr-4 py-4 rounded-lg border border-gray-300 focus:border-blue-500 outline-none uppercase font-mono text-lg"
                                           value={formData.plate} onChange={e => setFormData({...formData, plate: e.target.value.toUpperCase()})} />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-gray-700 mb-2">{t.issueType}</label>
                                <select className="w-full px-4 py-4 rounded-lg border border-gray-300 focus:border-blue-500 outline-none text-base"
                                        value={formData.issue} onChange={e => setFormData({...formData, issue: e.target.value})}>
                                    {Object.entries(t.issues).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block font-bold text-gray-700 mb-2">{t.desc}</label>
                                <textarea rows={5} className="w-full px-4 py-4 rounded-lg border border-gray-300 focus:border-blue-500 outline-none resize-none"
                                          value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                            </div>
                        </div>
                    )}

                    {/* Step 3 */}
                    {step === 3 && (
                        <div className="space-y-8">
                            <div className="bg-yellow-50 border border-yellow-300 p-5 rounded-lg flex gap-4">
                                <AlertCircle size={24} className="text-yellow-600 flex-shrink-0" />
                                <p className="text-sm text-yellow-800"><strong>Important:</strong> Provide clear images. Illegible documents will cause your request to be rejected instantly.</p>
                            </div>
                            <FileUpload t={t} onFilesChange={setFiles} />
                        </div>
                    )}

                    {/* Step 4 - Success */}
                    {step === 4 && (
                        <div className="text-center py-12">
                            <div className="w-28 h-28 rounded-full bg-green-500 mx-auto mb-8 flex items-center justify-center shadow-xl">
                                <CheckCircle size={64} className="text-white" />
                            </div>
                            <h2 className="text-3xl font-bold mb-3">Submission Successful!</h2>
                            <p className="text-gray-600 mb-10 text-lg">Your issue has been reported securely.</p>

                            <div className="inline-block bg-blue-50 rounded-2xl px-12 py-8 border-2 border-dashed border-blue-300">
                                <p className="text-blue-600 font-bold uppercase text-sm tracking-wider mb-2">Save this Request ID</p>
                                <p className="text-4xl font-mono font-bold text-gray-800 select-all">{reqNumber}</p>
                            </div>

                            <div className="mt-10">
                                <button onClick={resetFlow} className="text-blue-600 font-semibold hover:underline text-lg">Return Home</button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                {step < 4 && (
                    <div className="bg-gray-50 px-8 py-6 flex justify-between border-t">
                        <button onClick={() => step === 1 ? setView('HOME') : setStep(step - 1)} className="flex items-center gap-2 text-gray-600 font-semibold hover:text-gray-800">
                            <ArrowLeft size={20} /> {step === 1 ? 'Cancel' : t.back}
                        </button>
                        <button onClick={() => step < 3 ? setStep(step + 1) : handleSubmit()} disabled={step === 1 && !isOtpVerified || loading}
                                className="px-10 py-4 rounded-xl font-bold text-white shadow-lg flex items-center gap-3 disabled:opacity-60"
                                style={{ backgroundColor: step === 3 ? COLORS.secondary : COLORS.primary }}>
                            {loading ? 'Submitting...' : (step === 3 ? t.submit : t.next)}
                            {step < 3 && <ArrowRight size={20} />}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    const renderTracking = () => (
        <div className="max-w-lg w-full mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-gray-50 p-6 border-b flex justify-between items-center">
                    <h3 className="text-xl font-bold">{t.trackTitle}</h3>
                    <button onClick={resetFlow}><RefreshCw size={20} className="text-gray-500" /></button>
                </div>
                <div className="p-8">
                    <input type="text" placeholder={t.trackPlaceholder} className="w-full px-5 py-4 rounded-lg border border-gray-300 mb-6 uppercase"
                           value={trackId} onChange={e => setTrackId(e.target.value)} />
                    <button onClick={handleTrack} disabled={loading} className="w-full py-4 rounded-lg font-bold text-white shadow" style={{ backgroundColor: COLORS.secondary }}>
                        {loading ? 'Checking...' : t.checkBtn}
                    </button>

                    {trackResult && (
                        <div className="mt-6 p-6 bg-blue-50 rounded-xl border border-blue-200">
                            <p className="text-sm uppercase text-blue-600 font-bold mb-2">Request Status</p>
                            <p className="text-2xl font-bold" style={{ color: COLORS.primary }}>
                                {trackResult.status || 'Processing'}
                            </p>
                            <p className="text-sm text-gray-600 mt-3">
                                Last updated: {trackResult.updatedAt || 'Just now'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col" style={{ backgroundColor: COLORS.bg }}>
            <header className="bg-blue-500 text-white shadow-lg sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div onClick={resetFlow} className="flex items-center gap-4 cursor-pointer">
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center font-bold text-xl">R</div>
                        <span className="font-bold text-xl hidden sm:block">RRA - Vehicle Services</span>
                    </div>
                    <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full">
                        <Globe size={18} />
                        <select value={lang} onChange={e => setLang(e.target.value as any)} className="bg-transparent text-white font-semibold outline-none">
                            <option value="EN">English</option>
                            <option value="FR">Français</option>
                            <option value="RW">Kinyarwanda</option>
                        </select>
                    </div>
                </div>
            </header>

            <main className="flex-grow flex items-center justify-center p-6">
                {view === 'HOME' && renderHome()}
                {view === 'NEW' && renderNewRequest()}
                {view === 'TRACK' && renderTracking()}
            </main>

            <footer className="text-center py-6 text-gray-500 text-sm">
                © 2026 Rwanda Revenue Authority. Secured with SSL.
            </footer>
        </div>
    );
}