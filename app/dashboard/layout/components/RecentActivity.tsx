export default function RecentActivity() {
    return (
        <div className="flex flex-col gap-5 px-5 py-6 md:px-8">
            <div>
                <h1 className="ss-display text-4xl">Recent Activity</h1>
                <p className="mt-2 text-sm text-[#6b7280]">Saved check runs will appear here after preview testing is connected.</p>
            </div>
            <section className="ss-card p-6">
                <h2 className="text-base font-medium">User flow</h2>
                <p className="mt-2 text-sm leading-6 text-[#6b7280]">No recorded activity yet.</p>
            </section>
        </div>
    )
}
