export default function RecentActivity() {
    return (
        <div className="flex flex-col gap-5 px-5 py-6 md:px-8">
            <div>
                <h1 className="ss-display text-4xl">Recent Activity</h1>
                <p className="mt-2 text-sm text-[#71717a]">Release intelligence reports will appear here after pull request analysis is connected.</p>
            </div>
            <section className="ss-card p-6">
                <h2 className="text-base font-medium">Investigation history</h2>
                <p className="mt-2 text-sm leading-6 text-[#71717a]">No recorded activity yet.</p>
            </section>
        </div>
    )
}
