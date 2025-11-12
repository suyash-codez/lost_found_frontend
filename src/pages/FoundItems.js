import React, { useEffect, useState } from 'react';
import apiClient from '../lib/apiClient';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import { Search, Filter } from 'lucide-react';
import { formatFoundItem } from '../lib/formatters';

const FoundItems = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    const fetchItems = async () => {
      try {
        // Fetch all found items regardless of status (available, claimed, closed)
        const response = await apiClient.get('/api/items/found');
        console.log('Full API response:', response.data);
        
        const payload = response.data?.data?.items ?? [];
        console.log('Raw items from API:', payload.length, 'items');
        console.log('Items with statuses:', payload.map(item => ({ id: item.id, title: item.title, status: item.status })));
        
        const formattedItems = payload.map(formatFoundItem);
        console.log('Formatted items:', formattedItems.length, 'items');
        console.log('Formatted items with workflowStatus:', formattedItems.map(item => ({ id: item.id, title: item.title, workflowStatus: item.workflowStatus })));

        // Show ALL items including claimed and closed ones - no status filtering
        setItems(formattedItems);
        setFilteredItems(formattedItems);
      } catch (error) {
        console.error('Error fetching found items:', error);
        console.error('Error details:', error.response?.data);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  useEffect(() => {
    let filtered = [...items];

    // Don't filter by status - show all items (available, claimed, closed)
    // Only filter by search term and category
    if (searchTerm) {
      filtered = filtered.filter((item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all' && categoryFilter) {
      filtered = filtered.filter((item) => item.category === categoryFilter);
    }

    setFilteredItems(filtered);
  }, [searchTerm, categoryFilter, items]);

  const categories = ['all', ...new Set(items.map((item) => item.category).filter(Boolean))];
  
  // Count items by status for debugging
  const statusCounts = {
    available: items.filter(item => item.workflowStatus === 'available').length,
    claimed: items.filter(item => item.workflowStatus === 'claimed').length,
    closed: items.filter(item => item.workflowStatus === 'closed').length,
    total: items.length
  };

  return (
    <div className="container mx-auto px-4 py-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2" data-testid="found-items-title">Found Items</h1>
        <p className="text-sm text-slate-600">Browse through reported found items and claim yours if you find it.</p>
        {statusCounts.total > 0 && (
          <div className="mt-2 text-xs text-slate-500">
            Showing {statusCounts.total} items: {statusCounts.available} available, {statusCounts.claimed} claimed, {statusCounts.closed} returned
          </div>
        )}
      </div>

      {/* Search and Filter */}
      <div className="glass rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, description, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 border-2 border-slate-200 rounded-lg focus:border-blue-500 text-sm"
              data-testid="search-input"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-10 pr-6 py-2.5 border-2 border-slate-200 rounded-lg focus:border-blue-500 min-w-[180px] text-sm"
              data-testid="category-filter"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <Loader />
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">🔍</div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No items found</h3>
          <p className="text-slate-600 text-sm">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
};

export default FoundItems;