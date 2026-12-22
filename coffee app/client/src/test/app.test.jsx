import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { formatETB, formatRoast, getDisplayUnitPrice } from '../utils/format';
import { BrandLogo } from '../components/common/BrandLogo';
import { SplashPage } from '../pages/Splash/SplashPage';

describe('Client Utilities', () => {
  it('formats Ethiopian Birr currency values cleanly', () => {
    expect(formatETB(320)).toBe('ETB 320');
    expect(formatETB(1500)).toBe('ETB 1,500');
    expect(formatETB(720.5)).toBe('ETB 720.50');
  });

  it('maps roast enum values to human labels', () => {
    expect(formatRoast('MEDIUM')).toBe('Medium');
    expect(formatRoast('MEDIUM_DARK')).toBe('Med-Dark');
    expect(formatRoast('LIGHT')).toBe('Light');
  });

  it('computes size-adjusted display unit prices', () => {
    expect(getDisplayUnitPrice(350, '250g')).toBe(350);
    expect(getDisplayUnitPrice(350, '500g')).toBe(647.5);
  });
});

describe('UI Components', () => {
  it('renders BrandLogo with Buna Coffee name', () => {
    render(<BrandLogo showTagline />);
    expect(screen.getByText('Buna Coffee')).toBeInTheDocument();
    expect(screen.getByText('Authentic Ethiopian Coffee')).toBeInTheDocument();
  });

  it('renders SplashPage with primary CTA and auth links', () => {
    render(
      <MemoryRouter>
        <SplashPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Buna Coffee')).toBeInTheDocument();
    expect(screen.getByText('Experience the Taste of Ethiopian Coffee.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Started/i })).toHaveAttribute('href', '/home');
    expect(screen.getByRole('link', { name: /Sign In/i })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /Create Account/i })).toHaveAttribute(
      'href',
      '/register'
    );
  });
});
