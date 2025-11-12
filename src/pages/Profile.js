import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import { User, Mail } from 'lucide-react';
import { formatLostItem, formatFoundItem } from '../lib/formatters';

const Profile = () => {
  const { user, token } = useAuth();
  const [userItems, setUserItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserItems = async () => {
      try {
        const [lostResponse, foundResponse] = await Promise.all([
          axios.get(
            `${process.env.REACT_APP_BACKEND_URL}/api/items/lost`,
            {
              params: { user_id: user.id },
              headers: { Authorization: `Bearer ${token}` }
            }
          ),
          axios.get(
            `${process.env.REACT_APP_BACKEND_URL}/api/items/found`,
            {
              params: { finder_id: user.id },
              headers: { Authorization: `Bearer ${token}` }
            }
          )
        ]);

        const lostItems = lostResponse.data?.data?.items?.map(formatLostItem) ?? [];
        const foundItems = foundResponse.data?.data?.items?.map(formatFoundItem) ?? [];
        setUserItems([...lostItems, ...foundItems]);
      } catch (error) {
        console.error('Error fetching user items:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserItems();
    }
  }, [user, token]);

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="glass rounded-2xl p-8 mb-8">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
            <User className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2" data-testid="profile-name">{user?.name}</h1>
            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 space-y-2 sm:space-y-0">
              <div className="flex items-center text-slate-600">
                <Mail className="w-4 h-4 mr-2" />
                <span>{user?.email}</span>
              </div>
              {user?.role === 'admin' && (
                <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                  Admin
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">My Reported Items</h2>
        <p className="text-slate-600">Items you've reported as lost or found</p>
      </div>

      {loading ? (
        <Loader />
      ) : userItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">No items yet</h3>
          <p className="text-slate-600">You haven't reported any items yet.</p>
        </div>
      )}
    </div>
  );
};

export default Profile;