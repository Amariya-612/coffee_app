import { Coffee } from 'lucide-react';

export const PageLoader = ({ message = 'Brewing something fresh...' }) => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-espresso px-4">
    <div className="w-14 h-14 rounded-full bg-beige/80 flex items-center justify-center animate-pulse">
      <Coffee className="w-7 h-7 text-caramel" />
    </div>
    <p className="text-sm font-medium text-muted">{message}</p>
  </div>
);

export const ProductCardSkeleton = () => (
  <div className="bg-white rounded-3xl p-3 shadow-soft border border-beige/70">
    <div className="aspect-square rounded-2xl skeleton mb-3" />
    <div className="h-4 w-3/4 rounded-lg skeleton mb-2" />
    <div className="h-3 w-1/2 rounded-lg skeleton mb-3" />
    <div className="flex items-center justify-between">
      <div className="h-5 w-20 rounded-lg skeleton" />
      <div className="w-9 h-9 rounded-full skeleton" />
    </div>
  </div>
);
