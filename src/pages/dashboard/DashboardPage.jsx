import { useAuth } from '../../hooks/useAuth';

const studyTasks = [
    {
        id: 1,
        subject: 'JavaScript Fundamentals',
        topic: 'Functions and Scope',
        duration: '45 min',
        completed: true,
    },
    {
        id: 2,
        subject: 'Data Structures',
        topic: 'Arrays and Linked Lists',
        duration: '60 min',
        completed: true,
    },
    {
        id: 3,
        subject: 'React',
        topic: 'Components and Props',
        duration: '45 min',
        completed: false,
    },
    {
        id: 4,
        subject: 'Database',
        topic: 'SQL Joins',
        duration: '30 min',
        completed: false,
    },
];

const revisions = [
    {
        id: 1,
        subject: 'JavaScript',
        topic: 'Closures',
        duration: '15 min',
        due: 'Due today',
    },
    {
        id: 2,
        subject: 'Data Structures',
        topic: 'Binary Search',
        duration: '20 min',
        due: 'Due tomorrow',
    },
];

const stats = [
    {
        label: "Today's tasks",
        value: '4',
        detail: 'Planned for today',
        icon: '📚',
    },
    {
        label: 'Completed',
        value: '2',
        detail: 'Keep it going!',
        icon: '✓',
    },
    {
        label: 'Study time',
        value: '2.5h',
        detail: 'Time invested today',
        icon: '◷',
    },
    {
        label: 'Roadmap progress',
        value: '68%',
        detail: 'Overall completion',
        icon: '↗',
    },
];

export function DashboardPage() {
    const { profile, user } = useAuth();

    const displayName = 
        profile?.full_name?.trim() ||
        user?.email?.split('@')[0] ||
        'Student';

    const completedTasks = studyTasks.filter(
        (task) => task.completed
    ).length;

    const progress = Math.round(
        (completedTasks / studyTasks.length) * 100
    );

    return (
        <div className="space-y-8">
            {/* Welcome */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-indigo-600">
                        YOUR LEARNING SPACE
                    </p>
                    <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Hi, {displayName}! 👋
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Ready to make today productive?
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs text-slate-500">Today's focus</p>
                    <p className="mt-1 font-semibold text-slate-800">
                        Learn. Practice. Revise.
                    </p>
                </div>
            </section>

            {/* Statistics */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        Your Overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        A quick look at your learning progress.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-slate-500">
                                    {stat.label}
                                </p>
                                <span className="text-xl">{stat.icon}</span>
                            </div>

                            <p className="mt-3 text-2xl font-bold text-slate-900">
                                {stat.value}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {stat.detail}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Main content */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Study plan */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Today's Study Plan
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your planned learning activities.
                            </p>
                        </div>

                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                            {completedTasks}/{studyTasks.length} completed
                        </span>
                    </div>

                    <div className="mt-5">
                        <div className="mb-2 flex justify-between text-xs">
                            <span className="text-slate-500">Daily progress</span>
                            <span className="font-semibold text-indigo-600">
                                {progress}%
                            </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-indigo-600 transition-all"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    <div className="mt-5 divide-y divide-slate-100">
                        {studyTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex items-center gap-3 py-4"
                            >
                                <span
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${task.completed
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'border-2 border-slate-200 text-transparent'
                                        }`}
                                >
                                    {task.completed ? '✓' : ''}
                                </span>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-800">
                                        {task.subject}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {task.topic}
                                    </p>
                                </div>

                                <div className="shrink-0 text-right">
                                    <p className="text-xs text-slate-500">
                                        {task.duration}
                                    </p>
                                    <p
                                        className={`mt-1 text-xs font-medium ${task.completed
                                                ? 'text-emerald-600'
                                                : 'text-amber-600'
                                            }`}
                                    >
                                        {task.completed ? 'Completed' : 'Pending'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Revisions */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Upcoming Revisions
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Topics to revisit.
                        </p>
                    </div>

                    <div className="mt-5 space-y-4">
                        {revisions.map((revision) => (
                            <div
                                key={revision.id}
                                className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                            >
                                <p className="text-xs font-medium text-indigo-600">
                                    {revision.subject}
                                </p>

                                <h3 className="mt-1 font-semibold text-slate-800">
                                    {revision.topic}
                                </h3>

                                <div className="mt-3 flex items-center justify-between gap-2">
                                    <span className="text-xs text-slate-500">
                                        {revision.duration}
                                    </span>

                                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                                        {revision.due}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Roadmap progress */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Your Learning Roadmap
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Track your overall learning journey.
                        </p>
                    </div>

                    <p className="text-2xl font-bold text-indigo-600">
                        68%
                    </p>
                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: '68%' }}
                    />
                </div>

                <p className="mt-3 text-xs text-slate-500">
                    Sample roadmap progress · Connect your roadmap to see
                    actual progress here.
                </p>
            </section>
        </div>
    );
}
