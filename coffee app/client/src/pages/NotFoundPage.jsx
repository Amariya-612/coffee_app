import { Link } from 'react-router-dom';
import { Coffee, ArrowRight } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
    <div className="w-16 h-16 rounded-full bg-cream-warm border border-beige flex items-center justify-center">
      <Coffee className="w-8 h-8 text-caramel" />
    </div>
    <p className="text-xs font-bold uppercase tracking-[0.25em] text-caramel">404 Error</p>
    <h1 className="font-serif text-4xl font-bold text-espresso">Page Not Found</h1>
    <p className="text-sm text-muted max-w-sm">
      The page you’re looking for seems to have cooled off. Let’s take you back to freshly brewed
      Ethiopian coffee.
    </p>
    <Link to="/home">
      <Button size="lg">
        Back to Home <ArrowRight className="w-4 h-4" />
      </Button>
    </Link>
  </div>
);
