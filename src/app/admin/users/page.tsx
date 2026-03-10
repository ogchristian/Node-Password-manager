import AdminUsersPanel from "../AdminUsersPanel";

export default function AdminUsersPage() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-10 shadow-xl dark:shadow-black/20">
      <h1 className="text-3xl font-black mb-2">Manage Users</h1>
      <p className="text-slate-500 dark:text-gray-400 mb-8">
        Search by email or name, then add time (1 month, 3 months, 1 year) or strip subscription to expire now.
      </p>

      <AdminUsersPanel />
    </div>
  );
}
