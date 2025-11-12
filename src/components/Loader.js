import React from 'react';

const Loader = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="card">
          <div className="skeleton h-48 rounded-lg mb-4"></div>
          <div className="skeleton h-6 rounded mb-3"></div>
          <div className="skeleton h-4 rounded mb-2"></div>
          <div className="skeleton h-4 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
};

export default Loader;