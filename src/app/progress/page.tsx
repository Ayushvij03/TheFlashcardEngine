"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Target, TrendingUp, Calendar as CalendarIcon, Flame } from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function ProgressPage() {
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch("/api/stats");
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (err) {
                console.error("Failed to fetch stats:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!stats) return <div className="p-8 text-center">Failed to load stats.</div>;

    const total = stats.totalCards || 1; // prevent divide by zero
    const masteredPct = Math.round((stats.breakdown.mastered / total) * 100);
    const learningPct = Math.round((stats.breakdown.learning / total) * 100);
    const newPct = 100 - masteredPct - learningPct;

    return (
        <div className="flex-1 flex flex-col pt-8 pb-16 px-4 max-w-5xl mx-auto w-full">
            <div className="flex items-center justify-between mb-8">
                <Link
                    href="/"
                    className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-medium transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back home
                </Link>
            </div>

            <div className="mb-10">
                <h1 className="text-3xl md:text-4xl font-bold mb-3">Your Progress</h1>
                <p className="text-muted-foreground text-lg">Track your mastery and review history.</p>
            </div>

            {/* Hero Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-card border border-border p-6 rounded-3xl flex flex-col justify-between">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                        <Target className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-3xl font-bold mb-1">{stats.totalCards}</span>
                    <span className="text-muted-foreground text-sm font-medium">Total Cards</span>
                </div>

                <div className="bg-card border border-border p-6 rounded-3xl flex flex-col justify-between">
                    <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center mb-4">
                        <TrendingUp className="w-5 h-5 text-green-500" />
                    </div>
                    <span className="text-3xl font-bold mb-1">{stats.breakdown.mastered}</span>
                    <span className="text-muted-foreground text-sm font-medium">Mastered</span>
                </div>

                <div className="bg-card border border-border p-6 rounded-3xl flex flex-col justify-between">
                    <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                        <CalendarIcon className="w-5 h-5 text-accent" />
                    </div>
                    <span className="text-3xl font-bold mb-1">{stats.dueToday}</span>
                    <span className="text-muted-foreground text-sm font-medium">Due Today</span>
                </div>

                <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white p-6 rounded-3xl flex flex-col justify-between shadow-lg shadow-orange-500/20">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-4 backdrop-blur-sm">
                        <Flame className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-3xl font-bold mb-1">
                        {stats.heatmapData.slice(-7).reduce((acc: number, day: any) => acc + (day.count > 0 ? 1 : 0), 0)}
                    </span>
                    <span className="text-white/80 text-sm font-medium">Days active this week</span>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Memory State Breakdown */}
                <div className="md:col-span-1 bg-card border border-border p-6 md:p-8 rounded-3xl">
                    <h3 className="text-xl font-bold mb-6">Memory State</h3>

                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="font-semibold text-green-500">Mastered</span>
                                <span className="text-sm font-medium">{masteredPct}%</span>
                            </div>
                            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-green-500 rounded-full" style={{ width: `${masteredPct}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">Cards with intervals &gt; 21 days</p>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="font-semibold text-primary">Learning</span>
                                <span className="text-sm font-medium">{learningPct}%</span>
                            </div>
                            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full" style={{ width: `${learningPct}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">Cards currently in spaced repetition</p>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="font-semibold text-muted-foreground">New</span>
                                <span className="text-sm font-medium">{newPct}%</span>
                            </div>
                            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                                <div className="h-full bg-slate-300 dark:bg-slate-700 rounded-full" style={{ width: `${newPct}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">Cards never reviewed before</p>
                        </div>
                    </div>
                </div>

                {/* Heatmap / Activity Chart */}
                <div className="md:col-span-2 bg-card border border-border p-6 md:p-8 rounded-3xl">
                    <h3 className="text-xl font-bold mb-6">Review Activity (Last 30 Days)</h3>
                    <div className="w-full h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.heatmapData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(val) => val.split('-').slice(1).join('/')}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    labelFormatter={(label) => `Date: ${label}`}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="var(--primary)"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
