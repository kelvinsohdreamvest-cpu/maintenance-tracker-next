import { login } from './actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#1e3a5f' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-sm">
        <div className="text-center text-2xl font-bold mb-1">🏠 Maintenance Tracker</div>
        <div className="text-center text-gray-500 text-sm mb-7">Internal staff login</div>

        {error && (
          <div className="bg-red-100 text-red-600 border border-red-200 rounded-lg px-3 py-2 text-sm mb-4">
            Wrong email or password.
          </div>
        )}

        <form action={login}>
          <label className="label">Email</label>
          <input type="email" name="email" autoFocus required className="input mb-4" />
          <label className="label">Password</label>
          <input type="password" name="password" required className="input mb-5" />
          <button type="submit" className="btn btn-primary w-full">Log In</button>
        </form>
      </div>
    </div>
  );
}
