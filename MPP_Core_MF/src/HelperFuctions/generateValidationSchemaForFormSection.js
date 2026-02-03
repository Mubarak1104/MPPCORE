import * as Yup from 'yup';
 
/* ──────────────────────────────────────────────── */
/* 1.  Dynamic-table → Yup                          */
/* ──────────────────────────────────────────────── */
const buildDynamicTableSchema = ({ RowList = [], Validation = {} }) => {
  const { MinRows = 0, MaxRows = Infinity } = Validation;
 
  /* column-level rules */
  const rowShape = RowList.reduce((acc, col) => {
    const { FiledName, Validation: v = {}, ControlType } = col;
    let rule = Yup.string();
 
    /* allow empty string when not required */
    if (v.Required)            rule = rule.required(`${col.FiledName} is required`);
 
    // if (v.Regex)               rule = rule.matches(new RegExp(v.Regex), 'Invalid');
 
    // if (v.Minlength != null)   rule = rule.min(v.Minlength, `Min ${v.Minlength}`);
     if (v.Minlength != null)   rule = rule.min(v.Minlength,`${col.FiledName} is required`);
 
    if (v.Maxlength != null)   rule = rule.max(v.Maxlength, `Max ${v.Maxlength}`);
 
    /* If you have numeric or time columns, swap to Yup.number / date here */
    if (ControlType === 'Time Range') {
      rule = Yup.string().required('Time is required');      // customise if needed
    }
 
    acc[FiledName] = rule;
    return acc;
  }, {});
 
  let tableRule = Yup.array().of(Yup.object().shape(rowShape));
 
  if (MinRows > 0)            tableRule = tableRule.min(MinRows, `Min ${MinRows} rows`);
  if (MaxRows !== Infinity)   tableRule = tableRule.max(MaxRows, `Max ${MaxRows} rows`);
 
  return tableRule;
};
 
/* ──────────────────────────────────────────────── */
/* 2.  One “Form section” → Yup                     */
/* ──────────────────────────────────────────────── */
// export const generateValidationSchemaForFormSection = (subFormGroup = []) => {
//   const shape = subFormGroup.reduce((acc, item) => {
//     const { FormControlName, Properties } = item;
//  console.log("subFormGroup",subFormGroup)
//     /* ––– keep the SAME key transform you use in <DynamicRows> ––– */
//     const rawKey = Properties.Description;
//     const safeKey = rawKey;
 
//     /* ───────── TEXT BOX ───────── */
//     if (FormControlName === 'TextBox') {
//       const v = Properties.Validations || {};
//       let rule = Yup.string();
 
//       if (v.Required)  rule = rule.required('Field is required');
//       if (v.Regex)     rule = rule.matches(new RegExp(v.Regex), 'Invalid');
//       if (v.Minlength != null) rule = rule.min(v.Minlength, `Min ${v.Minlength}`);
//       if (v.Maxlength != null) rule = rule.max(v.Maxlength, `Max ${v.Maxlength}`);
 
//       acc[safeKey] = rule;
//     }
 
//     /* ───────── DROPDOWN ───────── */
//     if (FormControlName === 'Dropdown') {
//       const required = Properties.Validations?.Required;
//       acc[safeKey] = required
//         ? Yup.mixed().required('Dropdown need to select')
//         : Yup.mixed().nullable();
//     }
//  if (FormControlName === 'TimePicker') {
//         acc[safeKey] = Yup.object().shape({
//           'Start time': Yup.string().required('Start time is required'),
//           'End time':   Yup.string().required('End time is required'),
//         });
//       }
//     /* ──────── DYNAMIC TABLE ─────── */
//     if (FormControlName === 'Dynamic Table') {
//       /* keep the literal description because your
//          section state stores table rows under that name */
//       acc[rawKey] = buildDynamicTableSchema(Properties);
//     }
 
//     return acc;
//   }, {});
 
//   return Yup.object().shape(shape);
// };


export const generateValidationSchemaForFormSection = (subFormGroup = []) => {
  const shape = subFormGroup.reduce((acc, item) => {
    const { FormControlName, Properties } = item;
    const rawKey = Properties.Description;
    const safeKey = rawKey;
    /* ───────── TEXT BOX ───────── */
    if (FormControlName === 'TextBox') {
      const v = Properties.Validations || {};
    let rule = Yup.string(); // ✅ Trim first
      if (v.Required == true) rule = rule.required(`${rawKey} is required`);
      // if (v.Regex) rule = rule.matches(new RegExp(v.Regex), 'Invalid');
      // if (v.Minlength != null) rule = rule.min(v.Minlength, `Min ${v.Minlength}`);
         if (v.Minlength != null) rule = rule.min(v.Minlength, `${rawKey} is required`);
      if (v.Maxlength != null) rule = rule.max(v.Maxlength, `Max ${v.Maxlength}`);
      acc[safeKey] = rule;
    }

    /* ───────── DROPDOWN ───────── */
    if (FormControlName === 'Dropdown') {
      const required = Properties.Validations?.Required;
      acc[safeKey] = required
        ? Yup.mixed().required(`${rawKey} is required`)
        : Yup.mixed().nullable();
    }

    /* ──────── TIME PICKER ─────── */
    if (FormControlName === 'TimePicker') {
      acc[safeKey] = Yup.object().shape({
        'Start time': Yup.string().required('Start time is required'),
        'End time': Yup.string().required('End time is required'),
      });
    }

    /* ──────── DYNAMIC TABLE ─────── */
    if (FormControlName === 'Dynamic Table') {
      acc[safeKey] = buildDynamicTableSchema(Properties); // optional helper
    }

    /* ──────── SUB FORM FIELDS ─────── */
    if (FormControlName === 'SubFormFields' && Array.isArray(Properties.SubFields)) {
      const subShape = {};

      Properties.SubFields.forEach((subField) => {
        const subKey = subField?.Properties?.Description;
        const v = subField?.Properties?.Validations || {};
      let rule = Yup.string(); // ✅ Trim first
        if (v.Required) rule = rule.required(`${subKey} is required`);
        // if (v.Regex) rule = rule.matches(new RegExp(v.Regex), 'Invalid');
        if (v.Minlength != null) rule = rule.min(v.Minlength, `Min ${v.Minlength}`);
        if (v.Maxlength != null) rule = rule.max(v.Maxlength, `Max ${v.Maxlength}`);

        subShape[subKey] = rule;
      });

      acc[safeKey] = Yup.object().shape(subShape);
    }

    return acc;
  }, {});

  return Yup.object().shape(shape);
};
