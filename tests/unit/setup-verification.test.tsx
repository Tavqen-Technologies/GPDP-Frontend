import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SetupVerification } from '@/components/common/setup-verification';
import { AppProviders } from '@/providers/app-providers';

describe('SetupVerification', () => {
  it('renders Chakra UI v3 verification content inside AppProviders', () => {
    render(
      <AppProviders>
        <SetupVerification
          badge="चरण 01"
          heading="ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म (GPDP)"
          subheading="TAVQEN Technologies"
          chakraStatus="Chakra UI v3 active"
          localeStatus="Locale: hi"
        />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', { name: 'ग्राम पंचायत डिजिटल प्लेटफ़ॉर्म (GPDP)' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Chakra UI v3 active')).toBeInTheDocument();
    expect(screen.getByText('Locale: hi')).toBeInTheDocument();
  });
});
