import { Toaster } from 'sonner';
import { useAuth } from './contexts/AuthContext';
import { EnhancedAuthFlow } from './components/auth/EnhancedAuthFlow';
import RoleSelection from './components/RoleSelection';
import CustomerInterface from './components/CustomerInterface';
import RiderInterface from './components/RiderInterface';
import { LogOut, User, Bike } from 'lucide-react';

function App() {
  const { user, profile, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading FastDrop...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - show enhanced auth flow
  if (!user) {
    return (
      <>
        <EnhancedAuthFlow />
        <Toaster position="top-center" richColors closeButton />
      </>
    );
  }

  // Authenticated but no profile (role selection) - should be handled in EnhancedAuthFlow
  // but keep as fallback
  if (!profile) {
    return (
      <>
        <RoleSelection />
        <Toaster position="top-center" richColors closeButton />
      </>
    );
  }

  // Authenticated with profile
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Header */}
        <header className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-600 to-purple-600 text-white w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg">
                  FD
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">FastDrop</h1>
                  <p className="text-sm text-gray-600">
                    {profile.role === 'customer' ? 'Customer Portal' : 'Rider Dashboard'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="flex items-center gap-2 text-gray-900 font-medium">
                    {profile.role === 'customer' ? (
                      <User className="w-5 h-5" />
                    ) : (
                      <Bike className="w-5 h-5" />
                    )}
                    {profile.display_name}
                  </div>
                  <div className="text-sm text-gray-600 capitalize">{profile.role}</div>
                </div>
                
                <button
                  onClick={() => signOut()}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-3 rounded-xl transition-all transform hover:scale-105 active:scale-95"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {profile.role === 'customer' && <CustomerInterface />}
          {profile.role === 'rider' && <RiderInterface />}
          {profile.role === 'admin' && (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Panel</h2>
              <p className="text-gray-600">Admin features coming soon!</p>
            </div>
          )}
        </main>
      </div>
      <Toaster position="top-center" richColors closeButton />
    </>
  );
}

export default App;
