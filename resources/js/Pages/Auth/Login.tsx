import * as React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { AlertTriangle, Factory, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

const DEMO_ACCOUNTS = [
    { email: 'developer@pharmaplan.erp', role: 'Developer' },
    { email: 'supreme@pharmaplan.erp', role: 'Supreme' },
    { email: 'manager@pharmaplan.erp', role: 'Manager' },
    { email: 'executive@pharmaplan.erp', role: 'Executive' },
    { email: 'datacontroller@pharmaplan.erp', role: 'Data Controller' },
];

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const [showPassword, setShowPassword] = React.useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => setData('password', ''),
        });
    };

    return (
        <>
            <Head title="Sign In" />

            <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row">
                {/* Left: brand panel */}
                <div className="lg:w-[46%] bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 text-white px-6 sm:px-10 py-10 lg:py-16 flex flex-col justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-blue-700 font-bold text-sm shadow-lg">
                            PP
                        </div>
                        <div>
                            <p className="text-lg font-semibold tracking-tight">PharmaPlan ERP</p>
                            <p className="text-[11px] font-medium uppercase tracking-wider text-blue-200">
                                MES • Unit II OSD/PFS
                            </p>
                        </div>
                    </div>

                    <div className="my-10 lg:my-0">
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
                            Manufacturing Execution
                            <br />
                            for GMP production control
                        </h1>
                        <p className="mt-4 text-sm text-blue-100/90 max-w-md leading-relaxed">
                            Granulation → Blending → Compression scheduling, IBC fleet tracking,
                            machine status and batch release — one controlled workspace for the plant.
                        </p>

                        <div className="mt-8 grid grid-cols-2 gap-3 text-xs">
                            {[
                                { label: 'IBC Fleet', value: '120 Containers' },
                                { label: 'CIP Cycle', value: '90 Minutes' },
                                { label: 'Sections', value: '6 Production' },
                                { label: 'Access', value: '5 Role Levels' },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-2.5"
                                >
                                    <p className="text-[10px] uppercase tracking-wider text-blue-200/80">
                                        {item.label}
                                    </p>
                                    <p className="mt-0.5 font-semibold text-white">{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="text-[11px] text-blue-200/70">
                        © {new Date().getFullYear()} PharmaPlan ERP • Plant II Manufacturing
                    </p>
                </div>

                {/* Right: login form */}
                <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-10 bg-slate-50">
                    <div className="w-full max-w-sm">
                        <div className="mb-7">
                            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
                                Sign in to your account
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Use your plant credentials to continue.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="username"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="name@pharmaplan.erp"
                                    className="h-10"
                                    required
                                    autoFocus
                                />
                                {errors.email && (
                                    <p className="flex items-center gap-1 text-[11px] font-medium text-red-600">
                                        <AlertTriangle className="h-3 w-3" />
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="••••••••"
                                        className="h-10 pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((s) => !s)}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="flex items-center gap-1 text-[11px] font-medium text-red-600">
                                        <AlertTriangle className="h-3 w-3" />
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <Button type="submit" className="h-10 w-full" disabled={processing}>
                                <LogIn className="h-4 w-4" />
                                {processing ? 'Signing in…' : 'Sign In'}
                            </Button>
                        </form>

                        <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-3">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-900">
                                <Factory className="h-3.5 w-3.5" />
                                Demo accounts — password: <span className="font-mono">password</span>
                            </p>
                            <ul className="mt-2 space-y-1 text-[11px] text-amber-800">
                                {DEMO_ACCOUNTS.map((a) => (
                                    <li key={a.email} className="flex items-center justify-between gap-3">
                                        <span className="font-mono">{a.email}</span>
                                        <span className="font-medium text-amber-900">{a.role}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                            <Lock className="h-3 w-3" />
                            Session secured by Laravel CSRF protection
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
