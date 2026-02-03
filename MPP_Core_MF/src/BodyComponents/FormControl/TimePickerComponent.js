import 'rsuite/dist/rsuite.min.css';
import React, { useEffect, useState } from 'react';
import { Row, Col, Form } from 'react-bootstrap';
import { TimePicker } from 'rsuite';
import { format as fmt, isValid } from 'date-fns';

const HHMM = 'HH:mm';

// const toDate = (s) => {
//   if (!s || !s?.includes(':')) return null;
//   const [h, m] = s.split(':').map(Number);
//   if (h > 23 || m > 59) return null;
//   const d = new Date();
//   d.setHours(h, m, 0, 0);
//   return d;
// };
const toDat = (s) => {
  if(s?.includes('.')){
    const [h, m] = s.split('.').map(Number);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  }
  if (typeof s !== 'string' || !s.includes(':')) return null;

  const [h, m] = s.split(':').map(Number);
  if (isNaN(h) || isNaN(m) || h > 23 || m > 59) return null;

  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};

const toDate = (s) => {
  if (s == null) return null;

  const str = String(s).trim(); // safely convert to string

  if (str.includes('.')) {
    const [h, m] = str.split('.').map(Number);
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  }

  if (!str.includes(':')) return null;

  const [h, m] = str.split(':').map(Number);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;

  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};



const toHHMM = (d) => (isValid(d) ? fmt(d, HHMM) : '');

export default function TimePickerComponent({
  field,
  form,
  scrollContainerRef,
  mine,
  disabled,
}) {

  const getValue = (obj, key) => {
    const val = obj?.[key];
    return typeof val === "object" && val !== null && "value" in val ? val.value : val;
  };


  const raw = field.value;
  const obj = Array.isArray(raw) ? raw[0] || {} : raw || {};

  // console.log("timePicker",mine,  field, field.value, raw)

  // const startRaw = mine ? obj['Start time']?.value : obj['Start time'];
  // const endRaw   = mine ? obj['End time']?.value   : obj['End time'];

  const startRaw = getValue(obj, "Start time");
  const endRaw = getValue(obj, "End time");

  //console.log("timePicker",startRaw, endRaw);

  const [start, setStart] = useState(toDate( startRaw));
  const [end, setEnd] = useState(toDate(endRaw));

  useEffect(() => {
    setStart(toDate(startRaw));
    setEnd(toDate(endRaw));
  }, [obj, mine]);

  const setFormikValue = (newObj) => {
    if (Array.isArray(raw)) form.setFieldValue(field.name, [newObj]);
    else form.setFieldValue(field.name, newObj);
  };

  const commit = (which, date) => {
    const next = {
      'Start time': which === 'start' ? toHHMM(date) : toHHMM(start),
      'End time': which === 'end' ? toHHMM(date) : toHHMM(end),
    };
    setFormikValue(next);
    if (which === 'start') setStart(date);
    if (which === 'end') setEnd(date);
  };
  // console.log("TimePickerComponent", field, form, scrollContainerRef, disabled);/
const [outerKey, innerKey] = field.name.split('.'); 
  const startError = form.errors?.[outerKey]?.[innerKey]?.['Start time'];
  const endError = form.errors?.[outerKey]?.[innerKey]?.['End time'];

  const startTouched = form.touched?.[outerKey]?.[innerKey]?.['Start time'];
  const endTouched = form.touched?.[outerKey]?.[innerKey]?.['End time'];
  const isSubmitting = form.isSubmitting;
// console.log(isSubmitting && startError,"TimePickerComponent", field, form, scrollContainerRef, disabled);

// console.log("TimePicker", start, end);
  return (
    <Form.Group as={Row} controlId={field.name} style={{ padding: 15 }}>
      <Col sm="8">
        {/* Start Time */}
        <Row className="align-items-center mb-2">
          <Form.Label column sm="3">
            Start&nbsp;Time
          </Form.Label>
          <Col sm="9">

            <TimePicker
              format={HHMM}
              value={start}
              onChange={(d) => commit('start', d)}
              onBlur={() =>
                form.setFieldTouched(`${field.name}['Start time']`, true)
              }
              cleanable={false}
              disabled={disabled}
              container={() => scrollContainerRef?.current || document.body}
            />
            {startTouched && startError && (
              <div style={{ color: "#dc3545", fontSize: '0.875em' }}>
                {startError}
              </div>
            )}
            {(startTouched==undefined && form.submitCount > 0)&& startError && (
              <div style={{ color: "#dc3545", fontSize: '0.875em' }}>
                {startError}
              </div>
            )}
          </Col>
        </Row>

        {/* End Time */}
        <Row className="align-items-center">
          <Form.Label column sm="3">
            End&nbsp;Time
          </Form.Label>
          <Col sm="9">
            <TimePicker
              format={HHMM}
              value={end}
              onChange={(d) => commit('end', d)}
              onBlur={() =>
                form.setFieldTouched(`${field.name}['End time']`, true)
              }
              cleanable={false}
              disabled={disabled || !start}
              container={() => scrollContainerRef?.current || document.body}
            />

            {endTouched && endError && (
              <div style={{ color: "#dc3545", fontSize: '0.875em' }}>
                {endError}
              </div>
            )}
              {(endTouched==undefined && form.submitCount > 0) && endError && (
              <div style={{ color: "#dc3545", fontSize: '0.875em' }}>
                {endError}
              </div>
            )}
          </Col>
        </Row>
      </Col>
    </Form.Group>
  );
}

// import 'rsuite/dist/rsuite.min.css';
// import React, { useEffect, useState } from 'react';
// import { Row, Col, Form } from 'react-bootstrap';
// import { TimePicker } from 'rsuite';
// import { format as fmt, isValid } from 'date-fns';

// const HHMM = 'HH:mm';
// const toDate = (s) => {
//   if (!s || !s.includes(':')) return null;
//   const [h, m] = s.split(':').map(Number);
//   if (h > 23 || m > 59) return null;
//   const d = new Date();
//   d.setHours(h, m, 0, 0);
//   return d;
// };
// const toHHMM = (d) => (isValid(d) ? fmt(d, HHMM) : '');

// /** Accepts {Start time, End time} OR [{Start time, End time}] */
// export default function TimePickerComponent({ field, form, scrollContainerRef, disabled }) {
//   /** 1️⃣ normalise incoming value */
//   const raw   = field.value;
//   const obj   = Array.isArray(raw) ? raw[0] || {} : raw || {};

//   const [start, setStart] = useState(toDate(obj['Start time']));
//   const [end,   setEnd]   = useState(toDate(obj['End time']));

//   /* keep local state in sync with Formik */
//   useEffect(() => {
//     setStart(toDate(obj['Start time']));
//     setEnd(toDate(obj['End time']));
//   }, [obj]);

//   /** helper to write back in the SAME shape we received */
//   const setFormikValue = (newObj) => {
//     if (Array.isArray(raw))
//       form.setFieldValue(field.name, [newObj]);
//     else
//       form.setFieldValue(field.name, newObj);
//   };

//   const commit = (which, date) => {
//     const next = {
//       'Start time': which === 'start' ? toHHMM(date) : toHHMM(start),
//       'End time'  : which === 'end'   ? toHHMM(date) : toHHMM(end),
//     };
//     setFormikValue(next);
//     if (which === 'start') setStart(date);
//     if (which === 'end')   setEnd(date);
//   };

//   return (
//     <Form.Group as={Row} controlId={field.name} style={{ padding: 15 }}>
//       <Col sm="8">
//         {/* Start ------------------------------------- */}
//         <Row className="align-items-center mb-3">
//           <Form.Label column sm="3">Start&nbsp;Time</Form.Label>
//           <Col sm="9">
//             <TimePicker
//               format={HHMM}
//               value={start}
//               onChange={(d) => commit('start', d)}
//               cleanable={false}
//               disabled={disabled}
//               container={() => scrollContainerRef?.current || document.body}
//             />
//           </Col>
//         </Row>

//         {/* End --------------------------------------- */}
//         <Row className="align-items-center">
//           <Form.Label column sm="3">End&nbsp;Time</Form.Label>
//           <Col sm="9">
//             <TimePicker
//               format={HHMM}
//               value={end}
//               onChange={(d) => commit('end', d)}
//               cleanable={false}
//               disabled={disabled || !start}
//               container={() => scrollContainerRef?.current || document.body}
//             />
//           </Col>
//         </Row>
//       </Col>
//     </Form.Group>
//   );
// }

// import 'rsuite/dist/rsuite.min.css';
// import React, { useEffect, useState } from "react";
// import { Row, Col, Form } from "react-bootstrap";
// import { TimePicker } from "rsuite";
// import { format as fmt, isValid } from "date-fns";

// const HHMM = "HH:mm";
// const toDate = (s) => {
//   if (!s || !s.includes(":")) return null;
//   const [h, m] = s.split(":").map(Number);
//   if (h > 23 || m > 59) return null;
//   const d = new Date();
//   d.setHours(h, m, 0, 0);
//   return d;
// };
// const toHHMM = (d) => (isValid(d) ? fmt(d, HHMM) : "");

// export default function TimePickerComponent({ field, form,scrollContainerRef, disabled }) {
//   const val = field.value || {};
//   const [start, setStart] = useState(toDate(val["Start time"]));
//   const [end, setEnd]     = useState(toDate(val["End time"]));

//   /* keep local state in sync with Formik */
//   useEffect(() => {
//     setStart(toDate(val["Start time"]));
//     setEnd(toDate(val["End time"]));
//   }, [val]);

//   const commit = (which, date) => {
//     const next = {
//       "Start time": which === "start" ? toHHMM(date) : toHHMM(start),
//       "End time"  : which === "end"   ? toHHMM(date) : toHHMM(end),
//     };
//     form.setFieldValue(field.name, next);
//     if (which === "start") setStart(date);
//     if (which === "end")   setEnd(date);
//   };

//   return (
// <Form.Group as={Row} controlId={field.name} style={{ padding: 15 }}>
//         <Col sm="8">
//               <Row className="align-items-center mb-3">
//            <Form.Label column sm="3">Start Time</Form.Label>
//            <Col sm="9">
//         <TimePicker
//           format={HHMM}
//           value={start}
//           onChange={(d) => commit("start", d)}
//           cleanable={false}
//           disabled={disabled}
//           // container={() => (scrollContainerRef?.current ?? document.body)}
//         />
//       </Col>
//                </Row>

//         {/* End Time -------------------------------------------------------- */}
//          <Row className="align-items-center">
//           <Form.Label column sm="3">End Time</Form.Label>
//            <Col sm="9">
       
//         <TimePicker
//           format={HHMM}
//           value={end}
//           onChange={(d) => commit("end", d)}
//           cleanable={false}
//           disabled={disabled || !start}
//           // container={() => (scrollContainerRef?.current ?? document.body)}
//         />
//       </Col>
//          </Row>
//       </Col>
// </Form.Group>
//   );
// }
// import 'rsuite/dist/rsuite.min.css';
// import React, { useState, useEffect, useCallback } from 'react';
// import { Row, Col, Form } from 'react-bootstrap';
// import { TimePicker } from 'rsuite';



// // Returns an ISO-like local string “yyyy-MM-ddTHH:mm:ss”
// const toDate = (v) => {
//   if (!v) return null;
//   const d = new Date(v);
//   if (!Number.isNaN(d.getTime())) return d;           // full ISO string
//   const [h, m] = v.split(':').map(Number);            // HH:mm fallback
//   const t = new Date();
//   t.setHours(h, m, 0, 0);
//   return t;
// };
// const toTimeString = (d) => {
//   if (!d) return null;
//   const pad = (n) => String(n).padStart(2, '0');
//   return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
// };
// const buildObj = (s, e) => (s || e) 
//   ? { Start_time: toTimeString(s), End_time: toTimeString(e) }
//   : null;


// const TimePickerComponent = ({
//   description,
//   // fieldName,
//   setFieldValue,
//   requiredsymbol,
//   isReadOnly,
//   rowData,
// }) => {
//   const fieldName = description.replace(/\s+/g, "");
//   // console.log("fieldName",fieldName);
//   const [startTime, setStartTime] = useState(null);
//   const [endTime, setEndTime] = useState(null);

//   // Pre-fill when editing a row
//   useEffect(() => {
//     // if (!rowData||!rowData?._id) return;
//     if (!rowData) return;

//     const pre = rowData[fieldName] || {};              // { Start_time, End_time } | {}
//       const preStart = toDate(pre['Start time']);
//   const preEnd   = toDate(pre['End time']);
//     setStartTime(preStart);
//     setEndTime(preEnd);
//     setFieldValue(fieldName, buildObj(preStart, preEnd));
//   }, [rowData, fieldName, setFieldValue]);
//  // ─────────────── Handlers ───────────────
//   const onStart = useCallback((val) => {
//     setStartTime(val);
//     setFieldValue(fieldName, buildObj(val, endTime));
//   }, [fieldName, endTime, setFieldValue]);

//   const onEnd = useCallback((val) => {
//     setEndTime(val);
//     setFieldValue(fieldName, buildObj(startTime, val));
//   }, [fieldName, startTime, setFieldValue]);

//   return (
//         <React.Fragment>
    
//     <Form.Group as={Row} controlId={fieldName} style={{ padding: 25 }}>
//       <Form.Label column sm="4" className={requiredsymbol}>
//         {description}
//       </Form.Label>

//       <Col sm="8">
//         <Row className="align-items-center mb-3">
//           <Form.Label column sm="3">Start Time</Form.Label>
//           <Col sm="9">
//             <TimePicker
//               format="HH:mm"     // UI shows only time
//               value={startTime}  // internally Date
//               onChange={onStart}
//               ranges={[]}
//               cleanable={false}
//               disabled={isReadOnly}
//               className="rs-time-input"
//               size="lg"
//             />
//           </Col>
//         </Row>

//         {/* End Time -------------------------------------------------------- */}
//         <Row className="align-items-center">
//           <Form.Label column sm="3">End Time</Form.Label>
//           <Col sm="9">
//             <TimePicker
//               format="HH:mm"
//               value={endTime}
//               onChange={onEnd}
//               ranges={[]}
//               cleanable={false}
//               disabled={!startTime || isReadOnly} 
//               className="rs-time-input"
//               size="lg"
//             />
//           </Col>
//         </Row>
//       </Col>
//     </Form.Group>
//          </React.Fragment>
    
//   );
// };

// export default TimePickerComponent;

// import React, { useEffect, useState } from 'react';
// import { Row, Col, Form } from 'react-bootstrap';
// import { TimePicker } from 'rsuite';
// import { format as formatDate, isValid as isValidDate } from 'date-fns';

// const HHMM = 'HH:mm';

// // Convert time string to Date
// const toDate = (v) => {
//   if (!v || typeof v !== 'string' || !v.includes(':')) return null;
//   const [h, m] = v.split(':').map(Number);
//   const d = new Date();
//   d.setHours(h, m, 0, 0);
//   return d;
// };

// // Convert Date to time string
// const toTimeString = (d) => {
//   if (!d || !isValidDate(d)) return '';
//   return formatDate(d, HHMM);
// };

// // Formik-compatible field
// const TimePickerComponent = ({ field, form, label = '', disabled }) => {
//   const value = field.value || {};
//   const [startTime, setStartTime] = useState(toDate(value['Start time']));
//   const [endTime, setEndTime] = useState(toDate(value['End time']));

//   useEffect(() => {
//     setStartTime(toDate(value['Start time']));
//     setEndTime(toDate(value['End time']));
//   }, [value]);

//   const handleChange = (which, time) => {
//     const updated = {
//       'Start time': which === 'start' ? toTimeString(time) : toTimeString(startTime),
//       'End time': which === 'end' ? toTimeString(time) : toTimeString(endTime),
//     };
//     if (which === 'start') setStartTime(time);
//     if (which === 'end') setEndTime(time);
//     form.setFieldValue(field.name, updated);
//   };

//   return (
//     <Form.Group as={Row} controlId={field.name} style={{ padding: 15 }}>
//       <Form.Label column sm="4">{label || field.name}</Form.Label>
//       <Col sm="8">
//         <Row className="align-items-center mb-3">
//           <Form.Label column sm="3">Start</Form.Label>
//           <Col sm="9">
//             <TimePicker
//               format={HHMM}
//               value={startTime}
//               onChange={(val) => handleChange('start', val)}
//               cleanable={false}
//               disabled={disabled}
//             />
//           </Col>
//         </Row>
//         <Row className="align-items-center">
//           <Form.Label column sm="3">End</Form.Label>
//           <Col sm="9">
//             <TimePicker
//               format={HHMM}
//               value={endTime}
//               onChange={(val) => handleChange('end', val)}
//               cleanable={false}
//               disabled={!startTime || disabled}
//             />
//           </Col>
//         </Row>
//       </Col>
//     </Form.Group>
//   );
// };

// export default TimePickerComponent;







