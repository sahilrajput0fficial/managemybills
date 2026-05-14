import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import ImageUploader from '../../../components/ui/ImageUploader.jsx';
import { uploadUserAvatar } from '../../../lib/supabaseStorage.js';
import { updateProfileImage } from '../../../store/slices/authSlice.js';

const ProfileSettings = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);
    console.log(user);

    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [uploadError, setUploadError] = useState(null);

    // Local preview URL — synced from Redux after session loads.
    // Must use useEffect (not useState init) because on page refresh
    // user is null at mount time; the real data arrives asynchronously.
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        // Only sync from Redux if the user hasn't just uploaded a new image
        // (i.e. don't overwrite a freshly-set local preview)
        if (user?.avatarUrl) {
            setPreviewUrl(user.avatarUrl);
        }
    }, [user?.avatarUrl]);

    const handleAvatarUpload = async (file) => {
        if (!user?.id) return;
        setIsUploading(true);
        setUploadSuccess(false);
        setUploadError(null);
        try {
            // 1. Upload to Supabase Storage → get public URL
            const publicUrl = await uploadUserAvatar(file, user.id);
            setPreviewUrl(publicUrl);

            // 2. Persist the URL to our backend (updates users table + Redux)
            setIsSaving(true);
            await dispatch(updateProfileImage(publicUrl)).unwrap();
            setUploadSuccess(true);
        } catch (err) {
            console.error('Avatar upload failed:', err);
            setUploadError(err.message || 'Upload failed. Please try again.');
        } finally {
            setIsUploading(false);
            setIsSaving(false);
        }
    };

    const displayName = user?.name || user?.email?.split('@')[0] || 'User';
    const initials = displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 text-left">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
                <div className="flex items-start gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/settings')}
                        className="mt-1 h-10 w-10 p-0 rounded-xl"
                    >
                        <span className="material-symbols-outlined font-bold">arrow_back</span>
                    </Button>
                    <div className="space-y-1">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Business Profile</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Manage your personal profile photo and account information.
                        </p>
                    </div>
                </div>
            </div>

            {/* Profile Image Card */}
            <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                    <span className="material-symbols-outlined text-primary">manage_accounts</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        Profile Photo
                    </h3>
                </div>

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
                    {/* Avatar Uploader */}
                    <div className="flex flex-col items-center gap-3">
                        <ImageUploader
                            currentImageUrl={previewUrl}
                            onUpload={handleAvatarUpload}
                            isUploading={isUploading || isSaving}
                            shape="circle"
                            size="h-28 w-28"
                            placeholder={
                                <div className="w-full h-full flex items-center justify-center bg-primary/10 rounded-full">
                                    <span className="text-2xl font-black text-primary">{initials}</span>
                                </div>
                            }
                        />

                        {/* Status messages */}
                        {(isUploading || isSaving) && (
                            <p className="text-[10px] text-primary font-semibold uppercase tracking-widest text-center">
                                {isUploading ? 'Uploading...' : 'Saving...'}
                            </p>
                        )}
                        {uploadSuccess && !isUploading && !isSaving && (
                            <div className="flex items-center gap-1 text-emerald-600">
                                <span className="material-symbols-outlined text-sm">check_circle</span>
                                <p className="text-[10px] font-semibold uppercase tracking-widest">Saved!</p>
                            </div>
                        )}
                        {uploadError && (
                            <p className="text-[10px] text-red-500 font-medium text-center max-w-[8rem]">
                                {uploadError}
                            </p>
                        )}
                    </div>

                    {/* Info & Instructions */}
                    <div className="flex-1 space-y-4">
                        <div>
                            <h4 className="text-base font-bold text-slate-900 dark:text-white">{displayName}</h4>
                            <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                Upload a clear, professional photo. Your profile picture appears on invoices,
                                email signatures, and within the application.
                            </p>
                            <ul className="text-[11px] text-slate-500 space-y-1">
                                <li className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm text-slate-400">check</span>
                                    PNG, JPG, or WebP format
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm text-slate-400">check</span>
                                    Maximum file size: 2 MB
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm text-slate-400">check</span>
                                    Square images look best (1:1 ratio)
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Account Info Card */}
            <Card className="p-6 border-slate-200 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                    <span className="material-symbols-outlined text-primary">person</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        Account Information
                    </h3>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Full Name"
                            value={user?.name || ''}
                            icon="badge"
                            disabled
                        />
                        <Input
                            label="Email Address"
                            value={user?.email || ''}
                            icon="mail"
                            disabled
                        />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                Email Verified
                            </label>
                            <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold ${
                                user?.emailVerified
                                    ? 'bg-emerald-50 dark:bg-emerald-400/10 border-emerald-200 dark:border-emerald-400/20 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-amber-50 dark:bg-amber-400/10 border-amber-200 dark:border-amber-400/20 text-amber-600 dark:text-amber-400'
                            }`}>
                                <span className="material-symbols-outlined text-sm">
                                    {user?.emailVerified ? 'verified' : 'pending'}
                                </span>
                                {user?.emailVerified ? 'Verified' : 'Pending Verification'}
                            </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                Current Plan
                            </label>
                            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-primary/20 bg-primary/5 text-xs font-bold text-primary">
                                <span className="material-symbols-outlined text-sm">workspace_premium</span>
                                {user?.plan === 1 ? 'Pro' : user?.plan === 0 ?  'Free':'null'}
                            </div>
                        </div>
                    </div>
                    <div className="pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            onClick={() => navigate('/settings')}
                        >
                            <span className="material-symbols-outlined text-sm">lock</span>
                            Change Password
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ProfileSettings;
