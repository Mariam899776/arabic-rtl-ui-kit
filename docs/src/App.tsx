import { useMemo, useState } from 'react';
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
  detectDirection,
  formatCount,
  formatCurrency,
  formatDate,
  formatGregorian,
  formatHijri,
  formatNumber,
  formatPercent,
  graphemeLength,
  isolateLtrRuns,
  toISODate,
  truncateEnd,
  truncateMiddle,
  weekdayName,
  type CalendarSystem,
  type NumeralSystem,
  type PhoneValidation,
} from '../../src/index.js';

const NAV = [
  ['why', 'Why this kit'],
  ['numbers', 'Numbers'],
  ['dates', 'Dates'],
  ['validation', 'Validation'],
  ['text', 'Text and direction'],
  ['components', 'Components'],
  ['admin', 'Full admin screen'],
  ['install', 'Install and use'],
  ['limits', 'Limits'],
] as const;

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="section" id={id}>
      <h2 className="section__title">{title}</h2>
      {lead ? <p className="section__lead">{lead}</p> : null}
      {children}
    </section>
  );
}

function Code({ children, caption }: { children: string; caption?: string }) {
  return (
    <div className="code">
      {caption ? <div className="code__caption">{caption}</div> : null}
      <pre dir="ltr" className="code__body">
        <code>{children}</code>
      </pre>
    </div>
  );
}

function Demo({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="demo">
      <div className="demo__head">
        <span className="demo__title">{title}</span>
        {note ? <span className="demo__note">{note}</span> : null}
      </div>
      <div className="demo__body" dir="rtl">{children}</div>
    </div>
  );
}

function Hero({
  numerals,
  calendar,
  direction,
  setNumerals,
  setCalendar,
  setDirection,
}: {
  numerals: NumeralSystem;
  calendar: CalendarSystem;
  direction: 'rtl' | 'ltr';
  setNumerals: (value: NumeralSystem) => void;
  setCalendar: (value: CalendarSystem) => void;
  setDirection: (value: 'rtl' | 'ltr') => void;
}) {
  return (
    <header className="hero" id="top">
      <div className="hero__badge">v0.1.0 · MIT · React 18+</div>
      <h1 className="hero__title">
        An Arabic component library
        <span className="hero__titleAccent">from the first line</span>
      </h1>
      <p className="hero__lead">
        Most component libraries treat Arabic as an afterthought: add <code>dir="rtl"</code> and stop. The numbers flip, the Hijri date is missing, a national ID passes when it is wrong, and text breaks in the middle of a letter.
        <br />
        This library does those things right from the first line: RTL is the default, Arabic-Indic numerals are switchable, Hijri sits beside Gregorian, phone and national ID validation is real, and text is split on whole characters.
      </p>
      <div className="hero__install" dir="ltr">
        <code>npm i arabic-rtl-ui-kit</code>
      </div>
      <div className="hero__switches">
        <div className="switch">
          <span className="switch__label">Numerals</span>
          <div className="switch__group">
            <button
              type="button"
              className={numerals === 'arabic-indic' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setNumerals('arabic-indic')}
            >
              Arabic-Indic ٠١٢٣
            </button>
            <button
              type="button"
              className={numerals === 'latin' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setNumerals('latin')}
            >
              Latin 0123
            </button>
          </div>
        </div>
        <div className="switch">
          <span className="switch__label">Dates</span>
          <div className="switch__group">
            <button
              type="button"
              className={calendar === 'both' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setCalendar('both')}
            >
              Hijri + Gregorian
            </button>
            <button
              type="button"
              className={calendar === 'hijri' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setCalendar('hijri')}
            >
              Hijri
            </button>
            <button
              type="button"
              className={calendar === 'gregorian' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setCalendar('gregorian')}
            >
              Gregorian
            </button>
          </div>
        </div>
        <div className="switch">
          <span className="switch__label">Direction</span>
          <div className="switch__group">
            <button
              type="button"
              className={direction === 'rtl' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setDirection('rtl')}
            >
              RTL
            </button>
            <button
              type="button"
              className={direction === 'ltr' ? 'switch__btn switch__btn--on' : 'switch__btn'}
              onClick={() => setDirection('ltr')}
            >
              LTR
            </button>
          </div>
        </div>
      </div>
      <p className="hero__hint">
        The switches above change the whole page, because the setting comes from the provider rather than from each component.
      </p>
    </header>
  );
}

function WhySection() {
  const items = [
    {
      title: 'RTL by default',
      body: 'No need to set dir everywhere. The provider sets dir="rtl" and lang="ar-EG" once, and every style in the library is written with logical properties (inline-start), so it mirrors on its own.',
    },
    {
      title: 'Switchable Arabic-Indic numerals',
      body: 'The display changes, the value does not. Show ١٬٢٥٠٫٥٠ EGP in the interface while storing 1250.5, and read what the user typed whether it was written in Arabic or Latin digits.',
    },
    {
      title: 'Hijri beside Gregorian',
      body: 'Umm al-Qura from ICU, converting both ways. The date picker walks a Hijri month day by day, and the value you store is an ordinary Date.',
    },
    {
      title: 'Real Egyptian validation',
      body: 'Phone: 010, 011, 012 and 015, with the carrier named. National ID: the birth date, governorate, sex and check digit, not just a string of fourteen digits.',
    },
    {
      title: 'Text split correctly',
      body: 'Splitting happens on whole graphemes, so no diacritic is cut away from its letter, and a Latin or numeric run inside an Arabic sentence keeps its order.',
    },
    {
      title: 'A typed TypeScript API',
      body: 'Every prop and every validation result has a type. A missing prop or a misspelled name fails the build before anyone sees the screen.',
    },
  ];
  return (
    <Section
      id="why"
      title="Six things that get fixed when Arabic is the default"
      lead="Each of these is a problem that shows up in every Arabic interface, and each one is solved here once instead of in every project."
    >
      <div className="grid grid--3">
        {items.map((item) => (
          <article className="card" key={item.title}>
            <h3 className="card__title">{item.title}</h3>
            <p className="card__body">{item.body}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

function NumbersSection() {
  const [amount, setAmount] = useState<number | null>(1250.5);
  const [count, setCount] = useState<number | null>(3);
  const rows = { zero: 'صفوف', one: 'صف', two: 'صفين', few: 'صفوف', many: 'صفًا', other: 'صف' };

  return (
    <Section
      id="numbers"
      title="Numbers"
      lead="The number is formatted by Intl and only the glyphs change after that, which is why the separators and rounding stay put when you switch between Arabic-Indic and Latin."
    >
      <div className="grid grid--2">
        <Demo title="Try a number" note="Type a number or use the arrows">
          <NumberField label="Amount" value={amount} onChange={setAmount} decimals={2} suffix="ج.م" />
          <table className="kv">
            <tbody>
              <tr>
                <th>formatNumber</th>
                <td dir="auto">{formatNumber(amount ?? 0, { maximumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <th>formatCurrency</th>
                <td>{formatCurrency(amount ?? 0)}</td>
              </tr>
              <tr>
                <th>formatPercent</th>
                <td>{formatPercent((amount ?? 0) / 1000)}</td>
              </tr>
              <tr>
                <th>Stored value</th>
                <td dir="ltr">{String(amount ?? 0)}</td>
              </tr>
            </tbody>
          </table>
        </Demo>
        <Demo title="Arabic counts six ways, not two">
          <NumberField label="Rows" value={count} onChange={setCount} min={0} max={500} />
          <p className="result">{formatCount(count ?? 0, rows)}</p>
          <p className="muted" dir="ltr">
            zero, one, two, few, many, other: the six plural forms Arabic actually uses, chosen by the number.
          </p>
        </Demo>
      </div>
      <Code caption="Usage">{`import { formatNumber, formatCurrency, formatCount } from 'arabic-rtl-ui-kit';

formatNumber(1234.5);                          // ١٬٢٣٤٫٥
formatNumber(1234.5, { numerals: 'latin' });   // 1,234.5
formatCurrency(1250, { currency: 'EGP' });     // ١٬٢٥٠٫٠٠ ج.م
formatCount(3, { one: 'صف', two: 'صفين', few: 'صفوف', many: 'صفًا' }); // ٣ صفوف`}</Code>
    </Section>
  );
}

function DatesSection() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 15));
  const week = useMemo(() => {
    const start = date ? new Date(date) : new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  }, [date]);

  return (
    <Section
      id="dates"
      title="Dates"
      lead="What gets stored is an ordinary Date. What gets displayed can be Hijri, Gregorian or both, and the conversion runs both ways rather than only printing."
    >
      <div className="grid grid--2">
        <Demo title="DateField" note="Open the field and try the Hijri button">
          <DateField
            label="Booking date"
            value={date}
            onChange={setDate}
            hint="Arrow keys move a day, PageUp and PageDown move a month"
          />
          <table className="kv">
            <tbody>
              <tr>
                <th>Stored as</th>
                <td dir="ltr">{date ? toISODate(date) : '—'}</td>
              </tr>
              <tr>
                <th>Hijri</th>
                <td>{date ? formatHijri(date) : '—'}</td>
              </tr>
              <tr>
                <th>Gregorian</th>
                <td>{date ? formatGregorian(date) : '—'}</td>
              </tr>
              <tr>
                <th>Day</th>
                <td>{date ? weekdayName(date) : '—'}</td>
              </tr>
              <tr>
                <th>Both</th>
                <td>{date ? formatDate(date) : '—'}</td>
              </tr>
            </tbody>
          </table>
        </Demo>
        <Demo title="A week from the chosen date" note="Every cell carries both calendars">
          <ul className="week">
            {week.map((day) => (
              <li
                key={day.toISOString()}
                className={date && day.toDateString() === date.toDateString() ? 'week__item week__item--on' : 'week__item'}
              >
                <span className="week__day">{weekdayName(day)}</span>
                <span className="week__hijri">{formatHijri(day, { withEra: false })}</span>
                <span className="week__greg">{formatGregorian(day, { withEra: false })}</span>
              </li>
            ))}
          </ul>
          <p className="muted" dir="ltr">
            A Hijri month is 29 or 30 days under Umm al-Qura, and a year is 354 or 355 days. The library asks ICU every time instead of storing a table that goes stale.
          </p>
        </Demo>
      </div>
      <Code caption="Usage">{`import { formatDate, formatHijri, toISODate, hijriToGregorian } from 'arabic-rtl-ui-kit';

formatDate(new Date(2026, 11, 15));            // ٦ رجب ١٤٤٨ هـ · ١٥ ديسمبر ٢٠٢٦ م
formatHijri(new Date(2026, 11, 15));           // ٦ رجب ١٤٤٨ هـ
toISODate(new Date(2026, 11, 15));             // 2026-12-15
hijriToGregorian({ year: 1448, month: 1, day: 1 }); // { year: 2026, month: 6, day: 16 }`}</Code>
    </Section>
  );
}

function ValidationSection() {
  const [phone, setPhone] = useState('01012345678');
  const [phoneResult, setPhoneResult] = useState<PhoneValidation | null>(null);
  const [nid, setNid] = useState('30509211310000');

  return (
    <Section
      id="validation"
      title="Validation"
      lead="An Egyptian mobile number has four valid prefixes, and the national ID carries a birth date, a governorate, a sex and a check digit inside its fourteen digits. Both are actually parsed here."
    >
      <div className="grid grid--2">
        <Demo title="PhoneField" note="Try ٠١٠١٢٣٤٥٦٧٨ or +20 10 1234 5678">
          <PhoneField
            label="Mobile number"
            value={phone}
            onChange={(next, validation) => {
              setPhone(next);
              setPhoneResult(validation);
            }}
          />
          <table className="kv">
            <tbody>
              <tr>
                <th>Stored as</th>
                <td dir="ltr">{phoneResult?.normalized ?? '—'}</td>
              </tr>
              <tr>
                <th>Displayed as</th>
                <td dir="ltr">{phoneResult?.formatted ?? '—'}</td>
              </tr>
              <tr>
                <th>Carrier</th>
                <td>{phoneResult?.carrier ?? '—'}</td>
              </tr>
              <tr>
                <th>State</th>
                <td>{phoneResult?.valid ? 'valid' : (phoneResult?.error?.message ?? '—')}</td>
              </tr>
            </tbody>
          </table>
        </Demo>
        <Demo title="NationalIdField" note="The number in the field is a complete valid one">
          <NationalIdField label="National ID" value={nid} onChange={(next) => setNid(next)} />
          <p className="muted" dir="ltr">
            The library reads all fourteen digits and returns the birth date in both calendars, the sex and the governorate, then checks the last digit against the standard weights. A wrong number is reported as wrong.
          </p>
        </Demo>
      </div>
      <Code caption="Usage">{`import { validateEgyptianMobile, validateEgyptianNationalId } from 'arabic-rtl-ui-kit';

validateEgyptianMobile('٠١٠١٢٣٤٥٦٧٨');
// { valid: true, normalized: '+201012345678', carrier: 'فودافون', error: null }

validateEgyptianNationalId('30509211310000');
// { valid: true, birthDate: { year: 2005, month: 9, day: 21 },
//   gender: 'female', governorate: { code: '13', name: 'الشرقية' }, age: 21 }`}</Code>
    </Section>
  );
}

function TextSection() {
  const [text, setText] = useState('قاعة الاجتماعات رقم 12 في المبنى B — الحجز باسم Mariam Shebl');
  const [max, setMax] = useState(24);
  const direction = detectDirection(text);

  return (
    <Section
      id="text"
      title="Text and direction"
      lead="When an Arabic sentence contains a number or an English name, bidi reorders the pieces. The fix is not to fight it: it is to tell it where each piece starts and ends."
    >
      <div className="grid grid--2">
        <Demo title="Try mixed text" note="Type Arabic, English and digits on the same line">
          <TextField label="Text" value={text} onChange={setText} />
          <p className="muted" dir="ltr">
            Direction resolved:{' '}
            <strong>{direction === 'rtl' ? 'right to left' : direction === 'ltr' ? 'left to right' : 'neutral'}</strong>. The first strong character decides it, exactly like <span dir="ltr">dir="auto".</span>
          </p>
          <label className="slider">
            <span dir="ltr">Max length: {formatNumber(max)} characters</span>
            <input type="range" min={6} max={60} value={max} onChange={(event) => setMax(Number(event.target.value))} />
          </label>
          <table className="kv">
            <tbody>
              <tr>
                <th>End truncated</th>
                <td>{truncateEnd(text, max)}</td>
              </tr>
              <tr>
                <th>Middle truncated</th>
                <td>{truncateMiddle(text, max)}</td>
              </tr>
              <tr>
                <th>Length in characters</th>
                <td dir="ltr">{graphemeLength(text)}</td>
              </tr>
            </tbody>
          </table>
        </Demo>
        <Demo title="Isolating runs" note="The invisible characters that keep the order stable">
          <p className="muted" dir="ltr">
            This sentence carries an English order number inside Arabic text. Left to bidi, the number can split across two lines.
          </p>
          <p className="result" dir="rtl">
            {isolateLtrRuns('الطلب INV-2026-14 اتحول للمخزن')}
          </p>
          <Code>{`isolateLtrRuns('الطلب INV-2026-14 اتحول');
// INV-2026-14 is wrapped in an isolate, so the order holds`}</Code>
          <p className="muted" dir="ltr">
            <code>truncateEnd</code> and <code>truncateMiddle</code> cut on whole characters, so no diacritic is severed from its letter, and any isolate the cut runs through is closed again.
          </p>
        </Demo>
      </div>
    </Section>
  );
}

function ComponentsSection() {
  const [city, setCity] = useState<string | null>('cairo');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');

  const rows = useMemo(
    () => [
      { id: '1', unit: 'قاعة الاجتماعات', floor: 2, seats: 12, price: 1250, date: new Date(2026, 11, 15) },
      { id: '2', unit: 'مكتب المدير', floor: 3, seats: 1, price: 3000, date: new Date(2026, 11, 16) },
      { id: '3', unit: 'غرفة الأرشيف', floor: 0, seats: 2, price: 400, date: new Date(2026, 10, 2) },
      { id: '4', unit: 'قاعة التدريب', floor: 1, seats: 30, price: 4800, date: new Date(2026, 11, 20) },
    ],
    [],
  );

  return (
    <Section id="components" title="Components" lead="The components an Arabic admin screen actually needs, built on the same foundation.">
      <div className="grid grid--2">
        <Demo title="Button" note="Four variants, two sizes">
          <div className="row">
            <Button>Save</Button>
            <Button variant="secondary">Cancel</Button>
            <Button variant="ghost">Details</Button>
            <Button variant="danger">Delete</Button>
          </div>
          <div className="row">
            <Button size="sm">Small</Button>
            <Button loading>Saving…</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Demo>
        <Demo title="TextField and Select">
          <TextField label="Customer name" value={name} onChange={setName} hint="The field flips on its own when the name is Latin" />
          <Select
            label="Governorate"
            value={city}
            onChange={setCity}
            options={[
              { value: 'cairo', label: 'Cairo' },
              { value: 'giza', label: 'Giza' },
              { value: 'alex', label: 'Alexandria' },
              { value: 'sharqia', label: 'Sharqia' },
            ]}
          />
          <TextField label="Notes" value={note} onChange={setNote} />
        </Demo>
      </div>

      <Demo title="DataTable" note="Sort from any column, fixed-width numbers, pagination in Arabic">
        <DataTable
          caption="Available units"
          rows={rows}
          pageSize={3}
          getRowId={(row) => row.id}
          columns={[
            { key: 'unit', header: 'Unit', value: (row) => row.unit, sortable: true },
            { key: 'floor', header: 'Floor', value: (row) => row.floor, align: 'numeric', sortable: true },
            { key: 'seats', header: 'Seats', value: (row) => row.seats, align: 'numeric', sortable: true },
            { key: 'price', header: 'Price', value: (row) => row.price, align: 'numeric', sortable: true },
            { key: 'date', header: 'Free from', value: (row) => row.date },
          ]}
        />
      </Demo>

      <Demo title="Dialog" note="Focus trapped inside, Escape closes it, focus returns to the button">
        <Button onClick={() => setDialogOpen(true)}>Open a confirm dialog</Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Confirm the booking"
          description="The unit is held in the customer name for 24 hours."
          footer={
            <>
              <Button onClick={() => setDialogOpen(false)}>Confirm</Button>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
            </>
          }
        >
          <p>Check the details before confirming. Once confirmed, a booking cannot be cancelled from this screen.</p>
        </Dialog>
      </Demo>
    </Section>
  );
}

type Booking = {
  id: string;
  customer: string;
  phone: string;
  service: string;
  amount: number;
  date: Date;
  status: string;
};

function AdminSection() {
  const [status, setStatus] = useState<string | null>('confirmed');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState<Date | null>(new Date(2026, 11, 1));
  const [selected, setSelected] = useState<Booking | null>(null);

  const bookings = useMemo<Booking[]>(
    () => [
      {
        id: 'BK-1041',
        customer: 'منى عبد الرحمن',
        phone: '01012345678',
        service: 'قاعة اجتماعات',
        amount: 1250,
        date: new Date(2026, 11, 15),
        status: 'confirmed',
      },
      {
        id: 'BK-1042',
        customer: 'أحمد فتحي',
        phone: '01198765432',
        service: 'تأجير مكتب',
        amount: 3000,
        date: new Date(2026, 11, 16),
        status: 'pending',
      },
      {
        id: 'BK-1043',
        customer: 'سارة الشريف',
        phone: '01234567890',
        service: 'غرفة أرشيف',
        amount: 400,
        date: new Date(2026, 11, 17),
        status: 'cancelled',
      },
      {
        id: 'BK-1044',
        customer: 'Mahmoud Adel',
        phone: '01555667788',
        service: 'قاعة تدريب',
        amount: 4800,
        date: new Date(2026, 11, 18),
        status: 'confirmed',
      },
      {
        id: 'BK-1045',
        customer: 'هبة سمير',
        phone: '01099887766',
        service: 'قاعة اجتماعات',
        amount: 1250,
        date: new Date(2026, 11, 19),
        status: 'confirmed',
      },
      {
        id: 'BK-1046',
        customer: 'كريم يوسف',
        phone: '01111222333',
        service: 'تأجير مكتب',
        amount: 3000,
        date: new Date(2026, 11, 20),
        status: 'pending',
      },
      {
        id: 'BK-1047',
        customer: 'نور الهدى',
        phone: '01277889900',
        service: 'قاعة تدريب',
        amount: 4800,
        date: new Date(2026, 11, 21),
        status: 'confirmed',
      },
    ],
    [],
  );

  const statusLabel: Record<string, string> = {
    confirmed: 'Confirmed',
    pending: 'Awaiting',
    cancelled: 'Cancelled',
  };

  const filtered = bookings.filter((row) => {
    if (status && row.status !== status) return false;
    if (search && !row.customer.includes(search) && !row.id.includes(search)) return false;
    if (fromDate && row.date < fromDate) return false;
    return true;
  });

  const total = filtered.reduce((sum, row) => sum + row.amount, 0);

  return (
    <Section
      id="admin"
      title="A complete admin screen"
      lead="The components assemble into one screen: filters, a table, a summary and a detail dialog. It is the screen any Arabic system starts from."
    >
      <div className="admin">
        <div className="admin__bar">
          <TextField label="Search" value={search} onChange={setSearch} placeholder="Customer name or booking number" />
          <Select
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'pending', label: 'Awaiting confirmation' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
          />
          <DateField label="From date" value={fromDate} onChange={setFromDate} />
        </div>

        <div className="admin__stats">
          <div className="stat">
            <span className="stat__label">Bookings</span>
            <span className="stat__value">{formatNumber(filtered.length)}</span>
          </div>
          <div className="stat">
            <span className="stat__label">Total amount</span>
            <span className="stat__value">{formatCurrency(total, { decimals: 0 })}</span>
          </div>
          <div className="stat">
            <span className="stat__label">Awaiting confirmation</span>
            <span className="stat__value">{formatNumber(filtered.filter((row) => row.status === 'pending').length)}</span>
          </div>
        </div>

        <DataTable
          rows={filtered}
          getRowId={(row) => row.id}
          emptyMessage="No bookings match the filter"
          columns={[
            { key: 'id', header: 'Booking', value: (row) => row.id, sortable: true },
            { key: 'customer', header: 'Customer', value: (row) => row.customer, sortable: true, truncateAt: 18 },
            { key: 'phone', header: 'Mobile', value: (row) => row.phone },
            { key: 'service', header: 'Service', value: (row) => row.service, sortable: true },
            { key: 'amount', header: 'Amount', value: (row) => row.amount, align: 'numeric', sortable: true },
            { key: 'date', header: 'Date', value: (row) => row.date, sortable: true },
            {
              key: 'status',
              header: 'Status',
              render: (row) => (
                <span
                  className={
                    row.status === 'confirmed' ? 'pill pill--ok' : row.status === 'pending' ? 'pill pill--wait' : 'pill pill--off'
                  }
                >
                  {statusLabel[row.status]}
                </span>
              ),
            },
            {
              key: 'actions',
              header: '',
              align: 'end',
              render: (row) => (
                <Button size="sm" variant="ghost" onClick={() => setSelected(row)}>
                  Details
                </Button>
              ),
            },
          ]}
        />
      </div>

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `Booking ${selected.id}` : ''}
        description={selected ? `${selected.customer} — ${selected.phone}` : undefined}
        footer={<Button onClick={() => setSelected(null)}>Close</Button>}
      >
        {selected ? (
          <table className="kv">
            <tbody>
              <tr>
                <th>Amount</th>
                <td>{formatCurrency(selected.amount)}</td>
              </tr>
              <tr>
                <th>Mobile</th>
                <td dir="ltr">{selected.phone}</td>
              </tr>
            </tbody>
          </table>
        ) : null}
      </Dialog>
    </Section>
  );
}

function InstallSection() {
  return (
    <Section id="install" title="Install and use" lead="One package, React 18 or newer, no other dependencies.">
      <Code caption="Install">{`npm i arabic-rtl-ui-kit`}</Code>
      <Code caption="Set up once at the root of the app">{`import { ArabicProvider } from 'arabic-rtl-ui-kit';
import 'arabic-rtl-ui-kit/styles.css';

export function Root() {
  return (
    <ArabicProvider numerals="arabic-indic" calendar="both">
      <App />
    </ArabicProvider>
  );
}`}</Code>
      <div className="props">
        <h3 className="props__title">ArabicProvider</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Default</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>numerals</code>
              </td>
              <td>
                <code>'arabic-indic' | 'latin'</code>
              </td>
              <td>
                <code>'arabic-indic'</code>
              </td>
              <td>Numeral shape across every component</td>
            </tr>
            <tr>
              <td>
                <code>calendar</code>
              </td>
              <td>
                <code>'gregorian' | 'hijri' | 'both'</code>
              </td>
              <td>
                <code>'both'</code>
              </td>
              <td>Which calendar the dates display</td>
            </tr>
            <tr>
              <td>
                <code>direction</code>
              </td>
              <td>
                <code>'rtl' | 'ltr'</code>
              </td>
              <td>
                <code>'rtl'</code>
              </td>
              <td>Direction of the whole tree</td>
            </tr>
            <tr>
              <td>
                <code>weekStartsOn</code>
              </td>
              <td>
                <code>number</code>
              </td>
              <td>
                <code>6</code>
              </td>
              <td>First day of the week (6 = Saturday)</td>
            </tr>
            <tr>
              <td>
                <code>locale</code>
              </td>
              <td>
                <code>string</code>
              </td>
              <td>
                <code>'ar-EG'</code>
              </td>
              <td>The language written into lang</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="props">
        <h3 className="props__title">Functions exported on their own</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Function</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>formatNumber</code>, <code>formatCurrency</code>, <code>formatPercent</code>, <code>formatCount</code>
              </td>
              <td>Numbers, currency and Arabic counts</td>
            </tr>
            <tr>
              <td>
                <code>toArabicDigits</code>, <code>toLatinDigits</code>, <code>parseNumber</code>
              </td>
              <td>Switch numeral shape, read what the user typed</td>
            </tr>
            <tr>
              <td>
                <code>formatDate</code>, <code>formatHijri</code>, <code>formatGregorian</code>
              </td>
              <td>Print dates in both calendars</td>
            </tr>
            <tr>
              <td>
                <code>gregorianToHijri</code>, <code>hijriToGregorian</code>, <code>hijriMonthLength</code>
              </td>
              <td>Convert between calendars and month lengths</td>
            </tr>
            <tr>
              <td>
                <code>validateEgyptianMobile</code>, <code>validateEgyptianLandline</code>, <code>validateEgyptianNationalId</code>
              </td>
              <td>Egyptian number validation, national ID parsing</td>
            </tr>
            <tr>
              <td>
                <code>truncateEnd</code>, <code>truncateMiddle</code>, <code>isolateLtrRuns</code>, <code>detectDirection</code>
              </td>
              <td>Text truncation and direction isolation</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function LimitsSection() {
  const limits = [
    [
      'Not a full design system',
      'The library gives components and a simple default look driven by CSS variables. Advanced theming and a full token set are not here.',
    ],
    [
      'Egyptian validation only',
      'Mobile and national ID for Egypt. Gulf and other markets are not supported yet, and the API is shaped to grow without breaking.',
    ],
    [
      'Dates, not timestamps',
      'Dates here are a day, not an instant. A time with a time zone, a 2:30 appointment in Cairo, is not modelled.',
    ],
    [
      'Umm al-Qura calendar',
      'Conversion uses the Umm al-Qura calendar in ICU. A sighting-based calendar in a given country can differ by a day.',
    ],
    [
      'The national ID check digit',
      'Validation uses the published digit weights. Numbers issued before that rule spread can fail it, so show the user a message rather than letting them through.',
    ],
    ['ESM only', 'The package ships as ESM only. An older CommonJS project needs a build step.'],
    ['No rich text', 'No bold or links inside a cell. The table renders text, numbers and dates.'],
    [
      'Tests run in jsdom',
      'The tests run in jsdom, so they cover behaviour and ARIA. Final layout and fonts still have to be checked in a real browser.',
    ],
  ];
  return (
    <Section id="limits" title="Limits" lead="The part said plainly matters more than the part said with enthusiasm.">
      <ul className="limits">
        {limits.map(([title, body]) => (
          <li key={title} className="limits__item">
            <strong>{title}</strong>
            <span>{body}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function App() {
  const [numerals, setNumerals] = useState<NumeralSystem>('arabic-indic');
  const [calendar, setCalendar] = useState<CalendarSystem>('both');
  const [direction, setDirection] = useState<'rtl' | 'ltr'>('rtl');

  return (
    <ArabicProvider numerals={numerals} calendar={calendar} direction={direction} className="docs">
      {/* The chrome is English; the provider still sets the direction the demos render in. */}
      <div className="docs__shell" dir="ltr">
        <aside className="sidebar">
          <a className="sidebar__brand" href="#top">
            <span className="sidebar__mark">A</span>
            <span>
              arabic-rtl-ui-kit
              <small>Arabic React components</small>
            </span>
          </a>
          <nav className="sidebar__nav">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="sidebar__foot">
            <span>v0.1.0 · MIT</span>
            <a href="https://github.com/Mariam899776/arabic-rtl-ui-kit" dir="ltr">
              GitHub
            </a>
          </div>
        </aside>

        <main className="content">
          <Hero
            numerals={numerals}
            calendar={calendar}
            direction={direction}
            setNumerals={setNumerals}
            setCalendar={setCalendar}
            setDirection={setDirection}
          />
          <WhySection />
          <NumbersSection />
          <DatesSection />
          <ValidationSection />
          <TextSection />
          <ComponentsSection />
          <AdminSection />
          <InstallSection />
          <LimitsSection />
          <footer className="footer">
            <span>TypeScript and React, tests with Vitest.</span>
            <span dir="ltr">MIT © 2026 Mariam Shebl</span>
          </footer>
        </main>
      </div>
    </ArabicProvider>
  );
}
