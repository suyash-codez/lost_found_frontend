import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Package, AlertCircle } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import { formatLostItem, formatFoundItem } from '../lib/formatters';
import apiClient from '../lib/apiClient';

const Home = () => {
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedItems = async () => {
      try {
        const [lostRes, foundRes] = await Promise.all([
          apiClient.get('/api/items/lost'),
          apiClient.get('/api/items/found'),
        ]);

        const lostItemsPayload = lostRes.data?.data?.items ?? [];
        const foundItemsPayload = foundRes.data?.data?.items ?? [];

        const formattedLostItems = lostItemsPayload.map(formatLostItem);
        const formattedFoundItems = foundItemsPayload.map(formatFoundItem);

        const visibleLostItems = formattedLostItems
          .filter((item) => item.workflowStatus !== 'claimed' && item.workflowStatus !== 'closed')
          .slice(0, 3);
        const visibleFoundItems = formattedFoundItems
          .filter((item) => item.workflowStatus !== 'claimed' && item.workflowStatus !== 'closed')
          .slice(0, 3);

        setLostItems(visibleLostItems);
        setFoundItems(visibleFoundItems);
      } catch (error) {
        console.error('Error fetching items:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedItems();
  }, []);

  return (
    <div>
      {/* Hero Section with Animations */}
      <div className="relative overflow-hidden py-16 px-4" style={{ 
        background: 'linear-gradient(135deg, rgba(224, 242, 254, 0.8) 0%, rgba(238, 242, 255, 0.8) 100%)',
      }}>
        {/* Floating Shapes */}
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        
        <div className="container mx-auto text-center relative z-10">
          <div className="inline-block mb-6 animate-float">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Search className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 mb-4" data-testid="hero-title">
            Lost Something?
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              We'll Help You Find It
            </span>
          </h1>
          <p className="hero-subtitle text-sm md:text-base text-slate-600 mb-8 max-w-2xl mx-auto">
            Connect with your community to recover lost items or help return found belongings to their rightful owners.
          </p>
          
          <div className="hero-buttons flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link
              to="/report/lost"
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all flex items-center space-x-2 text-sm"
              data-testid="hero-report-lost-btn"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Report Lost Item</span>
            </Link>
            <Link
              to="/report/found"
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all flex items-center space-x-2 text-sm"
              data-testid="hero-report-found-btn"
            >
              <Package className="w-4 h-4" />
              <span>Report Found Item</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Lost Items */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Recently Lost Items</h2>
          <Link to="/items/lost" className="text-blue-600 hover:text-blue-700 font-medium flex items-center text-sm" data-testid="view-all-lost">
            View All
            <span className="ml-2">→</span>
          </Link>
        </div>

        {loading ? (
          <Loader />
        ) : lostItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lostItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-6 text-sm">No lost items reported yet.</p>
        )}
      </div>

      {/* Featured Found Items */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Recently Found Items</h2>
          <Link to="/items/found" className="text-blue-600 hover:text-blue-700 font-medium flex items-center text-sm" data-testid="view-all-found">
            View All
            <span className="ml-2">→</span>
          </Link>
        </div>

        {loading ? (
          <Loader />
        ) : foundItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {foundItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-center py-6 text-sm">No found items reported yet.</p>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 py-12 px-4">
        <div className="container mx-auto text-center">
          <div className="inline-block mb-4 animate-pulse">
            <Search className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Join Our Community
          </h2>
          <p className="text-blue-100 text-sm md:text-base mb-6 max-w-2xl mx-auto">
            Help reunite people with their lost belongings. Register now to report items and make claims.
          </p>
          <Link
            to="/register"
            className="inline-block px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold text-sm hover:shadow-2xl hover:scale-105 transition-all"
            data-testid="cta-register-btn"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;