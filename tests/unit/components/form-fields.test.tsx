import { zodResolver } from '@hookform/resolvers/zod';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { CheckboxField } from '@/components/forms/checkbox-field';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { TextField } from '@/components/forms/text-field';
import { AppButton } from '@/components/ui/button';
import { OTPInput } from '@/components/ui/otp-input';
import { AppProviders } from '@/providers/app-providers';
import { indianMobileSchema } from '@/schemas';

const testSchema = z.object({
  fullName: z.string().trim().min(2, 'नाम कम से कम 2 अक्षरों का होना चाहिए'),
  mobile: indianMobileSchema,
});

function SampleRHF({ onValid }: { onValid: (data: z.infer<typeof testSchema>) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof testSchema>>({
    resolver: zodResolver(testSchema),
  });

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate>
      <TextField
        label="पूरा नाम"
        required
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <MobileNumberField
        label="मोबाइल नंबर"
        required
        error={errors.mobile?.message}
        {...register('mobile')}
      />
      <AppButton type="submit">जमा करें</AppButton>
    </form>
  );
}

describe('Batch 2 Form Controls', () => {
  it('associates labels and displays Zod validation errors with React Hook Form', async () => {
    const onValid = vi.fn();
    render(
      <AppProviders>
        <SampleRHF onValid={onValid} />
      </AppProviders>,
    );

    const nameInput = screen.getByLabelText(/पूरा नाम/i);
    const mobileInput = screen.getByLabelText(/मोबाइल नंबर/i);

    fireEvent.change(nameInput, { target: { value: 'A' } });
    fireEvent.change(mobileInput, { target: { value: '123abc4567' } });
    expect((mobileInput as HTMLInputElement).value).toBe('1234567');

    fireEvent.click(screen.getByRole('button', { name: 'जमा करें' }));

    await waitFor(() => {
      expect(screen.getByText('नाम कम से कम 2 अक्षरों का होना चाहिए')).toBeInTheDocument();
      expect(screen.getByText('validation.invalidMobile')).toBeInTheDocument();
    });
    expect(onValid).not.toHaveBeenCalled();

    fireEvent.change(nameInput, { target: { value: 'रमेश कुमार' } });
    fireEvent.change(mobileInput, { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: 'जमा करें' }));

    await waitFor(() => {
      expect(onValid).toHaveBeenCalledWith(
        { fullName: 'रमेश कुमार', mobile: '9876543210' },
        expect.anything(),
      );
    });
  });

  it('supports OTP paste and backspace navigation', () => {
    const onComplete = vi.fn();
    render(
      <AppProviders>
        <OTPInput label="ओटीपी दर्ज करें" length={6} onComplete={onComplete} />
      </AppProviders>,
    );

    const firstDigit = screen.getByLabelText('OTP digit 1 of 6');
    fireEvent.paste(firstDigit, {
      clipboardData: {
        getData: () => '482910',
      },
    });

    expect(onComplete).toHaveBeenCalledWith('482910');
    expect((screen.getByLabelText('OTP digit 6 of 6') as HTMLInputElement).value).toBe('0');

    const secondDigit = screen.getByLabelText('OTP digit 2 of 6');
    fireEvent.change(secondDigit, { target: { value: '' } });
    fireEvent.keyDown(secondDigit, { key: 'Backspace' });
    expect(document.activeElement).toBe(firstDigit);
  });

  it('supports controlled CheckboxField toggle', () => {
    const onCheckedChange = vi.fn();
    render(
      <AppProviders>
        <CheckboxField label="नियम स्वीकार हैं" checked={false} onCheckedChange={onCheckedChange} />
      </AppProviders>,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'नियम स्वीकार हैं' }) as HTMLInputElement;
    fireEvent.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
