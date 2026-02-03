import React from 'react';
import { TimePicker } from 'rsuite';
import { format as formatDate, isValid as isValidDate } from 'date-fns';

const HHMM = 'HH:mm';

/* ---------- helpers -------------------------------------------------- */
const toDate = v => {
  // console.log("toDate input:", v, !v, typeof v !== 'string', !v?.includes(':'));
  if(v?.includes('.')){
    const [h, m] = v.split('.').map(Number);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  }
  v?.includes('.') && v?.split('.').map(Number)
  if (!v || typeof v !== 'string' || !v?.includes(':')) return null;
  const [h, m] = v.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};

const formatPart = d => (isValidDate(d) ? formatDate(d, HHMM) : '');

/* ---------- Formik-aware single time picker -------------------------- */
const FormikTimeField = ({ field, form,scrollContainerRef, disabled, ...pickerProps }) => {
  // console.log("FormikTimeField", field, form, scrollContainerRef, disabled);
  const pickerValue = toDate(field.value);
  // console.log("timeRange", pickerValue);

  const handleChange = val => {
    // `val` is Date|null
    const formatted = formatPart(val);
    form.setFieldValue(field.name, formatted); // update Formik
      form.setFieldTouched(field.name, true);  // ✅ mark field as touched

  };
 const handleOpen = () => {
    form.setFieldTouched(field.name, true); // On focus/open
  };
  return (
    <TimePicker
      {...pickerProps}
      editable
      value={pickerValue}
      onChange={handleChange}
      onOpen={handleOpen}              
      disabled={disabled}
      format={HHMM}
      cleanable={!disabled}
      container={() => document.body}
            // container={() => (scrollContainerRef?.current ?? document.body)}

    />
  );
};

export default FormikTimeField;


// import React from 'react';
// import { TimeRangePicker } from 'rsuite';
// import {format as formatDate, isValid as isValidDate } from 'date-fns';

// const HHMM = 'HH:mm';

// const toDate = (v) => {
//   if (!v) return null;
//   const [h, m] = v.split(':').map(Number);
//   if (h < 0 || h > 23 || m < 0 || m > 59 || Number.isNaN(h) || Number.isNaN(m))
//     return null;                                   // invalid ➜ propagate null
//   const d = new Date();
//   d.setHours(h, m, 0, 0);
//   return d;
// };

// const safeFormat = (d) => (isValidDate(d) ? formatDate(d, HHMM) : '');

// const formatRange = (range) =>
//   Array.isArray(range) ? range.map(safeFormat) : ['', ''];

// const FormikTimeRangeField = ({ field, form, disabled, ...pickerProps }) => {
//    const toArray = (v) =>
//     Array.isArray(v) ? v : v ? Object.values(v) : [];

//   const pickerValue = toArray(field.value).map(toDate);  
//  const handleChange = (val) => {
//     // `val` is [start, end] where each item is either Date or null
//     const formatted = formatRange(val);

//     // If either end is '', the user entered something invalid ➜ skip update
//     if (formatted.some((t) => t === '')) {
//       // Optional: clear the field or set an error
//       // form.setFieldError(field.name, 'Invalid time');
//       return;
//     }

//     form.setFieldValue(field.name, formatted);
//   };
//   return (
//     <TimeRangePicker
//       {...pickerProps}
//       value={pickerValue}
//       onChange={handleChange}
//       disabled={disabled}
//       format={HHMM}
//       cleanable={!disabled}
//       container={() => document.body}
//     />
//   );
// };

// export default FormikTimeRangeField;


// time range componet if required un comment and use it

// import React from 'react';
// import { TimeRangePicker } from 'rsuite';
// import { format as formatDate, isValid as isValidDate } from 'date-fns';

// const HHMM = 'HH:mm';

// /* ---------- helpers -------------------------------------------------- */
// const toDate = v => {
//   if (!v || typeof v !== 'string' || !v.includes(':')) return null;
//   const [h, m] = v.split(':').map(Number);
//   if (h < 0 || h > 23 || m < 0 || m > 59) return null;
//   const d = new Date();
//   d.setHours(h, m, 0, 0);
//   return d;
// };

// const formatPart = d => (isValidDate(d) ? formatDate(d, HHMM) : '');

// const formatRange = range =>
//   Array.isArray(range) ? range.map(formatPart) : ['', ''];

// const toArray = v => (Array.isArray(v) ? v : v ? Object.values(v) : []);

// /* ---------- Formik-aware field --------------------------------------- */
// const FormikTimeRangeField = ({ field, form, disabled, ...pickerProps }) => {
//   const pickerValue = toArray(field.value).map(toDate);

//   const handleChange = val => {
//     // `val` is [Date|null, Date|null]
//     const formatted = formatRange(val);
//     form.setFieldValue(field.name, formatted);      // ← always write back
//   };

//   return (
//     <TimeRangePicker
//       {...pickerProps}
//       editable          /* allows typing */
//       value={pickerValue}
//       onChange={handleChange}
//       disabled={disabled}
//       format={HHMM}
//       cleanable={!disabled}
//       container={() => document.body}
//     />
//   );
// };

// export default FormikTimeRangeField;
