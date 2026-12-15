import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  ArabicProvider,
  Button,
  DataTable,
  DateField,
  Dialog,
  NationalIdField,
  NumberField,
  PhoneField,
  Select,
  TextField,
} from '../src/index.js';

function PhoneHarness() {
  const [value, setValue] = useState('');
  return <PhoneField label="رقم الموبايل" value={value} onChange={(next) => setValue(next)} />;
}

function NumberHarness({ max }: { max?: number }) {
  const [value, setValue] = useState<number | null>(1234);
  return <NumberField label="المبلغ" value={value} onChange={setValue} max={max} />;
}

function NationalIdHarness() {
  const [value, setValue] = useState('');
  return <NationalIdField label="الرقم القومي" value={value} onChange={(next) => setValue(next)} />;
}

function DateHarness() {
  const [value, setValue] = useState<Date | null>(null);
  return <DateField label="تاريخ الحجز" value={value} onChange={setValue} />;
}

describe('ArabicProvider', () => {
  it('makes the tree right-to-left without being asked', () => {
    const { container } = render(
      <ArabicProvider>
        <span>مرحبا</span>
      </ArabicProvider>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('dir', 'rtl');
    expect(root).toHaveAttribute('lang', 'ar-EG');
  });

  it('can be switched to left-to-right for a mixed app', () => {
    const { container } = render(
      <ArabicProvider direction="ltr" locale="en-GB">
        <span>Hello</span>
      </ArabicProvider>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('dir', 'ltr');
    expect(root).toHaveAttribute('lang', 'en-GB');
  });
});

describe('TextField', () => {
  it('connects the label to the input', () => {
    render(<TextField label="اسم العميل" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('اسم العميل')).toBeInTheDocument();
  });

  it('flips to the direction of what is typed', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [value, setValue] = useState('');
      return <TextField label="الاسم" value={value} onChange={setValue} />;
    }
    render(
      <ArabicProvider>
        <Harness />
      </ArabicProvider>,
    );
    const input = screen.getByLabelText('الاسم');
    expect(input).toHaveAttribute('dir', 'rtl');
    await user.type(input, 'Mariam');
    expect(input).toHaveAttribute('dir', 'ltr');
  });

  it('announces an error', () => {
    render(<TextField label="الاسم" value="" onChange={() => {}} error="الاسم مطلوب" />);
    expect(screen.getByRole('alert')).toHaveTextContent('الاسم مطلوب');
    expect(screen.getByLabelText('الاسم')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('NumberField', () => {
  it('shows Arabic-Indic digits when it is not being edited', () => {
    render(<NumberHarness />);
    expect(screen.getByLabelText('المبلغ')).toHaveValue('١٬٢٣٤');
  });

  it('accepts Arabic digits typed on an Arabic keyboard and stores a number', async () => {
    const user = userEvent.setup();
    render(<NumberHarness />);
    const input = screen.getByLabelText('المبلغ');
    await user.clear(input);
    await user.type(input, '٥٦');
    await user.tab();
    expect(input).toHaveValue('٥٦');
  });

  it('clamps to the maximum on blur', async () => {
    const user = userEvent.setup();
    render(<NumberHarness max={100} />);
    const input = screen.getByLabelText('المبلغ');
    await user.clear(input);
    await user.type(input, '500');
    await user.tab();
    expect(input).toHaveValue('١٠٠');
  });
});

describe('PhoneField', () => {
  it('normalises the number and shows the carrier after blur', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <PhoneHarness />
      </ArabicProvider>,
    );
    const input = screen.getByLabelText('رقم الموبايل');
    await user.type(input, '01012345678');
    await user.tab();
    expect(input).toHaveValue('010 1234 5678');
    expect(screen.getByText('فودافون')).toBeInTheDocument();
  });

  it('shows the Arabic validation message for a wrong prefix', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <PhoneHarness />
      </ArabicProvider>,
    );
    const input = screen.getByLabelText('رقم الموبايل');
    await user.type(input, '01312345678');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('الرقم لازم يبدأ');
  });
});

describe('NationalIdField', () => {
  it('reads the birth date, gender and governorate back out of the ID', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <NationalIdHarness />
      </ArabicProvider>,
    );
    const input = screen.getByLabelText('الرقم القومي');
    await user.type(input, '30509211310000');
    expect(input).toHaveValue('30509211310000');
    expect(screen.getByText('تاريخ الميلاد')).toBeInTheDocument();
    expect(screen.getByText('أنثى')).toBeInTheDocument();
    expect(screen.getByText('الشرقية')).toBeInTheDocument();
    expect(screen.getByText(/٢١ سبتمبر ٢٠٠٥/)).toBeInTheDocument();
  });
});

describe('Select', () => {
  const options = [
    { value: 'cairo', label: 'القاهرة' },
    { value: 'giza', label: 'الجيزة' },
    { value: 'asyut', label: 'أسيوط' },
  ];

  function Harness() {
    const [value, setValue] = useState<string | null>(null);
    return <Select label="المحافظة" options={options} value={value} onChange={setValue} />;
  }

  it('opens on click and selects with the keyboard', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <Harness />
      </ArabicProvider>,
    );
    const combo = screen.getByRole('combobox');
    await user.click(combo);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    // The list opens on the first option, so two presses land on the third.
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(combo).toHaveTextContent('أسيوط');
  });

  it('matches a label even when the alef is spelled differently', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <Harness />
      </ArabicProvider>,
    );
    const combo = screen.getByRole('combobox');
    await user.click(combo);
    await user.keyboard('اس');
    const active = document.getElementById(combo.getAttribute('aria-activedescendant') ?? '');
    expect(active).toHaveTextContent('أسيوط');
  });

  it('closes on Escape without choosing', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <Harness />
      </ArabicProvider>,
    );
    const combo = screen.getByRole('combobox');
    await user.click(combo);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(combo).toHaveTextContent('اختاري…');
  });
});

describe('DateField', () => {
  it('opens a calendar that can walk the Hijri months', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <DateHarness />
      </ArabicProvider>,
    );
    await user.click(screen.getByRole('button', { name: /تاريخ الحجز/ }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'هجري' })).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'هجري' }));
    expect(within(dialog).getByText(/هـ/)).toBeInTheDocument();
  });

  it('selects a day and writes both calendars into the trigger', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <DateHarness />
      </ArabicProvider>,
    );
    const trigger = screen.getByRole('button', { name: /تاريخ الحجز/ });
    await user.click(trigger);
    const dialog = screen.getByRole('dialog');
    const days = within(dialog)
      .getAllByRole('gridcell')
      .filter((cell) => cell.tagName === 'BUTTON');
    const firstEnabled = days.find((cell) => !(cell as HTMLButtonElement).disabled);
    expect(firstEnabled).toBeDefined();
    await user.click(firstEnabled as HTMLElement);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent(/هـ/);
    expect(trigger).toHaveTextContent(/م/);
  });

  it('moves focus a day at a time with the arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <DateHarness />
      </ArabicProvider>,
    );
    await user.click(screen.getByRole('button', { name: /تاريخ الحجز/ }));
    const dialog = screen.getByRole('dialog');
    const before = within(dialog)
      .getAllByRole('gridcell')
      .filter((cell) => cell.tabIndex === 0);
    const beforeLabel = before[0]?.getAttribute('aria-label') ?? '';
    await user.keyboard('{ArrowLeft}');
    const after = within(dialog)
      .getAllByRole('gridcell')
      .filter((cell) => cell.tabIndex === 0);
    expect(after[0]?.getAttribute('aria-label')).not.toBe(beforeLabel);
  });
});

describe('DataTable', () => {
  const rows = [
    { id: '1', name: 'قاعة الاجتماعات', amount: 1250, date: new Date(2026, 11, 15) },
    { id: '2', name: 'مكتب المدير', amount: 300, date: new Date(2026, 10, 2) },
    { id: '3', name: 'غرفة الأرشيف', amount: 4200, date: new Date(2026, 9, 9) },
  ];
  const columns = [
    { key: 'name', header: 'الوحدة', value: (row: (typeof rows)[number]) => row.name, sortable: true },
    {
      key: 'amount',
      header: 'المبلغ',
      value: (row: (typeof rows)[number]) => row.amount,
      align: 'numeric' as const,
      sortable: true,
    },
    { key: 'date', header: 'التاريخ', value: (row: (typeof rows)[number]) => row.date },
  ];

  it('renders headers and Arabic-Indic numbers', () => {
    render(
      <ArabicProvider>
        <DataTable columns={columns} rows={rows} getRowId={(row) => row.id} caption="الوحدات" />
      </ArabicProvider>,
    );
    expect(screen.getByText('الوحدات')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /الوحدة/ })).toBeInTheDocument();
    expect(screen.getByText('١٬٢٥٠')).toBeInTheDocument();
    expect(screen.getByText('١٬٢٥٠')).toHaveAttribute('dir', 'ltr');
  });

  it('sorts when a header is clicked and flips on the second click', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <DataTable columns={columns} rows={rows} getRowId={(row) => row.id} />
      </ArabicProvider>,
    );
    const firstRow = () => screen.getAllByRole('row')[1]?.textContent ?? '';
    expect(firstRow()).toContain('قاعة الاجتماعات');
    await user.click(screen.getByRole('button', { name: /المبلغ/ }));
    expect(firstRow()).toContain('مكتب المدير');
    await user.click(screen.getByRole('button', { name: /المبلغ/ }));
    expect(firstRow()).toContain('غرفة الأرشيف');
  });

  it('marks the sorted column for a screen reader', async () => {
    const user = userEvent.setup();
    render(
      <ArabicProvider>
        <DataTable columns={columns} rows={rows} getRowId={(row) => row.id} />
      </ArabicProvider>,
    );
    await user.click(screen.getByRole('button', { name: /الوحدة/ }));
    expect(screen.getByRole('columnheader', { name: /الوحدة/ })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('shows an empty state and paginates', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ArabicProvider>
        <DataTable columns={columns} rows={[]} getRowId={(row) => row.id} />
      </ArabicProvider>,
    );
    expect(screen.getByText('مفيش بيانات')).toBeInTheDocument();
    rerender(
      <ArabicProvider>
        <DataTable columns={columns} rows={rows} getRowId={(row) => row.id} pageSize={2} />
      </ArabicProvider>,
    );
    expect(screen.getByText(/عرض ١–٢ من ٣/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'التالي' }));
    expect(screen.getByText(/عرض ٣–٣ من ٣/)).toBeInTheDocument();
  });
});

describe('Dialog', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    return (
      <ArabicProvider>
        <Button onClick={() => setOpen(true)}>افتحي</Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="تأكيد الحذف"
          description="الحذف مش بيرجع تاني"
          footer={<Button variant="danger">احذفي</Button>}
        >
          <p>هل أنتي متأكدة؟</p>
        </Dialog>
      </ArabicProvider>
    );
  }

  it('renders as a modal dialog with a label and a close button', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'افتحي' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('تأكيد الحذف');
    expect(within(dialog).getByRole('button', { name: 'إغلاق' })).toBeInTheDocument();
  });

  it('closes on Escape and gives focus back to the button that opened it', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'افتحي' });
    await user.click(opener);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('keeps focus inside while tabbing', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'افتحي' }));
    const dialog = screen.getByRole('dialog');
    const focusable = within(dialog).getAllByRole('button');
    expect(focusable.length).toBeGreaterThan(1);
    const last = focusable[focusable.length - 1] as HTMLElement;
    last.focus();
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('calls onClose when the backdrop is clicked', async () => {
    const onClose = vi.fn();
    render(
      <ArabicProvider>
        <Dialog open onClose={onClose} title="عنوان">
          <p>محتوى</p>
        </Dialog>
      </ArabicProvider>,
    );
    const backdrop = document.querySelector('.aru-dialog__backdrop') as HTMLElement;
    await userEvent.setup().click(backdrop);
    expect(onClose).toHaveBeenCalled();
  });
});
