import React from 'react';

const WardrobeGallery = ({ items }) => {
  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 py-12 transition-colors">
        <p className="text-lg mb-2 text-slate-500 dark:text-slate-400 font-medium">Your closet is empty.</p>
        <p className="text-sm">Add some clothing items to get personalized recommendations.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((item) => (
        <div key={item.id} className="group relative rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 aspect-square shadow-sm transition-colors">
          {item.imageUrl ? (
            <img 
              src={`http://localhost:5000${item.imageUrl}`} 
              alt={item.description} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-3 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <p className="text-white font-medium text-sm truncate capitalize">{item.color} {item.type}</p>
              <p className="text-slate-300 text-xs truncate capitalize mt-0.5">{item.style}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WardrobeGallery;
