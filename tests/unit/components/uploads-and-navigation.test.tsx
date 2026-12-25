import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentUpload } from '@/components/forms/document-upload';
import { ImageUpload } from '@/components/forms/image-upload';
import { Breadcrumb } from '@/components/navigation/breadcrumb';
import { AppTabs } from '@/components/navigation/tabs';
import { AppProviders } from '@/providers/app-providers';

describe('Batch 5 Uploads & Navigation', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn((file: File) => `blob:mock-${file.name}`),
      revokeObjectURL: vi.fn(),
    });
  });

  it('validates ImageUpload count, rejects invalid types, and revokes URL on remove', () => {
    const onChange = vi.fn();
    render(
      <AppProviders>
        <ImageUpload
          label="फ़ोटो अपलोड करें"
          maxFiles={2}
          onChange={onChange}
          labels={{
            maxFilesReached: 'अधिकतम 2 फ़ोटो अनुमत हैं',
            invalidType: 'अमान्य फ़ाइल प्रकार',
            removeImage: 'हटाएं',
          }}
        />
      </AppProviders>,
    );

    const input = screen.getByLabelText(/फ़ोटो अपलोड करें/i) as HTMLInputElement;

    const invalidFile = new File(['abc'], 'bad.exe', { type: 'application/x-msdownload' });
    fireEvent.change(input, { target: { files: [invalidFile] } });
    expect(screen.getByText('अमान्य फ़ाइल प्रकार')).toBeInTheDocument();

    const img1 = new File(['123'], 'photo1.jpg', { type: 'image/jpeg' });
    const img2 = new File(['456'], 'photo2.png', { type: 'image/png' });
    const img3 = new File(['789'], 'photo3.jpg', { type: 'image/jpeg' });

    fireEvent.change(input, { target: { files: [img1, img2, img3] } });
    expect(screen.getByText('अधिकतम 2 फ़ोटो अनुमत हैं')).toBeInTheDocument();

    fireEvent.change(input, { target: { files: [img1, img2] } });
    expect(screen.getByText('photo1.jpg')).toBeInTheDocument();
    expect(screen.getByText('photo2.png')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'हटाएं photo1.jpg' }));
    expect(screen.queryByText('photo1.jpg')).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-photo1.jpg');
  });

  it('accepts valid PDF in DocumentUpload and rejects oversized files', () => {
    render(
      <AppProviders>
        <DocumentUpload
          label="दस्तावेज़ अपलोड"
          maxFileSizeBytes={1024}
          labels={{ invalidFile: 'फ़ाइल अमान्य या बहुत बड़ी है', removeFile: 'हटाएं' }}
        />
      </AppProviders>,
    );

    const input = screen.getByLabelText(/दस्तावेज़ अपलोड/i) as HTMLInputElement;
    const hugePdf = new File([new Uint8Array(2048)], 'big.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [hugePdf] } });
    expect(screen.getByText('फ़ाइल अमान्य या बहुत बड़ी है')).toBeInTheDocument();

    const validPdf = new File(['ok'], 'notice.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [validPdf] } });
    expect(screen.getByText('notice.pdf')).toBeInTheDocument();
  });

  it('renders Breadcrumb and switches AppTabs content', async () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <Breadcrumb items={[{ label: 'मुख्य पृष्ठ', href: '/' }, { label: 'मेरी शिकायतें' }]} />
          <AppTabs
            items={[
              { value: 'all', label: 'सभी', content: <p>सभी शिकायतें</p> },
              { value: 'pending', label: 'लंबित', content: <p>आवेदन लंबित है</p> },
            ]}
          />
        </AppProviders>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'मुख्य पृष्ठ' })).toHaveAttribute('href', '/');
    expect(screen.getByText('सभी शिकायतें')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'लंबित' }));
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: 'लंबित' })).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('आवेदन लंबित है')).toBeVisible();
    });
  });
});
