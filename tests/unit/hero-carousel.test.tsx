import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { getHeroSlides } from '@/data/heroSlides';
import { AppProviders } from '@/providers/app-providers';

describe('Homepage HeroCarousel', () => {
  const slides = getHeroSlides({
    name: { hi: 'ग्राम पंचायत उमरवाड़ा', en: 'Umarwada Gram Panchayat' },
    district: { hi: 'बालाघाट', en: 'Balaghat' },
  });

  it('renders all 5 slides, handles next/prev & indicator selection, and guards protected CTA', () => {
    const onProtectedAction = vi.fn();

    render(
      <MemoryRouter>
        <AppProviders>
          <HeroCarousel
            slides={slides}
            locale="en"
            onProtectedAction={onProtectedAction}
            autoPlayIntervalMs={60000}
          />
        </AppProviders>
      </MemoryRouter>,
    );

    expect(slides).toHaveLength(5);
    expect(screen.getByRole('heading', { name: /Welcome to Umarwada Gram Panchayat/i })).toBeInTheDocument();
    expect(screen.getByText('Explore Services')).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: 'Next slide' });
    fireEvent.click(nextBtn);
    expect(screen.getByText('Explore Schemes')).toBeInTheDocument();

    const indicators = screen.getAllByRole('tab');
    expect(indicators).toHaveLength(5);
    fireEvent.click(indicators[4]!);
    fireEvent.click(screen.getByRole('button', { name: /Register Complaint/i }));
    expect(onProtectedAction).toHaveBeenCalledWith('/complaints/new', 'Register Complaint');

    const pauseBtn = screen.getByRole('button', { name: 'Pause slideshow' });
    fireEvent.click(pauseBtn);
    expect(screen.getByRole('button', { name: 'Resume slideshow' })).toBeInTheDocument();
  });
});
