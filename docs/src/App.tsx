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
      <div className="demo__body">{children}</div>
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
          <p className="muted">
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
            hint="الأسهم تنقل يوم، PageUp/PageDown تنقل شهر"
          />
          <table className="kv">
            <tbody>
              <tr>
                <th>Stored as</th>
                <td dir="ltr">{date ? toISODate(date) : '—'}</td>
              </tr>
              <tr>
                <th>هجري</th>
                <td>{date ? formatHijri(date) : '—'}</td>
              </tr>
              <tr>
                <th>ميلادي</th>
                <td>{date ? formatGregorian(date) : '—'}</td>
              </tr>
              <tr>
                <th>اليوم</th>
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
          <p className="muted">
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
          <p className="muted">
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
          <p className="muted">
            Direction resolved:{' '}
            <strong>{direction === 'rtl' ? 'right to left' : direction === 'ltr' ? 'left to right' : 'neutral'}</strong>. The first strong character decides it, exactly like dir="auto".
          </p>
          <label className="slider">
            <span>Max length: {formatNumber(max)} characters</span>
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
          <p className="muted">
            This sentence carries an English order number inside Arabic text. Left to bidi, the number can split across two lines.
          </p>
          <p className="result" dir="rtl">
            {isolateLtrRuns('الطلب INV-2026-14 اتحول للمخزن')}
          </p>
          <Code>{`isolateLtrRuns('الطلب INV-2026-14 اتحول');
// INV-2026-14 is wrapped in an isolate, so the order holds`}</Code>
          <p className="muted">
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
            <Button size="sm">صغير</Button>
            <Button loading>بيحفظ…</Button>
            <Button disabled>مقفول</Button>
          </div>
        </Demo>
        <Demo title="TextField و Select">
          <TextField label="اسم العميل" value={name} onChange={setName} hint="الحقل بيتقلب لوحده لو الاسم إنجليزي" />
          <Select
            label="المحافظة"
            value={city}
            onChange={setCity}
            options={[
              { value: 'cairo', label: 'القاهرة' },
              { value: 'giza', label: 'الجيزة' },
              { value: 'alex', label: 'الإسكندرية' },
              { value: 'sharqia', label: 'الشرقية' },
            ]}
          />
          <TextField label="ملاحظات" value={note} onChange={setNote} />
        </Demo>
      </div>

      <Demo title="DataTable" note="ترتيب من أي عمود، أرقام بعرض ثابت، وتقسيم صفحات بالعربي">
        <DataTable
          caption="الوحدات المتاحة"
          rows={rows}
          pageSize={3}
          getRowId={(row) => row.id}
          columns={[
            { key: 'unit', header: 'الوحدة', value: (row) => row.unit, sortable: true },
            { key: 'floor', header: 'الدور', value: (row) => row.floor, align: 'numeric', sortable: true },
            { key: 'seats', header: 'الأفراد', value: (row) => row.seats, align: 'numeric', sortable: true },
            { key: 'price', header: 'السعر', value: (row) => row.price, align: 'numeric', sortable: true },
            { key: 'date', header: 'متاحة من', value: (row) => row.date },
          ]}
        />
      </Demo>

      <Demo title="Dialog" note="فوكس محبوس جواه، Escape يقفل، والزرار بيرجع الفوكس مكانه">
        <Button onClick={() => setDialogOpen(true)}>افتحي نافذة تأكيد</Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="تأكيد الحجز"
          description="الوحدة هتتحجز باسم العميل لمدة ٢٤ ساعة."
          footer={
            <>
              <Button onClick={() => setDialogOpen(false)}>تأكيد</Button>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                إلغاء
              </Button>
            </>
          }
        >
          <p>راجعي البيانات قبل التأكيد. الحجز بعد التأكيد مش بيتلغي من الشاشة دي.</p>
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
    confirmed: 'مؤكد',
    pending: 'مستني تأكيد',
    cancelled: 'ملغي',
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
      title="شاشة إدارة كاملة"
      lead="المكوّنات بتتجمّع في شاشة واحدة: فلاتر، جدول، ملخص، ونافذة تفاصيل. دي الشاشة اللي أي نظام عربي بتبدأ منها."
    >
      <div className="admin">
        <div className="admin__bar">
          <TextField label="بحث" value={search} onChange={setSearch} placeholder="اسم العميل أو رقم الحجز" />
          <Select
            label="الحالة"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'confirmed', label: 'مؤكد' },
              { value: 'pending', label: 'مستني تأكيد' },
              { value: 'cancelled', label: 'ملغي' },
            ]}
          />
          <DateField label="من تاريخ" value={fromDate} onChange={setFromDate} />
        </div>

        <div className="admin__stats">
          <div className="stat">
            <span className="stat__label">عدد الحجوزات</span>
            <span className="stat__value">{formatNumber(filtered.length)}</span>
          </div>
          <div className="stat">
            <span className="stat__label">إجمالي المبالغ</span>
            <span className="stat__value">{formatCurrency(total, { decimals: 0 })}</span>
          </div>
          <div className="stat">
            <span className="stat__label">مستني تأكيد</span>
            <span className="stat__value">{formatNumber(filtered.filter((row) => row.status === 'pending').length)}</span>
          </div>
        </div>

        <DataTable
          rows={filtered}
          getRowId={(row) => row.id}
          emptyMessage="مفيش حجوزات مطابقة للفلتر"
          columns={[
            { key: 'id', header: 'رقم الحجز', value: (row) => row.id, sortable: true },
            { key: 'customer', header: 'العميل', value: (row) => row.customer, sortable: true, truncateAt: 18 },
            { key: 'phone', header: 'الموبايل', value: (row) => row.phone },
            { key: 'service', header: 'الخدمة', value: (row) => row.service, sortable: true },
            { key: 'amount', header: 'المبلغ', value: (row) => row.amount, align: 'numeric', sortable: true },
            { key: 'date', header: 'التاريخ', value: (row) => row.date, sortable: true },
            {
              key: 'status',
              header: 'الحالة',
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
                  تفاصيل
                </Button>
              ),
            },
          ]}
        />
      </div>

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `حجز ${selected.id}` : ''}
        description={selected ? `${selected.customer} — ${selected.phone}` : undefined}
        footer={<Button onClick={() => setSelected(null)}>تمام</Button>}
      >
        {selected ? (
          <table className="kv">
            <tbody>
              <tr>
                <th>المبلغ</th>
                <td>{formatCurrency(selected.amount)}</td>
              </tr>
              <tr>
                <th>الموبايل</th>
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
    <Section id="install" title="التثبيت والاستخدام" lead="حزمة واحدة، React 18 أو أحدث، بدون أي تبعيات تانية.">
      <Code caption="تثبيت">{`npm i arabic-rtl-ui-kit`}</Code>
      <Code caption="التهيئة مرة واحدة في جذر التطبيق">{`import { ArabicProvider } from 'arabic-rtl-ui-kit';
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
              <th>الخاصية</th>
              <th>النوع</th>
              <th>الافتراضي</th>
              <th>بتعمل إيه</th>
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
              <td>شكل الأرقام في كل المكوّنات</td>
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
              <td>التقويم اللي بيتعرض في التواريخ</td>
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
              <td>اتجاه الشجرة كلها</td>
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
              <td>أول يوم في الأسبوع (٦ = السبت)</td>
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
              <td>اللغة اللي بتتكتب في lang</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="props">
        <h3 className="props__title">دوال بتتصدّر لوحدها</h3>
        <table className="table">
          <thead>
            <tr>
              <th>الدالة</th>
              <th>بتعمل إيه</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>formatNumber</code>, <code>formatCurrency</code>, <code>formatPercent</code>, <code>formatCount</code>
              </td>
              <td>تنسيق أرقام ومبالغ وجمع عربي</td>
            </tr>
            <tr>
              <td>
                <code>toArabicDigits</code>, <code>toLatinDigits</code>, <code>parseNumber</code>
              </td>
              <td>تبديل شكل الأرقام وقراءة اللي المستخدم كتبه</td>
            </tr>
            <tr>
              <td>
                <code>formatDate</code>, <code>formatHijri</code>, <code>formatGregorian</code>
              </td>
              <td>طباعة التواريخ في التقويمين</td>
            </tr>
            <tr>
              <td>
                <code>gregorianToHijri</code>, <code>hijriToGregorian</code>, <code>hijriMonthLength</code>
              </td>
              <td>تحويل بين التقويمين وأطوال الشهور</td>
            </tr>
            <tr>
              <td>
                <code>validateEgyptianMobile</code>, <code>validateEgyptianLandline</code>, <code>validateEgyptianNationalId</code>
              </td>
              <td>تحقق من الأرقام المصرية وقراءة الرقم القومي</td>
            </tr>
            <tr>
              <td>
                <code>truncateEnd</code>, <code>truncateMiddle</code>, <code>isolateLtrRuns</code>, <code>detectDirection</code>
              </td>
              <td>تقطيع نص وعزل اتجاه</td>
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
      'مش design system كامل',
      'المكتبة بتدي مكوّنات وشكل افتراضي بسيط بمتغيرات CSS. الثيمات المتقدمة والـ tokens الكاملة مش موجودة هنا.',
    ],
    [
      'التحقق المصري بس',
      'الموبايل والرقم القومي لمصر. الخليج وأسواق تانية لسه مش مدعومة، والـ API مصمم إنه يزيد من غير ما يتكسر.',
    ],
    [
      'التواريخ بدون وقت',
      'التواريخ في المكتبة "يوم" مش "لحظة". لو محتاجة وقت مع منطقة زمنية (موعد ٢:٣٠ بتوقيت القاهرة)، ده مش موجود هنا.',
    ],
    [
      'تقويم أم القرى',
      'التحويل بيستخدم تقويم أم القرى الموجود في ICU. التقويم اللي بيتحدد بالرؤية في بلد معين ممكن يفرق يوم.',
    ],
    [
      'رقم التحقق القومي',
      'المكتبة بتتحقق بوزن الأرقام المنشور. الأرقام القديمة اللي اتصدرت قبل ما القاعدة تنتشر ممكن تترفض، فالأحسن تعرضي رسالة بدل ما تعدّيها.',
    ],
    ['ESM بس', 'الحزمة بتتصدّر ESM بس. أي مشروع CommonJS قديم محتاج build step.'],
    ['مفيش تنسيق نص غني', 'مفيش bold أو روابط جوه الخلية. الـ table بيعرض نص وأرقام وتواريخ.'],
    [
      'الاختبارات في jsdom',
      'الاختبارات بتشتغل في jsdom، يعني بتغطي السلوك والـ ARIA. الشكل النهائي والخطوط لازم تتشاف في متصفح حقيقي.',
    ],
  ];
  return (
    <Section id="limits" title="الحدود" lead="الجزء اللي بيتقال بصراحة أهم من الجزء اللي بيتقال بحماس.">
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
      <div className="docs__shell">
        <aside className="sidebar">
          <a className="sidebar__brand" href="#top">
            <span className="sidebar__mark">ع</span>
            <span>
              arabic-rtl-ui-kit
              <small>مكوّنات React عربية</small>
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
            <span>TypeScript و React، والاختبارات بـ Vitest.</span>
            <span dir="ltr">MIT © 2026 Mariam Shebl</span>
          </footer>
        </main>
      </div>
    </ArabicProvider>
  );
}
