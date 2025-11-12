import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, User } from 'lucide-react';

const ItemCard = ({ item }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/items/${item.status}/${item.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="card cursor-pointer group overflow-hidden animate-scale-in"
      data-testid={`item-card-${item.id}`}
    >
      <div className="relative overflow-hidden rounded-lg mb-2.5 h-32 bg-slate-100">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
            <span className="text-slate-400 text-2xl">📦</span>
          </div>
        )}
        <div className="absolute top-1.5 right-1.5 flex flex-col gap-1">
          <span className={`badge ${item.status === 'lost' ? 'badge-lost' : 'badge-found'}`}>
            {item.status === 'lost' ? 'Lost' : 'Found'}
          </span>
          {item.workflowStatus && item.workflowStatus !== 'available' && item.workflowStatus !== 'pending' && (
            <span className={`badge ${
              item.workflowStatus === 'claimed' ? 'badge-verified' : 
              item.workflowStatus === 'closed' ? 'badge-returned' : 
              'badge-pending'
            }`}>
              {item.workflowStatus === 'claimed' ? 'Claimed' : 
               item.workflowStatus === 'closed' ? 'Returned' : 
               item.workflowStatus}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <h3 className="text-base font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1" data-testid="item-title">
          {item.title}
        </h3>
        
        <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">{item.description}</p>
        
        <div className="space-y-1 text-xs">
          <div className="flex items-center text-slate-500">
            <MapPin className="w-3 h-3 mr-1.5 flex-shrink-0" />
            <span className="line-clamp-1">{item.location}</span>
          </div>
          <div className="flex items-center text-slate-500">
            <Calendar className="w-3 h-3 mr-1.5 flex-shrink-0" />
            <span>{item.date}</span>
          </div>
        </div>

        <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
          <span className="inline-block px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-full">
            {item.category}
          </span>
          <div className="flex items-center text-slate-400">
            <User className="w-3 h-3 mr-1" />
            <span className="text-xs line-clamp-1">{item.user_name}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;